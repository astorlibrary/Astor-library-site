import { node, button, closeOnBackdrop } from './ui.js';
import { textUnits } from '../reader/model.js';
import { subscribe, getStorageStatus } from './storage.js';
import { rangeForOffsets } from './reading-tools.js';
import { currentReadingAnchor, readingViewportTop } from './reading-position.js';

const PAGE_SIZE=40;
const HISTORY_KEY='astorEditionFind';
const sourceLabel=(part,label)=>part&&!(label.toLocaleLowerCase().startsWith(part.toLocaleLowerCase())&&(!label[part.length]||/[\s,.:;·–—-]/u.test(label[part.length])))?`${part} · ${label}`:label;

/** Find exact source occurrences without blocking or rewriting the reading text. */
export function initReaderSearch({edition,reader,navigation}) {
  const toolbar=reader.root.querySelector('.toolbar-inner');if(!toolbar)return;
  const abort=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:abort.signal});
  let worker,timer,timeout,requestId=0,pending=null,closed=false,invoker,navigating=false;
  let page=[],offset=0,total=0,signature='',active=null,busy=false;
  let openingAnchor=null,openingScroll=0,closeHandled=true;
  let matchRange=null,matchVisible=false,layoutFrame,layoutPending=false,interaction=0;
  let owner=getStorageStatus().scope;
  const trigger=button('Find',()=>open(),'reader-search-trigger');trigger.setAttribute('aria-label','Find in edition');trigger.setAttribute('aria-haspopup','dialog');toolbar.append(trigger);
  const dialog=node('dialog','edition-search-dialog');dialog.setAttribute('aria-labelledby','edition-search-title');
  dialog.id='edition-search';trigger.setAttribute('aria-controls',dialog.id);trigger.setAttribute('aria-expanded','false');
  const header=node('div','dialog-heading'),title=node('h2','','Find in this edition');title.id='edition-search-title';
  header.append(title,button('×',()=>closeSearch(),'dialog-close'));header.lastElementChild.setAttribute('aria-label','Close search');
  const label=node('label','edition-search-label','Words or a passage');label.htmlFor='edition-query';
  const input=node('input');input.id='edition-query';input.type='search';input.maxLength=200;input.placeholder=`Search ${edition.title}`;input.autocomplete='off';
  const filters=node('div','edition-search-options');
  function choice(text,name,options) {
    const label=node('label','',text),select=node('select');select.setAttribute('aria-label',name);
    for(const [value,text]of options)select.append(new Option(text,value));label.append(select);filters.append(label);return select;
  }
  const material=choice('Search','Search material',[['both','Text & edition notes'],['text','Reading text'],['notes','Edition notes']]);
  const matching=choice('Match','Search matching',[['phrase','Words in this order'],['all','All these words']]);
  const section=choice('Within','Search within section',[['','The whole edition'],...edition.sections.map(section=>[section.id,sourceLabel(section.part,section.label)])]);
  const hint=node('p','small-print','Find whole words. Accents and curly apostrophes need not match exactly; phrases can continue across source lines within a section.');
  const count=node('p','search-count');count.setAttribute('role','status');
  const results=node('div','edition-search-results');results.setAttribute('aria-label','Matching passages');
  const retry=button('Try search again',()=>requestPage(offset),'outline-button');retry.hidden=true;
  const pages=node('nav','edition-search-pages');pages.setAttribute('aria-label','Search result pages');
  const previousPage=button('Previous results',()=>requestPage(Math.max(0,offset-PAGE_SIZE),{focusResult:true}),'outline-button');
  const nextPage=button('More matches',()=>requestPage(offset+PAGE_SIZE,{focusResult:true}),'outline-button');
  pages.append(previousPage,nextPage);pages.hidden=true;
  dialog.append(header,label,input,filters,hint,count,results,retry,pages);document.body.append(dialog);closeOnBackdrop(dialog);
  const strip=node('section','edition-find-context');strip.hidden=true;strip.setAttribute('aria-label','Find in edition matches');
  const stripStatus=node('p','edition-find-status');stripStatus.setAttribute('role','status');
  const stripControls=node('div','edition-find-controls');
  const previous=button('← Previous',()=>step(-1));previous.setAttribute('aria-label','Previous match');
  const next=button('Next →',()=>step(1));next.setAttribute('aria-label','Next match');
  const back=button('Search results',()=>open(undefined,{focusResult:true}));
  const dismiss=button('×',clearActive);dismiss.setAttribute('aria-label','Dismiss search matches');
  stripControls.append(previous,next,back,dismiss);strip.append(stripStatus,stripControls);
  reader.root.querySelector('.reader-toolbar').after(strip);

  function key() {return JSON.stringify([input.value.trim(),material.value,matching.value,section.value]);}
  function resetWorker(){worker?.terminate();worker=null;}
  function stop(){clearTimeout(timer);timer=null;clearTimeout(timeout);++requestId;pending=null;busy=false;}
  function busyState(value){busy=value;results.setAttribute('aria-busy',String(value));for(const control of results.querySelectorAll('button'))control.disabled=value;previousPage.disabled=nextPage.disabled=value;updateStrip();}
  function fail(message){clearTimeout(timeout);pending=null;busyState(false);count.textContent=message;retry.hidden=false;pages.hidden=true;if(active){stripStatus.textContent='Search needs attention. Open Search results to try again.';previous.disabled=next.disabled=true;}}
  function getWorker() {
    if(worker)return worker;
    const created=new Worker(new URL('./edition-search-worker.js',import.meta.url),{type:'module'});worker=created;
    created.addEventListener('message',event=>{
      if(closed||worker!==created)return;
      const value=event.data,job=pending;
      if(value.type==='error'&&value.id===undefined){resetWorker();fail(value.message);return;}
      if(!job||value.id!==job.id||job.key!==key())return;
      clearTimeout(timeout);pending=null;
      if(value.type==='error'){fail(value.message);return;}
      if(value.type!=='results')return;
      page=value.results;offset=value.offset;total=value.total;signature=job.key;
      render();busyState(false);
      if(job.activateIndex!==undefined){const item=page[job.activateIndex-offset];if(item)visit(item,job.activateIndex);}
      else if(job.restoreActive){
        const state=history.state?.[HISTORY_KEY],item=page[job.restoreActive.index-offset];
        if(item?.id===job.restoreActive.resultId&&state?.resultId===item.id&&state.signature===signature){active={item,index:job.restoreActive.index};updateStrip();applyHighlight();const rect=matchRange?.getBoundingClientRect();if(rect)matchVisible=rect.bottom>readingViewportTop(reader)&&rect.top<innerHeight-16;}
      }
      else if(job.focusResult&&dialog.open)results.querySelector('button')?.focus();
    });
    const workerError=event=>{event.preventDefault?.();if(worker!==created||closed)return;resetWorker();fail('This edition’s search could not start. Please try again.');};
    created.addEventListener('error',workerError);created.addEventListener('messageerror',workerError);
    created.postMessage({type:'init',edition});return created;
  }
  function requestPage(start=0,options={}) {
    if(closed)return;
    clearTimeout(timer);timer=null;clearTimeout(timeout);const id=++requestId;retry.hidden=true;
    if(!input.value.trim()){pending=null;page=[];total=0;offset=0;results.replaceChildren();pages.hidden=true;busyState(false);count.textContent='Enter a word or phrase to search.';return;}
    const queryKey=key();pending={id,key:queryKey,...options};busyState(true);count.textContent='Searching this edition…';
    timeout=setTimeout(()=>{if(pending?.id!==id)return;++requestId;resetWorker();fail('This search took too long. Please try again or choose a section.');},30000);
    try{getWorker().postMessage({type:'search',id,query:input.value,options:{scope:material.value,mode:matching.value,sectionId:section.value,offset:start,limit:PAGE_SIZE}});}catch{resetWorker();fail('This edition’s search could not start. Please try again.');}
  }
  function render() {
    results.replaceChildren();
    count.textContent=total?`${total.toLocaleString()} ${total===1?'match':'matches'} · ${offset+1}–${offset+page.length} shown`:'No matches. Try fewer words or another section.';
    for(const [index,item]of page.entries()){
      const control=button('',()=>visit(item,offset+index),'edition-search-result');control.dataset.resultId=item.id;
      control.append(node('small','',[sourceLabel(item.part,item.sectionLabel),item.kind==='note'?'Edition note':'Reading text'].join(' · ')));
      const snippet=node('span');let from=0;
      for(const [start,end]of item.snippet.ranges){snippet.append(document.createTextNode(item.snippet.text.slice(from,start)),node('mark','',item.snippet.text.slice(start,end)));from=end;}
      snippet.append(document.createTextNode(item.snippet.text.slice(from)));control.append(snippet);results.append(control);
    }
    previousPage.hidden=offset===0;nextPage.hidden=offset+page.length>=total;pages.hidden=previousPage.hidden&&nextPage.hidden;
  }
  function clearHighlight(){matchRange=null;globalThis.CSS?.highlights?.delete('astor-edition-find');for(const element of reader.root.querySelectorAll('.edition-find-target'))element.classList.remove('edition-find-target');}
  function unitElement(id){return document.getElementById(id)||(reader.section.titleUnit?.id===id?reader.root.querySelector('#section-heading'):null);}
  function applyHighlight() {
    clearHighlight();if(!active||active.item.sectionId!==reader.section.id)return;
    const ranges=[];
    for(const source of active.item.sourceRanges||[]){
      const unit=textUnits(reader.section).find(unit=>unit.id===source.unitId);if(!unit||unit.text.slice(source.start,source.end)!==source.quote)continue;
      const element=unitElement(source.unitId),words=element?.querySelector('.words')||element;if(!words)continue;
      const range=rangeForOffsets(words,source.start,source.end);if(range)ranges.push(range);
      if(!globalThis.CSS?.highlights||typeof Highlight==='undefined')element.classList.add('edition-find-target');
    }
    matchRange=ranges[0]||null;
    if(globalThis.CSS?.highlights&&typeof Highlight!=='undefined'){const highlight=new Highlight(...ranges);highlight.priority=1;CSS.highlights.set('astor-edition-find',highlight);}
  }
  function updateStrip(){
    strip.hidden=!active;if(!active)return;
    const query=input.value.trim(),label=query.length>70?query.slice(0,67)+'…':query;
    stripStatus.textContent=`Match ${active.index+1} of ${total.toLocaleString()} · “${label}”`;stripStatus.title=query;
    previous.disabled=busy||active.index<=0;next.disabled=busy||active.index>=total-1;
  }
  function visit(item,index) {
    if(closed||busy||signature!==key())return;
    const from=dialog.open?openingAnchor:null;
    closeSearch(true);
    if(!navigation?.goTo({sectionIndex:item.sectionIndex,unitId:item.unitId,...(item.noteId?{noteId:item.noteId}:{})},from?{from}:{})){navigating=false;return;}
    active={item,index};matchVisible=true;history.replaceState({...history.state,[HISTORY_KEY]:{signature,resultId:item.id,index}},'',location.href);updateStrip();applyHighlight();
  }
  function step(direction){
    if(!active||busy)return;const index=active.index+direction;if(index<0||index>=total)return;
    const item=page[index-offset];if(item)visit(item,index);else requestPage(Math.floor(index/PAGE_SIZE)*PAGE_SIZE,{activateIndex:index});
  }
  function clearActive(){active=null;matchVisible=false;cancelAnimationFrame(layoutFrame);clearHighlight();updateStrip();if(history.state?.[HISTORY_KEY]){const state={...history.state};delete state[HISTORY_KEY];history.replaceState(state,'',location.href);}}
  function changed(){stop();clearActive();page=[];total=0;offset=0;signature='';results.replaceChildren();pages.hidden=true;retry.hidden=true;hint.textContent=matching.value==='all'?'Find these words near one another in the same section or edition note.':'Find whole words. Accents and curly apostrophes need not match exactly; phrases can continue across source lines within a section.';count.textContent=input.value.trim()?'Searching this edition…':'Enter a word or phrase to search.';if(input.value.trim())timer=setTimeout(()=>requestPage(),160);}
  function open(value,{focusResult=false}={}) {
    if(closed)return;
    const other=document.querySelector('dialog:modal');if(other&&other!==dialog)return;
    if(!dialog.open){invoker=document.activeElement;openingAnchor=currentReadingAnchor(reader);openingScroll=scrollY;}navigating=false;
    if(typeof value==='string'){input.value=value;changed();}
    if(!dialog.open){closeHandled=false;dialog.showModal();trigger.setAttribute('aria-expanded','true');}
    if(focusResult&&page.length){const control=[...results.children].find(control=>control.dataset.resultId===active?.item.id)||results.querySelector('button');control?.focus();}
    else input.focus({preventScroll:true});
    if(!signature&&!busy&&!timer&&input.value.trim())requestPage();
  }
  listen(input,'input',changed);for(const field of [material,matching,section])listen(field,'change',changed);
  listen(input,'keydown',event=>{if(event.isComposing)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeSearch();}if(event.key==='ArrowDown'&&!busy&&page.length){event.preventDefault();results.querySelector('button')?.focus();}if(event.key==='Enter'&&!busy&&page.length){event.preventDefault();visit(page[0],offset);}});
  listen(document,'keydown',event=>{
    if(event.defaultPrevented||event.isComposing||event.altKey)return;
    const modal=document.querySelector('dialog:modal');
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){if(modal&&modal!==dialog)return;event.preventDefault();open();}
    if(event.key==='F3'&&active&&!modal){event.preventDefault();step(event.shiftKey?-1:1);}
  });
  function finishClose(){
    if(dialog.open||closeHandled)return;closeHandled=true;const wasPending=Boolean(pending||timer);stop();busyState(false);trigger.setAttribute('aria-expanded','false');if(wasPending&&signature===key()&&page.length)render();
    if(!navigating){
      (invoker?.isConnected?invoker:trigger).focus({preventScroll:true});
      const target=openingAnchor?.sectionId===reader.section.id&&unitElement(openingAnchor.unitId);
      if(target){const rect=(target.querySelector('.words')||target).getBoundingClientRect();window.scrollBy({top:rect.top-openingAnchor.offset,behavior:'instant'});}
      else window.scrollTo({top:openingScroll,behavior:'instant'});
    }
    openingAnchor=null;navigating=false;
  }
  function closeSearch(toSource=false){if(!dialog.open)return;navigating=toSource;dialog.close();finishClose();}
  listen(dialog,'close',finishClose);
  listen(dialog,'cancel',event=>{event.preventDefault();closeSearch();});
  listen(dialog,'click',()=>{if(!dialog.open)finishClose();});
  const external=event=>open(event.detail?.query||'');listen(window,'astor:find-in-edition',external);
  listen(reader.root,'astor:source-navigation',clearActive);
  const observer=new MutationObserver(()=>applyHighlight());observer.observe(reader.root.querySelector('#reading-text'),{childList:true});
  listen(window,'popstate',()=>{
    stop();busyState(false);
    const state=history.state?.[HISTORY_KEY];
    if(state?.signature===signature){
      const item=page.find(item=>item.id===state.resultId);if(item){active={item,index:state.index};updateStrip();applyHighlight();return;}
      active=null;clearHighlight();updateStrip();requestPage(Math.floor(state.index/PAGE_SIZE)*PAGE_SIZE,{restoreActive:{index:state.index,resultId:state.resultId}});return;
    }
    active=null;clearHighlight();updateStrip();
  });
  const readerToolbar=reader.root.querySelector('.reader-toolbar');
  const positionStrip=()=>{strip.style.top=getComputedStyle(readerToolbar).position==='sticky'?`${readerToolbar.getBoundingClientRect().height}px`:'0px';};
  const resize=new ResizeObserver(positionStrip);resize.observe(readerToolbar);listen(window,'resize',positionStrip);positionStrip();
  const matchRect=()=>matchRange?.startContainer.isConnected?matchRange.getBoundingClientRect():null;
  listen(reader.root,'astor:source-restored',event=>{
    const {position,historyPosition}=event.detail||{};
    if(!active||position?.sectionId!==active.item.sectionId||position.unitId!==active.item.unitId)return;
    applyHighlight();let rect=matchRect();const top=readingViewportTop(reader);
    if(rect&&!historyPosition&&!document.querySelector('dialog:modal')&&(rect.bottom<=top||rect.top>=innerHeight-16)){
      window.scrollBy({top:rect.top-(top+(innerHeight-top)/2),behavior:'instant'});rect=matchRect();
    }
    if(rect)matchVisible=rect.bottom>top&&rect.top<innerHeight-16;
  });
  function preserveVisibleMatch(){
    layoutPending=true;cancelAnimationFrame(layoutFrame);const target=active,action=interaction,wasVisible=matchVisible;
    layoutFrame=requestAnimationFrame(()=>{
      layoutPending=false;
      if(closed||!target||active!==target||!wasVisible||action!==interaction||document.querySelector('dialog:modal')||navigation?.restoring)return;
      applyHighlight();const rect=matchRect(),top=readingViewportTop(reader);
      if(rect&&(rect.bottom<=top||rect.top>=innerHeight-16))window.scrollBy({top:rect.top-(top+(innerHeight-top)/2),behavior:'instant'});
    });
  }
  listen(window,'resize',preserveVisibleMatch);
  const appearanceChanges=new MutationObserver(preserveVisibleMatch);appearanceChanges.observe(reader.root,{attributes:true,attributeFilter:['style','data-line-spacing']});
  listen(window,'scroll',()=>{if(layoutPending||navigation?.restoring||document.querySelector('dialog:modal'))return;const rect=matchRect();if(rect)matchVisible=rect.bottom>readingViewportTop(reader)&&rect.top<innerHeight-16;});
  for(const event of ['wheel','touchstart','pointerdown','keydown'])listen(window,event,()=>++interaction);
  const unsubscribe=subscribe((_snapshot,state)=>{if(state.reason==='scope'||state.scope!==owner){owner=state.scope;stop();resetWorker();input.value='';page=[];total=0;signature='';clearActive();stripStatus.textContent='';stripStatus.title='';results.replaceChildren();count.textContent='Enter a word or phrase to search.';pages.hidden=retry.hidden=true;closeSearch(true);openingAnchor=null;}});
  count.textContent='Enter a word or phrase to search.';
  return {open,destroy(){closed=true;stop();resetWorker();cancelAnimationFrame(layoutFrame);observer.disconnect();appearanceChanges.disconnect();resize.disconnect();unsubscribe();abort.abort();clearHighlight();trigger.remove();strip.remove();dialog.remove();}};
}
