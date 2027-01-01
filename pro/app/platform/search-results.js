import { node, link, cover, readerHref, bookHref } from './ui.js';

const hasSharedTitle=(book,catalogue)=>catalogue.some(other=>other.id!==book.id&&other.title===book.title);

export function searchEditionLabel(book,catalogue){
  const duplicated=hasSharedTitle(book,catalogue);
  const sharedEdition=catalogue.some(other=>other.id!==book.id&&other.title===book.title&&other.edition===book.edition);
  return [book.title,...(duplicated?[...(sharedEdition?[book.author]:[]),book.edition]:[])].filter(Boolean).join(' · ');
}

export function searchSectionLabel(section){
  const part=section.part||'',label=section.label||section.title||'';
  const includesPart=part&&label.toLocaleLowerCase().startsWith(part.toLocaleLowerCase())&&(!label[part.length]||/[\s,.:;·–—-]/u.test(label[part.length]));
  return [includesPart?'':part,label].filter(Boolean).join(' · ');
}

const passageBookLabel=(book,catalogue)=>[book.title,...(hasSharedTitle(book,catalogue)?[book.author]:[])].filter(Boolean).join(' · ');
const passageSourceLabel=(book,section,item)=>[searchSectionLabel(section),item.kind==='note'?'Note':''].filter(Boolean).join(' · ');

export function searchPassageLabel(book,section,item,catalogue){
  return [passageBookLabel(book,catalogue),passageSourceLabel(book,section,item)].filter(Boolean).join(' · ');
}

// Invalid highlights never change or discard source text. Valid ranges are
// sorted and united before rendering so overlapping ranges cannot repeat it.
export function searchSnippetSegments(snippet){
  const text=typeof snippet?.text==='string'?snippet.text:'';
  const ranges=(Array.isArray(snippet?.ranges)?snippet.ranges:[])
    .filter(range=>Array.isArray(range)&&range.length===2&&Number.isSafeInteger(range[0])&&Number.isSafeInteger(range[1])&&range[0]>=0&&range[0]<range[1]&&range[1]<=text.length)
    .map(range=>[...range]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const merged=[];
  for(const range of ranges){
    const previous=merged.at(-1);
    if(previous&&range[0]<=previous[1])previous[1]=Math.max(previous[1],range[1]);
    else merged.push(range);
  }
  const segments=[];let offset=0;
  for(const [start,end] of merged){
    if(start>offset)segments.push({text:text.slice(offset,start),marked:false});
    segments.push({text:text.slice(start,end),marked:true});offset=end;
  }
  if(offset<text.length)segments.push({text:text.slice(offset),marked:false});
  return segments;
}

export function renderSearchPassages(root,items,catalogue,{heading=false}={}){
  const books=new Map(catalogue.map(book=>[book.id,book]));let count=0;
  for(const item of items){
    const book=books.get(item?.editionId),section=book?.sections.find(section=>section.id===item.sectionId);
    if(!book||!section||!['text','note'].includes(item.kind)||typeof item.unitId!=='string'||!item.unitId||typeof item.snippet?.text!=='string')continue;
    if(item.kind==='note'&&(typeof item.noteId!=='string'||!item.noteId))continue;
    const href=new URL(readerHref(book,section.id,item.unitId),location.href);
    if(item.kind==='note')href.searchParams.set('note',item.noteId);
    const result=link('',href.pathname+href.search+href.hash,'library-passage-result');
    const body=node('div','library-result-body'),source=node('small'),sourceLabel=passageSourceLabel(book,section,item);
    source.append(node('span','library-result-book',passageBookLabel(book,catalogue)));
    if(sourceLabel)source.append(node('span','sr-only',' · '),node('span','library-result-source',sourceLabel));
    const snippet=node('p');
    for(const segment of searchSnippetSegments(item.snippet))snippet.append(segment.marked?node('mark','',segment.text):document.createTextNode(segment.text));
    const picture=node('span','library-result-cover');picture.setAttribute('aria-hidden','true');picture.append(cover(book));
    body.append(source,snippet);result.append(picture,body);
    if(!count&&heading)root.append(node('h3','','Passages'));
    root.append(result);count++;
  }
  return count;
}

export function renderSearchTitles(root,books,catalogue){
  const source=new Map(catalogue.map(book=>[book.id,book])),list=node('div','library-title-matches'),seen=new Set();let count=0;
  for(const candidate of books){
    const book=source.get(candidate?.id);if(!book||seen.has(book.id))continue;
    seen.add(book.id);const result=link('',bookHref(book));
    const picture=node('span','library-result-cover'),body=node('span','library-result-body');picture.setAttribute('aria-hidden','true');picture.append(cover(book));
    body.append(node('strong','',book.title),node('small','',hasSharedTitle(book,catalogue)?[book.author,book.edition].filter(Boolean).join(' · '):book.author));result.append(picture,body);list.append(result);count++;
  }
  if(count)root.append(list);
  return count;
}
