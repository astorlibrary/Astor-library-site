import { validateEdition } from './reader/model.js';
import { Reader } from './reader/reader.js';
import { initReadingTools, prepareReadingTools } from './platform/reading-tools.js';
import { initReaderSearch } from './platform/reader-search.js';
import { AccessError, contentResponse, renderAccessState, sampleEnd } from './platform/access.js';
import { mountReaderShell, mountShell } from './platform/shell.js';
import { setHeadings } from './platform/section-label.js';
import { editionURL, sampleURL } from './platform/routes.js';
import { whenAccountReady } from './platform/account.js';
import { currentReadingAnchor, createReadingNavigation, resolveReadingTarget } from './platform/reading-position.js';
import { subscribe } from './platform/storage.js';
import { getCatalogue } from './platform/ui.js';
import { createReadingLayout } from './platform/reading-layout.js';
import { initReadingFocus } from './platform/reading-focus.js';
import { initReaderContents } from './platform/reader-contents.js';
mountShell('reader');
const root=document.querySelector('#app');

// Members get the whole book. Anyone else gets its opening, which is free,
// unless the address asks for a page further on.
async function openEdition(book){
  const params=new URLSearchParams(location.search);
  const sample=async()=>validateEdition(await (await contentResponse(await fetch(sampleURL(book.key)))).json());
  if(params.has('sample')&&book.sample)return sample();
  try{return validateEdition(await (await contentResponse(await fetch(editionURL(book.key),{credentials:'same-origin'}))).json());}
  catch(error){
    if(!book.sample||![401,402].includes(error.status))throw error;
    const opening=await sample();
    const wanted=decodeURIComponent(location.hash.slice(1));
    if(wanted&&book.sections.some(section=>section.id===wanted)&&!opening.sections.some(section=>section.id===wanted))throw error;
    return opening;
  }
}
let book=null;
try {
  const key=new URLSearchParams(location.search).get('edition')||'';
  const catalogue=await getCatalogue();book=catalogue.find(b=>b.key===key)||null;
  if(!book)throw new AccessError('This edition is not in the catalogue.',404);
  const edition=await openEdition(book);
  setHeadings(edition.sections);
  const reader=new Reader(root,edition);reader.mount();root.removeAttribute('aria-busy');mountReaderShell(root,book);
  if(edition.sample){
    root.dataset.sample='true';
    const label=root.querySelector('.edition-name');label.textContent='Free sample';label.hidden=false;
    const ending=sampleEnd(book,edition.sample),place=()=>{ending.hidden=reader.sectionIndex!==edition.sections.length-1;};
    root.querySelector('.reading-footer').after(ending);place();
    const render=reader.renderSection.bind(reader);reader.renderSection=(...values)=>{const result=render(...values);place();return result;};
    window.addEventListener('astor:account-change',event=>{if(event.detail?.signedIn&&event.detail.entitlement?.active)location.replace(`/pro/read/?edition=${encodeURIComponent(book.key)}${location.hash}`);});
  }
  // Source navigation is available while the private notebook is connecting.
  // Its callbacks are attached only once the current owner's records are ready.
  const navigation=createReadingNavigation({edition,reader});
  const layout=createReadingLayout({reader,navigation});
  const stopWaitingForScope=subscribe((_snapshot,state)=>{if(state.reason==='scope')navigation.cancel();});
  const explicit=resolveReadingTarget(edition,location.href,null,{resume:false});
  if(explicit.explicit)navigation.start(null,{resume:false,record:false});
  // Let the book render while identity settles, but never write a guest position
  // over an account's notebook or move a reader who has already started reading.
  let interacted=false;
  const waiting=new AbortController();
  for(const type of ['pointerdown','keydown','wheel','touchstart'])window.addEventListener(type,()=>{interacted=true;},{passive:true,signal:waiting.signal});
  const {tools}=prepareReadingTools(root);
  const editionLabel=catalogue.some(item=>item.title===book.title&&item.id!==book.id)?`${book.title} — ${book.author} — ${book.edition}`:book.title;
  initReaderContents({edition,reader,layout,editionLabel});
  const editionSearch=initReaderSearch({edition,reader,navigation});
  const focus=initReadingFocus({reader,layout});
  tools.hidden=false;
  let readiness;
  do { readiness=whenAccountReady();await readiness; } while(readiness!==whenAccountReady());
  waiting.abort();
  const initialTarget=resolveReadingTarget(edition,location.href,null,{resume:false});
  const initialAnchor=interacted?(currentReadingAnchor(reader)||
    (initialTarget.unitId&&initialTarget.sectionId===reader.section.id?{...initialTarget}:null)):null;
  if(initialAnchor?.sectionId===initialTarget.sectionId&&initialTarget.noteId&&reader.preferences.notes&&
    reader.section.notes[reader.noteIndex]?.id===initialTarget.noteId)initialAnchor.noteId=initialTarget.noteId;
  const mountPersonalTools=()=>initReadingTools({edition,reader,navigation,layout,bookKey:book.key,whenAccountReady,preserveInitialPosition:interacted,initialAnchor});
  // The toolbar and saved typography may arrive after reading has begun.
  // Preserve the actual visible words before either changes the page geometry.
  if(interacted)layout.preserve(mountPersonalTools);else mountPersonalTools();
  stopWaitingForScope();
}catch(error){
  if(!error.status)console.error(error);
  renderAccessState(root,error,{book});
}finally{root.removeAttribute('aria-busy');}
