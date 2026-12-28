/** Personal reading records. Source editions are never modified by this module. */
export const STORAGE_VERSION = 1;
const PREFIX = 'astor-pro-library-v1:';
// Device-only recovery is deliberately outside the portable/account document.
export const RECOVERY_PREFIX = 'astor-pro-recovery-v1:';
const listeners = new Set();
const volatile = new Map();
const unsaved = new Set();
let scope = 'guest';
let scopeGeneration = 0;
const memoryEpochs = new Map();
let cloudTransport = null;
let cloudQueue = Promise.resolve();
let status = { persistent: true, cloud: 'local', message: 'Saved on this device.' };
const blank = () => ({ saved: [], progress: {}, marks: [], settings: {} });
const copy = value => JSON.parse(JSON.stringify(value));
const identifier = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}$/.test(value);
const timestamp = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
const plain = value => value && typeof value === 'object' && !Array.isArray(value);
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const sameRecord = (a,b) => Boolean(a&&b)&&JSON.stringify(Object.keys(a).sort().map(name=>[name,a[name]]))===JSON.stringify(Object.keys(b).sort().map(name=>[name,b[name]]));
const key = () => PREFIX + encodeURIComponent(scope);
export function getRecordContext() {
  const baseKey=key();
  let epoch=memoryEpochs.get(baseKey)||'legacy';
  if(!unsaved.has(baseKey))try{epoch=readStored(baseKey).epoch;memoryEpochs.set(baseKey,epoch);}catch{}
  return {scope,epoch,generation:scopeGeneration};
}
export function assertRecordContext(expected) {
  const current=getRecordContext();
  if(expected&&['scope','epoch','generation'].some(name=>expected[name]!==current[name]))throw new Error('These reading records changed or belong to another account. Close this review and open it again.');
  return current;
}
function clearRecovery(removedOnly=false,keepEpoch) {
  try{
    const storage=globalThis.localStorage,prefix=RECOVERY_PREFIX+encodeURIComponent(scope)+':'+(removedOnly?'removed:':'');
    const names=[];for(let i=0;i<storage.length;i++){const name=storage.key(i);if(name?.startsWith(prefix))names.push(name);}
    for(const name of names){
      if(keepEpoch)try{if(JSON.parse(storage.getItem(name))?.epoch===keepEpoch)continue;}catch{}
      storage.removeItem(name);
    }
  }catch{} // Storage failures remain visible through the normal persistence status.
}

/** Validate portable records without trusting imported object prototypes or HTML. */
export function validateLibrary(value) {
  if (!plain(value)) throw new Error('Choose an Astor Pro reading-data file.');
  if (value.schemaVersion !== undefined && value.schemaVersion !== STORAGE_VERSION) throw new Error('This reading-data version is not supported.');
  if (!Array.isArray(value.saved) || !plain(value.progress) || !Array.isArray(value.marks) || !plain(value.settings)) throw new Error('The reading-data file is incomplete.');
  if (value.saved.length > 10000 || value.marks.length > 100000 || Object.keys(value.progress).length > 10000) throw new Error('This reading-data file is too large.');
  const result = blank();
  for (const id of value.saved) {
    if (!identifier(id)) throw new Error('A library edition identifier is invalid.');
    if (!result.saved.includes(id)) result.saved.push(id);
  }
  for (const [id, record] of Object.entries(value.progress)) {
    if (!identifier(id) || ['__proto__', 'constructor', 'prototype'].includes(id) || !plain(record) || !identifier(record.sectionId) || !Number.isInteger(record.sectionIndex) || record.sectionIndex < 0 || !Number.isInteger(record.sectionCount) || record.sectionCount < 1 || record.sectionIndex >= record.sectionCount || !timestamp(record.updatedAt) || (record.unitId !== undefined && !identifier(record.unitId))) throw new Error('A reading position is invalid.');
    result.progress[id] = { sectionId: record.sectionId, sectionIndex: record.sectionIndex, sectionCount: record.sectionCount, updatedAt: record.updatedAt, ...(record.unitId ? { unitId: record.unitId } : {}) };
  }
  const ids = new Set();
  for (const mark of value.marks) {
    if (!plain(mark) || !['id', 'editionId', 'sectionId', 'unitId'].every(field => identifier(mark[field])) || ids.has(mark.id) || !Number.isInteger(mark.start) || !Number.isInteger(mark.end) || mark.start < 0 || mark.end <= mark.start || typeof mark.quote !== 'string' || mark.quote.length !== mark.end - mark.start || mark.quote.length > 100000 || typeof mark.note !== 'string' || mark.note.length > 20000 || !timestamp(mark.createdAt) || !['gold', 'sage', 'rose'].includes(mark.color) || (mark.kind !== undefined && !['bookmark', 'highlight'].includes(mark.kind))) throw new Error('A bookmark or highlight is invalid.');
    ids.add(mark.id);
    result.marks.push({ id: mark.id, editionId: mark.editionId, sectionId: mark.sectionId, unitId: mark.unitId, start: mark.start, end: mark.end, quote: mark.quote, note: mark.note, color: mark.color, kind: mark.kind || 'highlight', createdAt: mark.createdAt, ...(timestamp(mark.updatedAt) ? { updatedAt: mark.updatedAt } : {}) });
  }
  for (const [name, preference] of Object.entries(value.settings)) {
    if (!/^[a-zA-Z][a-zA-Z0-9]{0,49}$/.test(name) || ['constructor', 'prototype'].includes(name)) continue;
    if (typeof preference === 'boolean' || (typeof preference === 'string' && preference.length <= 200) || (typeof preference === 'number' && Number.isFinite(preference))) result.settings[name] = preference;
  }
  return result;
}

function emit(reason='change') {
  const snapshot=loadLibrary();
  for(const listener of listeners){try{listener(copy(snapshot),{...status,scope,reason});}catch(error){console.error('Reading-data listener failed',error);}}
  if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('astor:library-change',{detail:{scope,reason,library:snapshot,status:{...status}}}));
}
const tabId=globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
let sequence=0,transportGeneration=0,uploadPending=null,draining=null,lastUploadError=null;

function operationKeys(baseKey){
  const result=[];const storage=globalThis.localStorage;
  if(!storage||typeof storage.key!=='function')return result;
  for(let index=0;index<storage.length;index++){const name=storage.key(index);if(name?.startsWith(baseKey+':op:'))result.push(name);}return result;
}
function validPatch(patch){
  if(!plain(patch)||Object.keys(patch).some(name=>!['saved','progress','marks','settings'].includes(name)))return false;
  try{
    for(const name of ['saved','progress','marks','settings'])if(patch[name]!==undefined&&!Array.isArray(patch[name]))return false;
    for(const[id,value]of patch.saved||[])if(!identifier(id)||typeof value!=='boolean')return false;
    for(const[id,value]of patch.progress||[]){
      if(!identifier(id)||['__proto__','constructor','prototype'].includes(id))return false;
      if(value===null)continue;
      if(plain(value)&&own(value,'remove')){
        if(Object.keys(value).length!==1)return false;
        validateLibrary({...blank(),progress:{[id]:value.remove}});
      }else validateLibrary({...blank(),progress:{[id]:value}});
    }
    for(const[id,value]of patch.marks||[]){
      if(!identifier(id))return false;if(value===null)continue;
      if(value.insert||value.remove){
        const record=value.insert||value.remove;validateLibrary({...blank(),marks:[record]});if(record.id!==id)return false;
      }else if(value.patch){
        if(!plain(value.patch)||Object.keys(value.patch).some(name=>!['note','color','updatedAt'].includes(name)))return false;
        if(own(value.patch,'note')&&(typeof value.patch.note!=='string'||value.patch.note.length>20000))return false;
        if(own(value.patch,'color')&&!['gold','sage','rose'].includes(value.patch.color))return false;
        if(own(value.patch,'updatedAt')&&!timestamp(value.patch.updatedAt))return false;
      }else{validateLibrary({...blank(),marks:[value]});if(value.id!==id)return false;}
    }
    for(const[name,value]of patch.settings||[])if(!/^[a-zA-Z][a-zA-Z0-9]{0,49}$/.test(name)||['constructor','prototype'].includes(name)||(value!==null&&!(typeof value==='boolean'||typeof value==='string'&&value.length<=200||typeof value==='number'&&Number.isFinite(value))))return false;
    return true;
  }catch{return false;}
}
function applyPatch(data,patch,marks){
  for(const[id,saved]of patch.saved||[])data.saved=saved?[...new Set([...data.saved,id])]:data.saved.filter(item=>item!==id);
  for(const[id,value]of patch.progress||[]){
    if(value===null)delete data.progress[id];
    else if(plain(value)&&own(value,'remove')){if(sameRecord(data.progress[id],value.remove))delete data.progress[id];}
    else data.progress[id]=copy(value);
  }
  for(const[id,value]of patch.marks||[]){if(value===null)marks.delete(id);else if(value.insert){if(!marks.has(id))marks.set(id,copy(value.insert));}else if(value.remove){if(sameRecord(marks.get(id),value.remove))marks.delete(id);}else if(value.patch){if(marks.has(id))Object.assign(marks.get(id),value.patch);}else marks.set(id,copy(value));}
  for(const[name,value]of patch.settings||[])value===null?delete data.settings[name]:data.settings[name]=value;
}
function difference(before,after){
  const changed=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
  const fields=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(id=>changed(a[id],b[id])).map(id=>[id,b[id]??null]);
  return {saved:[...new Set([...before.saved,...after.saved])].filter(id=>before.saved.includes(id)!==after.saved.includes(id)).map(id=>[id,after.saved.includes(id)]),progress:fields(before.progress,after.progress),marks:fields(Object.fromEntries(before.marks.map(mark=>[mark.id,mark])),Object.fromEntries(after.marks.map(mark=>[mark.id,mark]))).map(([id,value])=>{const old=before.marks.find(mark=>mark.id===id);return[id,old&&value?{patch:Object.fromEntries(Object.entries(value).filter(([name,item])=>changed(old[name],item)))}:value];}),settings:fields(before.settings,after.settings)};
}
function readStored(baseKey){
  const raw=globalThis.localStorage?.getItem(baseKey);const base=raw?JSON.parse(raw):{schemaVersion:1,...blank()};
  let data=validateLibrary(base);const marks=new Map(data.marks.map(mark=>[mark.id,mark]));const epoch=base.deviceEpoch||'legacy';const operations=[];
  for(const name of operationKeys(baseKey)){try{const op=JSON.parse(globalThis.localStorage.getItem(name));if(op.epoch===epoch&&typeof op.order==='string'&&plain(op.patch))operations.push({name,...op});}catch{}}
  operations.sort((a,b)=>a.order.localeCompare(b.order));
  for(const op of operations){if(validPatch(op.patch))applyPatch(data,op.patch,marks);else status={...status,message:'A saved device change could not be read. Export your records before clearing this browser.'};}
  data.marks=[...marks.values()];data=validateLibrary(data);
  return {data,epoch,operations};
}
export function loadLibrary(){
  const baseKey=key(),cached=volatile.get(baseKey);if(unsaved.has(baseKey))return copy(cached||blank());
  try{const {data}=readStored(baseKey);volatile.set(baseKey,data);return copy(data);}
  catch(error){status={...status,persistent:false,message:error instanceof SyntaxError||/invalid|incomplete|version|data file/i.test(error.message)?'Saved reading data could not be read. Export a backup before changing devices.':'Your browser is preventing device storage. Changes will last for this visit only.'};return copy(cached||blank());}
}
function queueUpload(data,reason){
  if(!cloudTransport||reason==='cloud')return;
  uploadPending={data:copy(data),scope,transport:cloudTransport,generation:transportGeneration,reason};status={...status,cloud:'pending'};lastUploadError=null;
  if(draining)return;
  draining=Promise.resolve().then(async()=>{
    while(uploadPending){
      const job=uploadPending;uploadPending=null;
      if(job.generation!==transportGeneration)continue;
      try{
        await job.transport(copy(job.data),{scope:job.scope,reason:job.reason});
        if(job.generation===transportGeneration&&scope===job.scope){status={...status,cloud:uploadPending?'pending':'synced'};emit('sync');}
      }catch(error){
        if(job.generation===transportGeneration&&scope===job.scope){lastUploadError=error;status={...status,cloud:'pending',message:'Saved on this device. Account sync needs attention.'};emit('sync-error');}
        // A rejected earlier upload must not overwrite a newer local snapshot.
        if(job.generation===transportGeneration){uploadPending=null;break;}
      }
    }
  }).finally(()=>{draining=null;});
}
export async function flushCloud(){if(draining)await draining;if(lastUploadError)throw lastUploadError;}
function persist(data,reason,before,context){
  if(context)assertRecordContext(context);
  const checked=validateLibrary(data),baseKey=key();volatile.set(baseKey,checked);
  let contextFailure=null;
  const replacementEpoch=!before?(globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`):null;
  if(replacementEpoch)memoryEpochs.set(baseKey,replacementEpoch);
  if(reason==='clear')clearRecovery();
  try{
    if(!globalThis.localStorage)throw new Error('Storage unavailable');
    if(before&&typeof globalThis.localStorage.key==='function'&&!unsaved.has(baseKey)){
      const {epoch,operations}=readStored(baseKey);
      if(context&&(epoch!==context.epoch||scope!==context.scope||scopeGeneration!==context.generation)){
        contextFailure=new Error('These reading records changed or belong to another account. Close this review and open it again.');throw contextFailure;
      }
      const last=Number(operations.at(-1)?.order.slice(0,16)||0);const clock=Math.max(Date.now(),Number.isSafeInteger(last)?last+1:0);const order=`${clock.toString().padStart(16,'0')}-${tabId}-${String(++sequence).padStart(10,'0')}`;
      const patch=difference(before,checked);
      if(reason==='remove-progress')patch.progress=patch.progress.map(([id,value])=>[id,value===null?{remove:before.progress[id]}:value]);
      patch.marks=patch.marks.map(([id,value])=>[id,value===null?{remove:before.marks.find(mark=>mark.id===id)}:reason==='restore-mark'?{insert:value}:value]);
      const stableName=reason==='progress'&&patch.progress.length===1?'progress:'+patch.progress[0][0]:reason==='shelf'&&patch.saved.length===1?'shelf:'+patch.saved[0][0]:order;
      globalThis.localStorage.setItem(baseKey+':op:'+stableName,JSON.stringify({epoch,order,patch}));
    }else{
      const epoch=replacementEpoch||globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;
      memoryEpochs.set(baseKey,epoch);
      const oldKeys=operationKeys(baseKey);
      globalThis.localStorage.setItem(baseKey,JSON.stringify({schemaVersion:1,deviceEpoch:epoch,...checked}));
      for(const name of oldKeys){
        try{if(JSON.parse(globalThis.localStorage.getItem(name))?.epoch===epoch)continue;}catch{}
        globalThis.localStorage.removeItem?.(name);
      }
      // Another tab may already have removed a newly imported entry. Only
      // receipts from the replaced document belong to this cleanup.
      clearRecovery(true,epoch);
    }
    unsaved.delete(baseKey);status={...status,persistent:true,message:'Saved on this device.'};
  }catch(error){if(error===contextFailure)throw error;unsaved.add(baseKey);status={...status,persistent:false,message:'Your browser could not save these changes. Export a backup to keep them.'};}
  queueUpload(loadLibrary(),reason);emit(reason);return loadLibrary();
}
function mutate(change,reason,context){const before=loadLibrary(),after=copy(before);change(after);return persist(after,reason,before,context);}
export function toggleSaved(id){if(!identifier(id))throw new Error('Invalid edition identifier.');return mutate(data=>{data.saved=data.saved.includes(id)?data.saved.filter(item=>item!==id):[...data.saved,id];},'shelf');}
export function saveProgress(id,value){if(!identifier(id)||['__proto__','constructor','prototype'].includes(id))throw new Error('Invalid edition identifier.');return mutate(data=>{data.progress[id]={...value,updatedAt:new Date().toISOString()};},'progress');}
/** Remove only the reading place reviewed by the reader, preserving newer places. */
export function removeProgress(id,options={}){
  if(!identifier(id)||['__proto__','constructor','prototype'].includes(id))throw new Error('Invalid edition identifier.');
  const context=assertRecordContext(options.context);
  const result=mutate(data=>{
    assertRecordContext(context);
    const place=data.progress[id];
    if(!place)throw new Error('This reading place has already been removed.');
    if(options.expected&&!sameRecord(place,options.expected))throw new Error('This reading place changed. Review the latest place before removing it.');
    delete data.progress[id];
  },'remove-progress',context);
  assertRecordContext(context);
  if(result.progress[id])throw new Error('This reading place changed before it could be removed. Review the latest place.');
  return result;
}
export function addMark(mark){const id=globalThis.crypto?.randomUUID?.()||`mark-${Date.now()}-${Math.random().toString(36).slice(2)}`;const record={...mark,id,kind:mark.kind||'highlight',color:mark.color||'gold',note:mark.note||'',createdAt:new Date().toISOString()};mutate(data=>data.marks.push(record),'mark');return copy(record);}
export function updateMark(id,patch){return mutate(data=>{const mark=data.marks.find(item=>item.id===id);if(!mark)throw new Error('This notebook entry could not be found.');for(const name of ['note','color'])if(own(patch,name))mark[name]=patch[name];mark.updatedAt=new Date().toISOString();},'mark');}
export function deleteMark(id,options={}){
  assertRecordContext(options.context);
  const result=mutate(data=>{
    const mark=data.marks.find(mark=>mark.id===id);
    if(options.expected&&JSON.stringify(mark)!==JSON.stringify(options.expected))throw new Error('This notebook entry changed. Review its latest version before removing it.');
    data.marks=data.marks.filter(mark=>mark.id!==id);
  },'mark');
  if(result.marks.some(mark=>mark.id===id))throw new Error('This notebook entry changed before it could be removed. Review its latest version.');
  return result;
}
/** Restore one exact record, preserving its identity without replacing other work. */
export function restoreMark(record,options={}){
  assertRecordContext(options.context);
  const mark=validateLibrary({...blank(),marks:[record]}).marks[0];
  const result=mutate(data=>{if(data.marks.some(item=>item.id===mark.id))throw new Error('An entry with this identity is already in your notebook. It has not been replaced.');data.marks.push(mark);},'restore-mark');
  if(!sameRecord(result.marks.find(item=>item.id===mark.id),mark))throw new Error('An entry with this identity changed during recovery. It has not been replaced.');
  return result;
}
export function setSettings(settings){return mutate(data=>{data.settings={...data.settings,...settings};},'settings');}
export function subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);}
export function exportData(){return{schemaVersion:STORAGE_VERSION,exportedAt:new Date().toISOString(),...loadLibrary()};}
export function importData(parsed,options={}){
  const checked=validateLibrary(parsed);
  assertRecordContext(options.context);
  if(options.expected&&JSON.stringify(loadLibrary())!==JSON.stringify(validateLibrary(options.expected)))throw new Error('This device changed while these records were being reviewed. Review both copies before replacing anything.');
  return persist(checked,options.source==='cloud'?'cloud':'import');
}
export function clearLocalData(){return persist(blank(),'clear');}
export function getStorageStatus(){loadLibrary();return{...status,scope};}
export function setUserScope(userId){const next=userId?String(userId).slice(0,200):'guest';if(scope!==next)configureCloudTransport(null);scope=next;scopeGeneration++;status={persistent:true,cloud:cloudTransport?'ready':'local',message:'Saved on this device.'};emit('scope');return loadLibrary();}
export function configureCloudTransport(transport){if(transport!==null&&typeof transport!=='function')throw new Error('Cloud transport must be a function.');transportGeneration++;uploadPending=null;lastUploadError=null;cloudTransport=transport;status={...status,cloud:transport?'ready':'local'};}
if(typeof window!=='undefined')window.addEventListener('storage',event=>{
  if(event.key===key()||event.key?.startsWith(key()+':op:')||event.key===null){if(!unsaved.has(key()))volatile.delete(key());emit('external');}
});
