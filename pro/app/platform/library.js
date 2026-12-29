import { JOIN, LIBRARY, editionURL } from './routes.js';
import { sectionLabel } from './section-label.js';
import { loadLibrary, subscribe, exportData, getStorageStatus } from './storage.js';
import { node, link, button, getCatalogue, collectionPlate, normalise, cover, bookHref, readerHref, catalogueHref, announce, dateLabel, downloadJSON, downloadText, closeOnBackdrop, errorView } from './ui.js';
import { catalogueCollections, catalogueAuthors, filterCatalogue } from './catalogue-browse.js';
import { queryNotebook } from './notebook-query.js';
import { mountShell, mountFooter } from './shell.js';
import { initLibrarySearch } from './search.js';
import { notebookMarkdown, notebookHTML } from './notebook-export.js';
import { openPersonalNoteEditor } from './note-editor.js';
import { createPassageCitation, PassageCitationError } from './passage-citation.js';
import { openPassageCopy } from './passage-copy.js';
import { validateEdition } from '../reader/model.js';
import { contentResponse } from './access.js';
import { openMarkRemoval, openRemovedRecords } from './removed-records.js';
import { openRecordImport, openReplacementRecovery } from './record-import.js';
import { getReplacementBackup } from './record-recovery.js';
import { indexLibraryActivity, filterLibraryActivity, libraryActivityCounts } from './library-activity.js';
import { mountCatalogueCards, reconcileCatalogueChildren, catalogueFocus, restoreCatalogueFocus } from './catalogue-cards.js';
import { isMember, whenAccountReady } from './account.js';
const root = document.querySelector('#main-content');
let searchAccessSnapshot;
window.addEventListener('astor:account-change', () => { if (['library','shelf','reading'].includes(view) && grid) { renderResults(); updateCatalogueHeading(); } });
window.addEventListener('astor:account-change', event => { searchAccessSnapshot = JSON.stringify(event.detail?.entitlement || null); });
const params = new URLSearchParams(location.search);
let view = ['shelf','notebook','account','reading','browse'].includes(params.get('view')) ? params.get('view') : 'library';
const defaultSort=view==='reading'?'recent':'title';
let books = [], limit = /^\d+$/.test(params.get('show')||'')?Math.max(24,Math.min(10000,Number(params.get('show')))):24, query = (params.get('q') || '').slice(0,200), filter = ['all','novel','drama','poetry','seasonal'].includes(params.get('kind'))?params.get('kind'):'all', sort = ['title','author',...(['shelf','reading'].includes(view)?['recent']:[])].includes(params.get('sort'))?params.get('sort'):defaultSort;
let collection=params.get('collection')||'',author=params.get('author')||'';
let grid, resultCount, more, continueArea, editorialShelf, headingTitle, headingLede, facetSummary, refinementSummary, catalogueTools;
const activityLabels = [['all','All saved books'],['with-place','With a reading place'],['without-place','Without a reading place'],['with-passages','With saved passages'],['with-notes','With my notes']];
let activity = view==='shelf' && activityLabels.some(([value])=>value===params.get('activity')) ? params.get('activity') : 'all';
let layout = params.get('layout')==='catalogue' ? 'catalogue' : 'covers';
let cards, activityField, continueList, continueScope, facetSignature, emptyCatalogue;
let catalogueReady=false, catalogueReadinessGeneration=0;
let notebookUI;
let recoveryButton;
const notebookDialogs = new Set();
const citationSources = new Map();
let citationScope;
let citationRequest = 0;
const notebookDefaults={query:'',edition:'all',section:'all',kind:'all',color:'all',sort:'recent',limit:40};
const notebookFilters={...notebookDefaults};
if(view==='notebook'){
  notebookFilters.query=(params.get('q')||'').slice(0,200);
  for(const name of ['edition','section'])notebookFilters[name]=(params.get(name)||'all').slice(0,200);
  for(const [name,values]of [['kind',['all','notes','highlight','bookmark']],['color',['all','gold','sage','rose']],['sort',['recent','oldest','updated','source']]])if(values.includes(params.get(name)))notebookFilters[name]=params.get(name);
  if(params.get('sort')==='edition')notebookFilters.sort='source';
  if(/^\d+$/.test(params.get('show')||''))notebookFilters.limit=Math.max(40,Math.min(10000,Number(params.get('show'))));
  if(notebookFilters.edition==='all')notebookFilters.section='all';
}
document.title = `${{library:'Library',shelf:'My books',notebook:'Notebook',account:'Reading records',reading:'Reading history',browse:'Browse the library'}[view]} · Astor Pro`;
mountShell(view); mountFooter();
try {
  books = await getCatalogue();
  if (['notebook','shelf','reading'].includes(view)) {
    root.setAttribute('aria-busy','true');
    const status = node('p','',view==='notebook'?'Loading your notebook…':view==='shelf'?'Loading your books…':'Loading your reading history…'); status.setAttribute('role','status'); root.replaceChildren(status);
    await settleCatalogueOwner();
  }
  render(); initLibrarySearch({catalogue:books,trigger:root.querySelector('.fulltext-search-trigger'),initialAccessSnapshot:searchAccessSnapshot});
  if(view==='library')refreshCatalogueOwner();
} catch (error) { errorView(root,error,()=>location.reload()); }
finally { root.removeAttribute('aria-busy'); }
subscribe((snapshot, state) => {
  if (view === 'notebook') refreshNotebook();
  else if (view === 'account') refreshRecovery();
  else if (['library','shelf','reading'].includes(view)) {
    if(state.reason==='scope'){catalogueReady=false;renderResults(snapshot);renderContinue(snapshot);refreshCatalogueOwner();}
    else if(!['settings','sync-error'].includes(state.reason)){renderResults(snapshot);renderContinue(snapshot);}
  }
});
async function settleCatalogueOwner(){
  const generation=++catalogueReadinessGeneration;
  let ready;do{ready=whenAccountReady();await ready;}while(ready!==whenAccountReady());
  if(generation!==catalogueReadinessGeneration)return false;
  catalogueReady=true;return true;
}
function refreshCatalogueOwner(){settleCatalogueOwner().then(current=>{if(current){renderResults();renderContinue();}}).catch(()=>{});}
function catalogueRecords(snapshot){return catalogueReady?snapshot:{saved:[],progress:{},marks:[],settings:snapshot.settings};}

function refreshRecovery(){if(recoveryButton){const backup=getReplacementBackup();recoveryButton.hidden=!backup;recoveryButton.textContent=backup?`Recover the previous copy · ${dateLabel(backup.createdAt)}`:'Recover the previous copy';}}
/** The band the page opens on, as the website's catalogue does: the title, then whatever finds a book. */
function openingBand(title){
  const band=node('section','al-hub-head pro-head'),inner=node('div','al-hub-head-inner'),text=node('div','al-hub-head-text');
  const heading=node('h1','',title);text.append(heading);inner.append(text);band.append(inner);root.append(band);
  return {band,inner,text,heading,tools:()=>{const tools=node('div','catalog-tools');band.append(tools);return tools;}};
}
function pageKind(...names){root.className=['library-main','al-hub','al-hub-catalogue',...names].join(' ');}
/** A choice in the band: the wording of its first option says what it is. */
function bandChoice(field,name){const group=node('span','pro-choice');field.setAttribute('aria-label',name);group.append(field);return group;}
function render() {
  if (view === 'notebook') return renderNotebook();
  if (view === 'account') return renderPrivacy();
  if (view === 'browse') return renderBrowse();
  root.replaceChildren();pageKind('pro-shelf');
  const opening=openingBand('');headingTitle=opening.heading;headingLede=node('p','al-hub-deck');opening.text.append(headingLede);updateCatalogueHeading();
  const tools=opening.tools(),row=node('div','catalog-search-row');
  const search=node('label','catalogue-search');search.append(node('span','al-sr','Find a title or author'));
  const input=node('input');input.type='search';input.placeholder='Title or author';input.value=query;input.id='catalogue-search';input.autocomplete='off';
  input.maxLength=200;input.addEventListener('input',()=>{query=input.value;limit=24;renderResults();updateURL();});search.append(input);
  resultCount=node('p','result-count');resultCount.setAttribute('role','status');row.append(search,resultCount);

  const filters=node('div','catalogue-filters catalog-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter books');
  for (const [id,label] of [['all','All'],['novel','Prose'],['drama','Plays'],['poetry','Poetry'],['seasonal','Seasonal']]) {
    const b=button(label,()=>{filter=id;limit=24;for(const x of filters.children)x.setAttribute('aria-pressed',String(x===b));renderResults();updateURL();},'catalog-filter');
    b.setAttribute('aria-pressed',String(filter===id));filters.append(b);
  }
  // Collection, author and order: open on a wide screen, behind one button on a phone.
  const refinements=node('details','catalogue-refinements'),fields=node('div','catalogue-refinement-fields');refinementSummary=node('summary','catalog-filter','Filters');refinements.append(refinementSummary,fields);
  const narrow=matchMedia('(max-width: 720px)');refinements.open=!narrow.matches;narrow.addEventListener('change',()=>{refinements.open=!narrow.matches;});
  function facet(label,all,values,value,change){const field=node('select');field.append(new Option(all,''));for(const entry of values)field.append(new Option(`${entry.name} (${entry.count})`,entry.name));if(value&&!values.some(entry=>entry.name===value))field.append(new Option(`Unavailable: ${value}`,value));field.value=value;field.addEventListener('change',()=>{change(field.value);limit=24;renderResults();updateURL();});fields.append(bandChoice(field,label));}
  if(view==='shelf'){activityField=node('select');for(const [value,label]of activityLabels)activityField.append(new Option(label,value));activityField.value=activity;activityField.addEventListener('change',()=>{activity=activityField.value;limit=24;renderResults();updateURL();});fields.append(bandChoice(activityField,'Filter my books'));}
  facet('Collection','All collections',catalogueCollections(books),collection,value=>{collection=value;});facet('Author','All authors',catalogueAuthors(books),author,value=>{author=value;});
  const select=node('select');for(const [value,label] of [...(['shelf','reading'].includes(view)?[['recent','Most recently read']]:[]),['title','Arranged by title'],['author','Arranged by author']])select.append(new Option(label,value));select.value=sort;
  select.addEventListener('change',()=>{sort=select.value;limit=24;renderResults();updateURL();});fields.append(bandChoice(select,'Arrange books'));
  fields.append(link('Authors and collections',`${LIBRARY}?view=browse`,'pro-band-link'));
  facetSummary=node('div','catalogue-active-filters');
  const display=node('div','catalogue-display catalog-view');display.setAttribute('role','group');display.setAttribute('aria-label','Display books');
  for(const [value,label]of [['covers','Covers'],['catalogue','List']]){const control=button(label,()=>{layout=value;setLayout();for(const child of display.querySelectorAll('button'))child.setAttribute('aria-pressed',String(child===control));updateURL();});control.setAttribute('aria-pressed',String(layout===value));display.append(control);}
  const kinds=node('div','pro-band-row');kinds.append(filters,display);
  tools.append(row,kinds,refinements,facetSummary);catalogueTools=tools;

  if(view!=='reading'){continueArea=node('section','continue-area');continueArea.setAttribute('aria-label','Continue reading');root.append(continueArea);renderContinue();}
  const catalogue=node('section','catalogue-section');catalogue.id='catalogue';catalogue.setAttribute('aria-label','Books');
  grid=node('ul','edition-grid catalog-grid');grid.id='edition-results';
  const setLayout=()=>{grid.dataset.layout=layout;grid.dataset.view=layout==='catalogue'?'list':'covers';};setLayout();
  more=button('More books',()=>{limit+=24;renderResults();updateURL();grid.children[limit-24]?.querySelector('.edition-main')?.focus();},'al-button is-quiet more-button');
  cards=mountCatalogueCards({grid,books,view,fallback:()=>{if(headingTitle){headingTitle.tabIndex=-1;headingTitle.focus({preventScroll:true});}}});
  catalogue.append(grid,more);root.append(catalogue);renderResults();updateURL();
  document.addEventListener('keydown',event=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!document.querySelector('dialog:modal')&&!event.target.isContentEditable&&!/input|textarea|select/i.test(event.target.tagName)){event.preventDefault();input.focus();input.scrollIntoView({block:'center'});}});
}
function renderBrowse(){
  root.replaceChildren();pageKind('pro-browse');
  const collections=catalogueCollections(books),authors=catalogueAuthors(books);
  const opening=openingBand('Authors and collections');
  const tabs=node('div','browse-tabs catalog-filters');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Browse the library');opening.tools().append(tabs);
  const panels=new Map(),buttons=[];
  for(const [id,text]of [['collections','Collections'],['authors','Authors']]){
    const tab=button(text,()=>draw(id),'catalog-filter');tab.id=`browse-tab-${id}`;tab.dataset.browseTab=id;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',`browse-panel-${id}`);tabs.append(tab);buttons.push(tab);
    const panel=node('section','browse-panel');panel.id=`browse-panel-${id}`;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);panel.tabIndex=0;panels.set(id,panel);
  }
  root.append(...panels.values());
  const collectionList=node('ul','collection-directory al-browse-index');
  // The website's own order of collections, each in its colour; the kinds of book after them.
  const placed=collections.map(entry=>({...entry,plate:collectionPlate(entry.name)}));
  for(const entry of [...placed.filter(entry=>entry.plate),...placed.filter(entry=>!entry.plate)]){const item=node('li',entry.plate?(entry.plate.light?'is-light':''):'is-plain'),target=link('',catalogueHref({collection:entry.name}),'collection-directory-link');if(entry.plate)target.style.setProperty('--swatch',entry.plate.colour);target.append(node('strong','',entry.name),node('span','',`${entry.count} ${entry.count===1?'book':'books'}`));item.append(target);collectionList.append(item);}panels.get('collections').append(collectionList);
  const authorPanel=panels.get('authors'),authorControl=node('label','author-directory-search');authorControl.append(node('span','al-sr','Find an author'));const input=node('input');input.type='search';input.placeholder='Find an author';input.maxLength=200;input.autocomplete='off';input.value=params.get('tab')==='authors'?query:'';authorControl.append(input);
  const authorCount=node('p','result-count');authorCount.setAttribute('role','status');const authorList=node('ul','author-directory');authorPanel.append(authorControl,authorCount,authorList);
  let active=params.get('tab')==='authors'?'authors':'collections';
  function drawAuthors(){const needle=normalise(input.value.trim()),entries=authors.filter(entry=>normalise(entry.name).includes(needle));authorCount.textContent=`${entries.length} ${entries.length===1?'author':'authors'}`;authorList.replaceChildren();for(const entry of entries){const item=node('li'),target=link('',catalogueHref({author:entry.name}));target.append(node('span','author-directory-name',entry.name),node('small','',`${entry.count} ${entry.count===1?'book':'books'}`));item.append(target);authorList.append(item);}if(!entries.length){const empty=node('li','empty-state');empty.append(node('h2','','No authors found.'),node('p','','Try another name, or part of one.'));authorList.append(empty);}}
  function address(){const url=new URL(location.href);active==='authors'?url.searchParams.set('tab','authors'):url.searchParams.delete('tab');active==='authors'&&input.value.trim()?url.searchParams.set('q',input.value):url.searchParams.delete('q');history.replaceState(history.state,'',url);}
  function draw(id,update=true){active=id;for(const tab of buttons){const selected=tab.dataset.browseTab===id;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;panels.get(tab.dataset.browseTab).hidden=!selected;}if(update)address();}
  input.addEventListener('input',()=>{drawAuthors();address();});tabs.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();let index=buttons.indexOf(document.activeElement);index=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[index].focus();draw(buttons[index].dataset.browseTab);});drawAuthors();draw(active,false);
}
function updateURL(){const url=new URL(location.href);for(const [name,value]of [['q',query],['kind',filter==='all'?'':filter],['collection',collection],['author',author],['sort',sort===defaultSort?'':sort],['show',limit>24?String(limit):''],['layout',layout==='catalogue'?'catalogue':''],['activity',view==='shelf'&&activity!=='all'?activity:'']])value?url.searchParams.set(name,value):url.searchParams.delete(name);history.replaceState(history.state,'',url);}
function updateCatalogueHeading(){if(!headingTitle)return;const selected=view==='library'?(author?(author.length<=65?author:'Selected editions'):collection):'';headingTitle.textContent=view==='shelf'?'My books':view==='reading'?'Reading history':selected||'Library';headingLede.replaceChildren();headingLede.hidden=isMember()||!['library','shelf'].includes(view)||Boolean(selected);if(!headingLede.hidden&&view==='library')headingLede.append('The opening of every book is free. ',link('Members',JOIN),' can read every one to the end, with all its notes.');if(view==='shelf')headingLede.hidden=true;if(view==='library')document.title=`${selected||'Library'} · Astor Pro`;}
function shortAuthor(author){return author.length>65 ? 'Various authors' : author;}
function renderContinue(snapshot = loadLibrary()){
  if(!continueArea)return;
  const state=catalogueRecords(snapshot);
  const scope=getStorageStatus().scope;
  if(continueScope!==scope){continueArea.replaceChildren();continueList=null;continueScope=scope;}
  const index=indexLibraryActivity(books,state);
  const recent=filterLibraryActivity(books,{index,activity:'with-place',sort:'recent'}).slice(0,3);
  if(!continueList){const inner=node('div','continue-inner'),top=node('div','al-section-head');top.append(node('h2','','Continue reading'),link('Reading history',`${LIBRARY}?view=reading`,'al-arrow reading-history-link'));continueList=node('div','continue-list');inner.append(top,continueList);continueArea.append(inner);}
  const focus=catalogueFocus(continueList,'.continue-book'),existing=new Map([...continueList.children].map(item=>[item.dataset.editionId,item]));
  const children=recent.map(book=>{const entry=index.get(book.id),section=entry.section;let target=existing.get(book.id);if(!target){target=link('','','continue-book');target.dataset.editionId=book.id;const detail=node('div');detail.append(node('h3','',book.title),node('p'),node('small'));target.setAttribute('aria-label',`Continue reading ${editionLabel(book)}`);detail.append(node('span','continue-go','Continue'));target.append(cover(book),detail);}target.href=readerHref(book,section?.id,section?entry.place.unitId:undefined);target.querySelector('p').textContent=section?sectionLabel(section):'Saved place unavailable';target.querySelector('small').textContent=section?[`${book.sections.indexOf(section)+1} of ${book.sectionCount}`,books.some(other=>other.title===book.title&&other.id!==book.id)?book.edition:''].filter(Boolean).join(' · '):'Open the book';return target;});
  reconcileCatalogueChildren(continueList,children);continueArea.hidden=!recent.length;restoreCatalogueFocus(continueList,focus,()=>{if(headingTitle){headingTitle.tabIndex=-1;headingTitle.focus({preventScroll:true});}},'.continue-book');
}
function renderResults(snapshot = loadLibrary()){
  if(!grid)return;
  const state=catalogueRecords(snapshot),loading=!catalogueReady&&['shelf','reading'].includes(view);
  const index=indexLibraryActivity(books,state),base=filterCatalogue(books,{query,kind:filter,collection,author,sort,view,saved:state.saved,progress:state.progress});
  const matches=filterLibraryActivity(base,{index,activity:view==='shelf'?activity:'all',sort:['shelf','reading'].includes(view)?sort:'title'});
  if(activityField){activityField.disabled=!catalogueReady;const counts=libraryActivityCounts(base,index);for(const option of activityField.options){const label=activityLabels.find(([value])=>value===option.value)[1];option.textContent=`${label} (${counts[option.value]})`;}activityField.value=activity;}
  // With nothing saved, or nothing read, there is nothing to look through.
  if(catalogueTools)catalogueTools.hidden=['shelf','reading'].includes(view)&&catalogueReady&&!books.some(book=>view==='shelf'?state.saved?.includes?.(book.id):state.progress?.[book.id]);
  updateCatalogueHeading();if(editorialShelf)editorialShelf.hidden=Boolean(query.trim()||filter!=='all'||collection||author);facetSummary.hidden=!collection&&!author;const facetCount=Number(Boolean(collection))+Number(Boolean(author))+Number(view==='shelf'&&activity!=='all');refinementSummary.textContent=`Filters${facetCount?` (${facetCount})`:''}`;
  const nextFacets=JSON.stringify([collection,author]);if(facetSignature!==nextFacets){facetSignature=nextFacets;facetSummary.replaceChildren();
  for(const [name,value]of [['collection',collection],['author',author]])if(value){const clear=button(value.length>70?value.slice(0,67)+'…':value,()=>{if(name==='collection')collection='';else author='';const field=root.querySelector(`[aria-label="${name==='collection'?'Collection':'Author'}"]`);if(field)field.value='';limit=24;renderResults();updateURL();if(field?.getClientRects().length)field.focus({preventScroll:true});else refinementSummary.focus({preventScroll:true});},'catalogue-filter-clear');clear.title=value;clear.setAttribute('aria-label',`Remove ${name} filter: ${value}`);clear.append(node('span','', ' ×'));facetSummary.append(clear);}}
  const countText=loading?(view==='shelf'?'Loading your books…':'Loading your reading history…'):`${matches.length} ${matches.length===1?'book':'books'}${query?` matching “${query.trim()}”`:''}`;
  if(resultCount.textContent!==countText)resultCount.textContent=countText;
  let empty;
  if(!matches.length&&!loading){
    const narrowed=Boolean(query.trim()||filter!=='all'||collection||author||activity!=='all');
    if(!emptyCatalogue){const item=node('li','empty-state'),title=node('h2'),message=node('p'),clear=button('Clear filters',clearCatalogueFilters,'al-button is-quiet'),explore=link('Browse the library',`${LIBRARY}#catalogue`,'al-button');item.append(title,message,clear,explore);emptyCatalogue={item,title,message,clear,explore};}
    empty=emptyCatalogue.item;
    emptyCatalogue.title.textContent=view==='shelf'&&!narrowed?'No saved books yet':view==='reading'&&!narrowed?'Nothing here yet':'No books found';
    emptyCatalogue.message.textContent=view==='shelf'&&!narrowed?'Save a book from the library to add it here.':view==='reading'&&!narrowed?'Start reading a book to save your place here.':'Try another title or author, or clear the filters.';
    emptyCatalogue.clear.hidden=!narrowed;emptyCatalogue.explore.hidden=!['shelf','reading'].includes(view);
  }
  cards.render(matches.slice(0,limit),state,index,empty,catalogueReady);

  more.hidden=loading||matches.length<=limit;
}
function clearCatalogueFilters(){
  query='';filter='all';collection='';author='';activity='all';limit=24;
  root.querySelector('#catalogue-search').value='';for(const label of ['Collection','Author'])root.querySelector(`[aria-label="${label}"]`).value='';
  for(const control of root.querySelectorAll('.catalogue-filters button'))control.setAttribute('aria-pressed',String(control.textContent==='All'));
  if(activityField)activityField.value='all';renderResults();updateURL();root.querySelector('#catalogue-search').focus({preventScroll:true});
}

function editionLabel(book) {
  return book.title + (books.some(other => other.title === book.title && other.id !== book.id) ? ` · ${book.author} · ${book.edition}` : '');
}
function notebookEntries(marks = loadLibrary().marks) {
  return queryNotebook(marks,{books,...notebookFilters});
}
function updateNotebookURL(){
  const url=new URL(location.href);
  for(const [name,value]of [['q',notebookFilters.query],['edition',notebookFilters.edition],['section',notebookFilters.section],['kind',notebookFilters.kind],['color',notebookFilters.color],['sort',notebookFilters.sort],['show',notebookFilters.limit]]){
    const standard=name==='show'?40:name==='q'?'':name==='sort'?'recent':'all';
    value===standard?url.searchParams.delete(name):url.searchParams.set(name,String(value));
  }
  history.replaceState(history.state,'',url);
}
function clearNotebookFilters(){
  Object.assign(notebookFilters,notebookDefaults);
  for(const name of ['query','edition','section','kind','color','sort'])notebookUI[name==='query'?'search':name].value=notebookFilters[name];
  refreshNotebook(true);updateNotebookURL();notebookUI.search.focus({preventScroll:true});
}
function notebookFocus(element = document.activeElement) {
  const row = element?.closest('.notebook-entry');
  const scope=getStorageStatus().scope;
  if (row && notebookUI?.list.contains(row)) return { scope, markId: row.dataset.markId, action: element.dataset.notebookAction, index: [...notebookUI.list.children].indexOf(row) };
  return { scope, element };
}
function restoreNotebookFocus(token) {
  if (!token || token.scope!==getStorageStatus().scope || document.querySelector('dialog:modal')) return;
  if (token.element?.isConnected) { token.element.focus({ preventScroll: true }); return; }
  if (token.markId) {
    const row = [...(notebookUI?.list.children || [])].find(row => row.dataset.markId === token.markId) || notebookUI?.list.children[Math.max(0, Math.min(token.index, notebookUI.list.children.length - 1))];
    const target = [...(row?.querySelectorAll('[data-notebook-action]') || [])].find(element => element.dataset.notebookAction === token.action) || row?.querySelector('a,button');
    if (target) { target.focus({ preventScroll: true }); return; }
  }
  (notebookUI?.search.isConnected && !notebookUI.controls.hidden ? notebookUI.search : notebookUI?.exportButton)?.focus({ preventScroll: true });
}
function notebookDialog(title, kind) {
  ++citationRequest;
  const focus = notebookFocus();
  const dialog = node('dialog', 'form-dialog notebook-dialog');
  const header = node('div', 'dialog-heading');
  const heading = node('h2', '', title); heading.id = `notebook-${kind}-title`;
  const close = button('×', () => dialog.close(), 'dialog-close'); close.setAttribute('aria-label', `Close ${title.toLowerCase()}`);
  header.append(heading, close); dialog.append(header); dialog.setAttribute('aria-labelledby', heading.id);
  document.body.append(dialog); notebookDialogs.add(dialog); closeOnBackdrop(dialog);
  dialog.addEventListener('close', () => { notebookDialogs.delete(dialog); dialog.remove(); restoreNotebookFocus(focus); }, { once: true });
  return dialog;
}
function renderNotebook() {
  root.replaceChildren();
  pageKind('pro-notebook');
  const opening=openingBand('Notebook');
  const exportButton = button('Export', openNotebookExport, 'catalog-filter');
  const headingActions=node('div','notebook-heading-actions');
  const removedButton=button('Recently removed',()=>{const focus=notebookFocus();const controller=openRemovedRecords({books,returnFocus:()=>restoreNotebookFocus(focus)});notebookDialogs.add(controller.dialog);controller.dialog.addEventListener('close',()=>notebookDialogs.delete(controller.dialog),{once:true});},'catalog-filter');removedButton.setAttribute('aria-haspopup','dialog');
  exportButton.setAttribute('aria-haspopup', 'dialog'); headingActions.append(exportButton,removedButton);opening.inner.append(headingActions);const tools=opening.tools();
  const empty = node('div', 'notebook-empty');
  empty.append(node('h2', '', 'Nothing saved yet'), node('p', '', 'Select any words while you are reading to highlight them or write a note. They are kept here, with your bookmarks.'), link('Browse the library', `${LIBRARY}#catalogue`, 'al-button'));
  const controls = node('div', 'notebook-controls');
  const searchLabel = node('label', 'notebook-query catalogue-search'), search = node('input');searchLabel.append(node('span','al-sr','Find in your notebook'));
  search.type = 'search'; search.value = notebookFilters.query; search.maxLength=200; search.autocomplete='off'; search.placeholder = 'Passage, note, title or author'; searchLabel.append(search); const row=node('div','catalog-search-row');row.append(searchLabel);controls.append(row);
  const bar = node('div', 'notebook-bar catalogue-refinement-fields');
  function select(accessibleName, values) {
    const input = node('select'); for (const [value, text] of values) input.append(new Option(text, value));
    bar.append(bandChoice(input, accessibleName)); return input;
  }
  const edition = select('Filter notebook by edition', [['all', 'All books']]);
  const section = select('Filter notebook by section', [['all', 'All sections']]);
  const kind = select('Type of saved entry', [['all', 'All entries'], ['highlight', 'Highlights'], ['bookmark', 'Bookmarks'], ['notes', 'With personal notes']]);
  const color = select('Filter notebook by colour', [['all', 'All colours'], ['gold', 'Gold highlights'], ['sage', 'Sage highlights'], ['rose', 'Rose highlights']]);
  const sort = select('Arrange notebook', [['recent', 'Newest first'], ['oldest', 'Oldest first'], ['updated', 'Recently edited'], ['source', 'In order of book']]);
  kind.value = notebookFilters.kind; color.value=notebookFilters.color; sort.value = notebookFilters.sort;
  const refinements=node('details','notebook-refinements catalogue-refinements'),refinementSummary=node('summary','catalog-filter','Filters');refinements.append(refinementSummary,bar);controls.append(refinements);
  const narrow=matchMedia('(max-width: 720px)');refinements.open=!narrow.matches;narrow.addEventListener('change',()=>{refinements.open=!narrow.matches;});
  const count = node('p', 'result-count'); count.setAttribute('role', 'status');row.append(count);
  const list = node('div', 'notebook-list');
  const more = button('More saved passages', () => {
    const firstNew = notebookFilters.limit; notebookFilters.limit += 40; refreshNotebook(true);updateNotebookURL();
    list.children[firstNew]?.querySelector('a,button')?.focus();
  }, 'al-button is-quiet more-button');
  tools.append(controls); root.append(empty, list, more);
  notebookUI = { search, edition, section, kind, color, sort, controls, count, list, more, empty, exportButton, refinementSummary, scope: getStorageStatus().scope, editions: '', sections: '', signature: '' };
  for (const [input, name] of [[search, 'query'], [edition, 'edition'], [section,'section'], [kind, 'kind'], [color,'color'], [sort, 'sort']]) input.addEventListener(input === search ? 'input' : 'change', () => { notebookFilters[name] = input.value; if(name==='edition')notebookFilters.section='all';notebookFilters.limit = 40; refreshNotebook(true);updateNotebookURL(); });
  refreshNotebook(true);
}
function refreshNotebook(force = false) {
  if (!notebookUI) return;
  const ui = notebookUI, scope = getStorageStatus().scope;
  if (scope !== ui.scope) {
    for (const dialog of notebookDialogs) dialog.close();
    citationSources.clear();
    ++citationRequest;
    ui.scope = scope; Object.assign(notebookFilters,notebookDefaults);
    ui.search.value = ''; ui.edition.value = 'all'; ui.section.value='all';ui.kind.value = 'all';ui.color.value='all'; ui.sort.value = 'recent'; updateNotebookURL();force = true;
  }
  const all = loadLibrary().marks;
  const signature = JSON.stringify(all);
  if (!force && signature === ui.signature) return;
  ui.signature = signature;
  const ids = [...new Set(all.map(mark => mark.editionId))].sort((a,b)=>{const first=books.find(book=>book.id===a),second=books.find(book=>book.id===b);return(first?.title||a).localeCompare(second?.title||b,'en')||a.localeCompare(b,'en');}), editions = JSON.stringify([ids,notebookFilters.edition]);
  if (editions !== ui.editions) {
    ui.edition.replaceChildren(new Option('All books', 'all'));
    for (const id of ids) { const book = books.find(book => book.id === id); ui.edition.append(new Option(book ? editionLabel(book) : `Edition outside this library · ${id}`, id)); }
    if(notebookFilters.edition!=='all'&&!ids.includes(notebookFilters.edition)){const book=books.find(book=>book.id===notebookFilters.edition);ui.edition.append(new Option(book?editionLabel(book):`Edition outside this library · ${notebookFilters.edition}`,notebookFilters.edition));}
    ui.edition.value = notebookFilters.edition; ui.editions = editions;
  }
  const selectedBook=books.find(book=>book.id===notebookFilters.edition),sectionIds=[...new Set(all.filter(mark=>mark.editionId===notebookFilters.edition).map(mark=>mark.sectionId))],sections=JSON.stringify([notebookFilters.edition,notebookFilters.section,sectionIds]);
  if(sections!==ui.sections){
    ui.section.replaceChildren(new Option(notebookFilters.edition==='all'?'All sections':'All sections','all'));
    const known=selectedBook?.sections||[];
    for(const item of known)ui.section.append(new Option(sectionLabel(item),item.id));
    for(const id of sectionIds)if(!known.some(item=>item.id===id))ui.section.append(new Option(`Saved section · ${id}`,id));
    if(notebookFilters.section!=='all'&&![...ui.section.options].some(option=>option.value===notebookFilters.section))ui.section.append(new Option(`Unavailable section · ${notebookFilters.section}`,notebookFilters.section));
    ui.section.value=notebookFilters.section;ui.section.disabled=notebookFilters.edition==='all';ui.sections=sections;
  }
  const focus = ui.list.contains(document.activeElement) ? notebookFocus() : null;
  const entries = notebookEntries(all);
  const selectedFacets=['edition','section','kind','color'].filter(name=>notebookFilters[name]!=='all').length;
  ui.refinementSummary.textContent=`Filters${selectedFacets?` (${selectedFacets})`:''}`;
  ui.controls.hidden = !all.length; ui.empty.hidden = Boolean(all.length); ui.count.hidden = !all.length;
  ui.count.textContent = `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}${notebookFilters.query.trim() ? ` matching “${notebookFilters.query.trim()}”` : ''}`;
  ui.list.replaceChildren(); ui.more.hidden = entries.length <= notebookFilters.limit;
  if (!entries.length && all.length) {
    const empty = node('div', 'empty-state'); empty.append(node('h2', '', 'Nothing matches'), node('p', '', 'Try another word, or clear the filters.'),button('Clear filters',clearNotebookFilters,'al-button is-quiet')); ui.list.append(empty);
  }
  for (const mark of entries.slice(0, notebookFilters.limit)) {
    const book = books.find(book => book.id === mark.editionId), section = book?.sections.find(section => section.id === mark.sectionId);
    const article = node('article', 'notebook-entry'); article.dataset.markId = mark.id;article.dataset.markKind=mark.kind||'highlight';if(mark.kind!=='bookmark')article.dataset.markColor=mark.color||'gold';
    const source = node('p', 'notebook-source'); source.append(node('strong', '', book ? editionLabel(book) : 'Edition outside this library'), node('span', '', section ? sectionLabel(section) : 'Saved passage'));
    article.append(node('blockquote', '', mark.quote || 'Bookmarked place'), source);
    if (mark.note) article.append(node('p', 'personal-thought', mark.note));
    const actions = node('div', 'notebook-actions');
    if (book) { const back = link('Go to the passage', readerHref(book, mark.sectionId, mark.unitId), 'al-arrow'); back.dataset.notebookAction = 'return'; actions.append(back); }
    else actions.append(node('span', '', 'This edition is not currently in the library.'));
    const edit = button('Edit note', () => editNote(mark), 'text-button'); edit.dataset.notebookAction = 'edit'; edit.setAttribute('aria-haspopup', 'dialog');
    if (book) { const copy = button('Copy with reference', () => copyNotebookPassage(mark, copy), 'text-button'); copy.dataset.notebookAction = 'copy'; copy.setAttribute('aria-haspopup', 'dialog'); actions.append(copy); }
    const remove = button('Remove', () => confirmRemove(mark), 'text-button'); remove.dataset.notebookAction = 'remove';
    actions.append(node('small', '', dateLabel(mark.createdAt)), edit, remove); article.append(actions); ui.list.append(article);
  }
  restoreNotebookFocus(focus);
}
function editNote(mark) {
  if ([...notebookDialogs].some(dialog => dialog.open)) return;
  ++citationRequest;
  const focus = notebookFocus();
  const editor = openPersonalNoteEditor({ mark, onSaved: () => announce('Note saved.'), returnFocus: () => restoreNotebookFocus(focus) });
  notebookDialogs.add(editor.dialog);
  editor.dialog.addEventListener('close', () => notebookDialogs.delete(editor.dialog), { once: true });
}
async function citationEdition(book, scope) {
  if (citationScope !== scope) { citationSources.clear(); citationScope = scope; }
  if (citationSources.has(book.id)) { const entry = citationSources.get(book.id); citationSources.delete(book.id); citationSources.set(book.id, entry); return entry; }
  if (book.contentPath !== `content/${book.key}.json`) throw new Error('The edition could not be checked.');
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 15000);
  const promise = (async () => {
    try {
      const response = await fetch(editionURL(book.key), { signal: controller.signal });
      await contentResponse(response);
      const edition = validateEdition(await response.json());
      if (edition.id !== book.id) throw new Error('The edition could not be checked.');
      return edition;
    } finally { clearTimeout(timer); }
  })();
  citationSources.set(book.id, promise);
  while (citationSources.size > 4) citationSources.delete(citationSources.keys().next().value);
  try { return await promise; } catch (error) { if (citationSources.get(book.id) === promise) citationSources.delete(book.id); throw error; }
}
async function copyNotebookPassage(mark, trigger) {
  if ([...notebookDialogs].some(dialog => dialog.open) || trigger.disabled) return;
  const scope = getStorageStatus().scope, focus = notebookFocus(trigger), book = books.find(book => book.id === mark.editionId);
  if (!book) return;
  const request = ++citationRequest;
  trigger.disabled = true; trigger.textContent = 'Checking passage…'; trigger.setAttribute('aria-busy', 'true');
  try {
    const edition = await citationEdition(book, scope);
    if (getStorageStatus().scope !== scope || request !== citationRequest || [...notebookDialogs].some(dialog => dialog.open)) return;
    const latest = loadLibrary().marks.find(entry => entry.id === mark.id);
    if (!latest || ['editionId', 'sectionId', 'unitId', 'start', 'end', 'quote'].some(field => latest[field] !== mark[field])) throw new Error('This saved passage changed. Reopen the entry before copying it.');
    const citation = createPassageCitation(edition, latest, { bookKey: book.key, baseURL: location.href, expectedOrigin: location.origin });
    const copy = openPassageCopy(citation, { returnFocus: () => restoreNotebookFocus(focus) });
    notebookDialogs.add(copy.dialog);
    copy.dialog.addEventListener('close', () => notebookDialogs.delete(copy.dialog), { once: true });
  } catch (error) {
    if (getStorageStatus().scope === scope && request === citationRequest) announce(error instanceof PassageCitationError ? error.message : 'This passage could not be checked against its edition. Your saved quotation remains available in a notebook export.');
  } finally { if (trigger.isConnected) { trigger.disabled = false; trigger.textContent = 'Copy with reference'; trigger.removeAttribute('aria-busy'); } }
}
function confirmRemove(mark) {
  if ([...notebookDialogs].some(dialog => dialog.open)) return;
  ++citationRequest;
  const focus=notebookFocus(),controller=openMarkRemoval({mark,returnFocus:()=>restoreNotebookFocus(focus),onRemoved:()=>announce('Saved passage removed. You can restore it from Recently removed.')});
  notebookDialogs.add(controller.dialog);controller.dialog.addEventListener('close',()=>notebookDialogs.delete(controller.dialog),{once:true});
}
function openNotebookExport() {
  if ([...notebookDialogs].some(dialog => dialog.open)) return;
  const scope = getStorageStatus().scope, all = loadLibrary().marks, selected = notebookEntries(all);
  const dialog = notebookDialog('Export your notebook', 'export');
  dialog.append(node('p', '', 'Download your saved passages and notes. Use the complete backup to keep your saved books, reading places and reading settings too.'));
  const choices = node('fieldset', 'notebook-export-scope'); choices.append(node('legend', '', 'Entries in the readable copy'));
  function choice(value, text, checked) { const label = node('label'), input = node('input'); input.type = 'radio'; input.name = 'notebook-export-scope'; input.value = value; input.checked = checked; label.append(input, document.createTextNode(text)); choices.append(label); return input; }
  const selection = choice('selection', `Current selection · ${selected.length} ${selected.length === 1 ? 'entry' : 'entries'}`, true);
  choice('all', `All notebook entries · ${all.length}`, false);
  const actions = node('div', 'dialog-actions');
  function readable(format) {
    if (getStorageStatus().scope !== scope) { dialog.close(); return; }
    const marks = selection.checked ? selected : all;
    const options = { baseURL: location.href, expectedOrigin: location.origin, exportedAt: new Date().toISOString() };
    const value = format === 'markdown' ? notebookMarkdown(books, marks, options) : notebookHTML(books, marks, options);
    downloadText(value, `astor-pro-notebook.${format === 'markdown' ? 'md' : 'html'}`, format === 'markdown' ? 'text/markdown;charset=utf-8' : 'text/html;charset=utf-8');
    announce(`Notebook copy downloaded: ${marks.length} ${marks.length === 1 ? 'entry' : 'entries'}.`);
  }
  const markdown = button('Download Markdown', () => readable('markdown'), 'solid-button');
  const html = button('Download printable copy', () => readable('html'), 'outline-button');
  const update = () => { markdown.disabled = html.disabled = !(selection.checked ? selected : all).length; };
  choices.addEventListener('change', update); update(); actions.append(markdown, html);
  const backup = button('Back up all reading records (JSON)', () => { if (getStorageStatus().scope === scope) downloadJSON(exportData(), 'astor-pro-records.json'); }, 'text-button');
  dialog.append(choices, actions, node('p', 'small-print', 'Markdown opens in text and writing apps. Open the printable HTML copy in your browser and choose Print to print or save as a PDF. Readable copies are separate from the JSON backup used to restore your records.'), backup); dialog.showModal(); selection.focus();
}
function renderPrivacy(){
  root.replaceChildren();pageKind('pro-records');openingBand('Reading records');
  const article=node('article','reading-privacy');article.append(node('h2','','On this device'),node('p','','Your saved books, reading places, bookmarks, highlights and notes are stored in this browser. Your browser can clear this storage.'),node('h2','','Your Astor account'),node('p','','When you are signed in and synchronisation is connected, changes are also saved to your Astor account. Open Account to check the current status.'),node('h2','','Keep a backup'),node('p','','A backup includes your saved books, reading places, bookmarks, highlights, notes and reading settings. Importing a backup replaces the current reader’s records in this browser.'));
  const actions=node('div','dialog-actions');actions.append(button('Export reading records',()=>downloadJSON(exportData(),'astor-pro-records.json'),'solid-button'));
  const label=node('label','outline-button file-label','Import records');const input=node('input');input.type='file';input.accept='application/json,.json';input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;openRecordImport(file,{focusTarget:input,onImported:refreshRecovery});input.value='';});label.append(input);actions.append(label);
  recoveryButton=button('Recover the previous copy',()=>openReplacementRecovery({focusTarget:recoveryButton,onImported:refreshRecovery}),'text-button');recoveryButton.setAttribute('aria-haspopup','dialog');actions.append(recoveryButton);
  article.append(actions,node('p','small-print','Before an import, Astor keeps one previous copy for the current reader in this browser. Replacing records is reflected in your account if synchronisation is connected. Keep a downloaded export for a lasting backup.'),link('Astor Library privacy notice','/privacy/','al-arrow'));root.append(article);refreshRecovery();
}
