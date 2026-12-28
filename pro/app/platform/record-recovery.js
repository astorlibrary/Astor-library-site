/** Bounded, owner-scoped safety copies on this device; never part of account sync. */
import { RECOVERY_PREFIX, loadLibrary, validateLibrary, getRecordContext, assertRecordContext, deleteMark, restoreMark, importData } from './storage.js';

const MAX_REMOVED = 100;
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const copy = value => JSON.parse(JSON.stringify(value));
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const uuid = () => globalThis.crypto?.randomUUID?.() || `recovery-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const prefix = (context=getRecordContext()) => RECOVERY_PREFIX + encodeURIComponent(context.scope) + ':';
const removedKey = (id,context) => prefix(context) + 'removed:' + id;
const backupKey = () => prefix() + 'replacement';
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}$/.test(id);
function storedKeys(start) {
  const storage=globalThis.localStorage,names=[];
  if(!storage)throw new Error('Device storage is unavailable. Export your records to keep a safety copy.');
  for(let i=0;i<storage.length;i++){const name=storage.key(i);if(name?.startsWith(start))names.push(name);}
  return names;
}
function keepCopy(name,value) {
  try {
    if(!globalThis.localStorage)throw new Error('No storage');
    const text=JSON.stringify(value);
    globalThis.localStorage.setItem(name,text);
    if(globalThis.localStorage.getItem(name)!==text)throw new Error('Copy was not retained');
  } catch { throw new Error('This browser could not keep a recovery copy. Export your records or free some device storage before trying again.'); }
}
function checkedMark(mark) { return validateLibrary({saved:[],progress:{},settings:{},marks:[mark]}).marks[0]; }
function removeKey(name) { try{globalThis.localStorage?.removeItem(name);}catch{} }
function readRemoved(name,context) {
  try {
    const value=JSON.parse(globalThis.localStorage.getItem(name));
    if(!value||value.schemaVersion!==1||!validId(value.id)||name!==removedKey(value.id,context)||value.scope!==context.scope||value.epoch!==context.epoch||!Number.isFinite(Date.parse(value.removedAt))||Date.parse(value.removedAt)<Date.now()-MAX_AGE)return null;
    return {id:value.id,removedAt:value.removedAt,mark:checkedMark(value.mark)};
  } catch { return null; }
}
export function listRemovedRecords() {
  const context=getRecordContext();
  let names;try{names=storedKeys(prefix(context)+'removed:');}catch{return [];}
  const records=[];
  for(const name of names){const value=readRemoved(name,context);if(value)records.push(value);else removeKey(name);}
  records.sort((a,b)=>b.removedAt.localeCompare(a.removedAt)||b.id.localeCompare(a.id));
  for(const record of records.slice(MAX_REMOVED))removeKey(removedKey(record.id,context));
  return copy(records.slice(0,MAX_REMOVED));
}
export function removeMarkToRecovery(mark,{context=getRecordContext()}={}) {
  assertRecordContext(context);
  const checked=checkedMark(mark),current=loadLibrary().marks.find(item=>item.id===checked.id);
  if(!equal(current,checked))throw new Error('This notebook entry changed. Review its latest version before removing it.');
  const receipt={schemaVersion:1,id:uuid(),scope:context.scope,epoch:context.epoch,removedAt:new Date().toISOString(),mark:copy(current)};
  const name=removedKey(receipt.id);
  // Keep the recovery record first. A full storage device must never turn a
  // recoverable removal into an unannounced destructive one.
  keepCopy(name,receipt);
  try{deleteMark(current.id,{expected:current,context});}catch(error){removeKey(name);throw error;}
  listRemovedRecords();
  return {id:receipt.id,removedAt:receipt.removedAt,mark:copy(current)};
}
export function restoreRemovedRecord(id,{context=getRecordContext()}={}) {
  assertRecordContext(context);
  if(!validId(id))throw new Error('This recovery entry could not be found.');
  const name=removedKey(id),record=readRemoved(name,context);
  if(!record)throw new Error('This recovery entry is no longer available. Replacing records clears removed history.');
  restoreMark(record.mark,{context});
  removeKey(name);
  return copy(record.mark);
}
export function getReplacementBackup() {
  try {
    const value=JSON.parse(globalThis.localStorage?.getItem(backupKey())||'null');
    if(!value||value.schemaVersion!==1||!validId(value.id)||value.scope!==getRecordContext().scope||!Number.isFinite(Date.parse(value.createdAt)))return null;
    return {id:value.id,createdAt:value.createdAt,records:validateLibrary(value.records)};
  }catch{return null;}
}
function reviewCurrent({expected,scope,context}) {
  assertRecordContext(context);
  if(scope!==undefined&&scope!==getRecordContext().scope)throw new Error('These records belong to another account. Open the review again.');
  if(!expected)throw new Error('Review the current reading records before replacing them.');
  const current=loadLibrary();
  if(!equal(current,validateLibrary(expected)))throw new Error('Your reading records changed while this review was open. Review the current records before replacing them.');
  return current;
}
/** Save one complete previous copy before any deliberate file replacement. */
export function replaceRecords(parsed,options={}) {
  const incoming=validateLibrary(parsed),current=reviewCurrent(options),context=getRecordContext();
  const backup={schemaVersion:1,id:uuid(),scope:context.scope,createdAt:new Date().toISOString(),records:current};
  keepCopy(backupKey(),backup);
  return importData(incoming,{expected:current,context});
}
/** Swap current/previous copies, so a reviewed restore can itself be reversed. */
export function restoreReplacementBackup(options={}) {
  reviewCurrent(options);
  const backup=getReplacementBackup();
  if(!backup||backup.id!==options.id)throw new Error('The previous copy changed or is no longer available. Open the recovery review again.');
  return replaceRecords(backup.records,options);
}
