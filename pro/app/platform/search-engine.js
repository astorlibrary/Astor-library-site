import { SEARCH_VERSION, termShard, deltaDecode, intersectSorted, parseQuery, passageText, matchingRanges, passageLocator, makeSnippet } from './search-core.js';

export function createSearchEngine(load) {
  let manifestPromise;
  const terms = new Map(), passages = new Map();
  async function cached(cache,path,signal,maximum){
    if(cache.has(path)){const value=cache.get(path);cache.delete(path);cache.set(path,value);return value;}
    const value=await load(path,signal);if(signal?.aborted)throw new DOMException('Search cancelled','AbortError');cache.set(path,value);
    while(cache.size>maximum)cache.delete(cache.keys().next().value);return value;
  }
  async function manifest(signal){
    if(manifestPromise)return manifestPromise;
    const data=await load('manifest.json',signal);
    if(signal?.aborted)throw new DOMException('Search cancelled','AbortError');
    if(data.schemaVersion!==SEARCH_VERSION||!Array.isArray(data.editions)||!Array.isArray(data.files)||!/^[a-f0-9]{16}$/.test(data.revision))throw new Error('The library search index could not be read.');
    manifestPromise=data;return data;
  }
  async function search(value, options={}){
    const parsed=parseQuery(value,options.mode);const signal=options.signal;
    const check=()=>{if(signal?.aborted)throw new DOMException('Search cancelled','AbortError');};
    check();const data=await manifest(signal);check();
    const lists=[];
    for(const term of parsed.terms){
      const shard=await cached(terms,`terms-${termShard(term)}-${data.revision}.json`,signal,24);check();
      lists.push(deltaDecode(Object.hasOwn(shard,term)?shard[term]:[]));
    }
    let ids=intersectSorted(lists);const result=[],seen=new Set();let scanned=0,batches=0;
    const limit=Math.min(100,Math.max(1,options.limit||60));const budget=options.budget||5000;
    const editionIndex=options.editionKey?data.editions.findIndex(book=>book.key===options.editionKey):-1;
    if(options.editionKey&&editionIndex===-1)return {results:[],candidateCount:0,scanned:0,limited:false};
    if(editionIndex!==-1){const range=data.editions[editionIndex];ids=ids.filter(id=>id>=range.firstPassage&&id<range.lastPassage);}
    for(const id of ids){
      check();if(scanned>=budget||result.length>=limit)break;
      const batchNo=Math.floor(id/data.passageBatch),path=`passages-${batchNo}-${data.revision}.json`;
      const batch=await cached(passages,path,signal,16);check();
      const record=batch[id%data.passageBatch];if(!record)throw new Error('A search passage could not be read.');
      scanned++;if(scanned%128===0){options.onProgress?.({scanned,found:result.length});await new Promise(resolve=>setTimeout(resolve,0));check();}
      if(editionIndex!==-1&&record[0]!==editionIndex)continue;
      if(options.scope==='text'&&record[2]!==0||options.scope==='notes'&&record[2]!==1)continue;
      const text=record[2]?[record[5],passageText(record)].filter(Boolean).join(' — '):passageText(record);
      const ranges=matchingRanges(text,parsed);if(!ranges.length)continue;
      const locator=record[2]?{unitId:record[3][0]?.[0],offset:0}:passageLocator(record,ranges[0][0]);
      const identity=record[2]?`${record[0]}/${record[1]}/${record[4]}`:`${record[0]}/${record[1]}/${locator.unitId}/${locator.offset}`;
      if(seen.has(identity))continue;seen.add(identity);
      const book=data.editions[record[0]],section=book?.sections[record[1]];if(!book||!section)throw new Error('A search locator could not be read.');
      result.push({editionId:book.id,key:book.key,title:book.title,author:book.author,sectionId:section.id,sectionLabel:section.label,unitId:locator.unitId,offset:locator.offset,kind:record[2]?'note':'text',...(record[2]?{noteId:record[4]}:{}),snippet:makeSnippet(text,ranges)});
      if(scanned%64===0){options.onProgress?.({scanned,found:result.length});await new Promise(resolve=>setTimeout(resolve,0));}
    }
    const limited=scanned<ids.length;
    return {results:result,candidateCount:ids.length,scanned,limited,limitedByBudget:limited&&result.length<limit};
  }
  async function searchPage(value,options={}){
    const parsed=parseQuery(value,options.mode),signal=options.signal;
    const check=()=>{if(signal?.aborted)throw new DOMException('Search cancelled','AbortError');};
    const bounded=(value,fallback,maximum)=>{
      if(value===undefined)return fallback;
      if(!Number.isSafeInteger(value)||value<1)throw new Error('Search page limits must be positive whole numbers.');
      return Math.min(value,maximum);
    };
    const limit=bounded(options.limit,40,100),budget=bounded(options.budget,5000,20000);
    const scope=options.scope==='text'||options.scope==='notes'?options.scope:'all';
    const editionKey=options.editionKey||'';
    check();const data=await manifest(signal);check();
    const cursor=options.cursor;
    if(cursor!==undefined&&cursor!==null&&(
      typeof cursor!=='object'||Array.isArray(cursor)||!Number.isSafeInteger(cursor.offset)||cursor.offset<0||cursor.revision!==data.revision
    ))throw new Error('This search continuation is no longer available. Start the search again.');
    const lists=[];
    for(const term of parsed.terms){
      const shard=await cached(terms,`terms-${termShard(term)}-${data.revision}.json`,signal,24);check();
      lists.push(deltaDecode(Object.hasOwn(shard,term)?shard[term]:[]));
    }
    let ids=intersectSorted(lists);
    const editionIndex=editionKey?data.editions.findIndex(book=>book.key===editionKey):-1;
    if(editionKey&&editionIndex===-1)ids=[];
    else if(editionIndex!==-1){const range=data.editions[editionIndex];ids=ids.filter(id=>id>=range.firstPassage&&id<range.lastPassage);}
    const offset=cursor?.offset??0;
    if(offset>ids.length)throw new Error('This search continuation is no longer available. Start the search again.');
    const passageCount=Number.isSafeInteger(data.passageCount)?data.passageCount:Math.max(0,...data.editions.map(book=>book.lastPassage));
    if(!Number.isSafeInteger(passageCount)||passageCount<0||!Number.isSafeInteger(data.passageBatch)||data.passageBatch<1)throw new Error('The library search index could not be read.');
    async function readRecord(id){
      if(!Number.isSafeInteger(id)||id<0||id>=passageCount)throw new Error('A search passage could not be read.');
      const batch=await cached(passages,`passages-${Math.floor(id/data.passageBatch)}-${data.revision}.json`,signal,16);check();
      const record=batch[id%data.passageBatch];if(!record)throw new Error('A search passage could not be read.');
      return record;
    }
    function matchRecord(record){
      if(editionIndex!==-1&&record[0]!==editionIndex)return null;
      if(scope==='text'&&record[2]!==0||scope==='notes'&&record[2]!==1)return null;
      const text=record[2]?[record[5],passageText(record)].filter(Boolean).join(' — '):passageText(record);
      const ranges=matchingRanges(text,parsed);if(!ranges.length)return null;
      const locator=record[2]?{unitId:record[3][0]?.[0],offset:0}:passageLocator(record,ranges[0][0]);
      const identity=record[2]?`${record[0]}/${record[1]}/${record[4]}`:`${record[0]}/${record[1]}/${locator.unitId}/${locator.offset}`;
      return {text,ranges,locator,identity};
    }
    const results=[],seen=new Set();let position=offset,scanned=0;
    while(position<ids.length&&scanned<budget&&results.length<limit){
      check();const id=ids[position],record=await readRecord(id);
      position++;scanned++;
      if(scanned%128===0){options.onProgress?.({scanned,found:results.length,scannedThrough:position,candidateCount:ids.length});await new Promise(resolve=>setTimeout(resolve,0));check();}
      const match=matchRecord(record);if(!match)continue;
      const {text,ranges,locator,identity}=match;
      if(seen.has(identity))continue;
      // The index builder uses 1,400-character chunks with 280-character
      // overlap. A repeated first locator can therefore occur only in the
      // adjacent preceding text chunk. Give that chunk ownership, including
      // when a fresh worker starts directly at a saved continuation cursor.
      if(record[2]===0&&id>0){
        const previous=await readRecord(id-1);
        if(previous[0]===record[0]&&previous[1]===record[1]&&previous[2]===0&&matchRecord(previous)?.identity===identity)continue;
      }
      seen.add(identity);
      const book=data.editions[record[0]],section=book?.sections[record[1]];if(!book||!section)throw new Error('A search locator could not be read.');
      results.push({editionId:book.id,key:book.key,title:book.title,author:book.author,sectionId:section.id,sectionLabel:section.label,unitId:locator.unitId,offset:locator.offset,kind:record[2]?'note':'text',...(record[2]?{noteId:record[4]}:{}),snippet:makeSnippet(text,ranges)});
      if(scanned%64===0){options.onProgress?.({scanned,found:results.length,scannedThrough:position,candidateCount:ids.length});await new Promise(resolve=>setTimeout(resolve,0));check();}
    }
    check();const limited=position<ids.length;
    return {results,candidateCount:ids.length,scanned,offset,scannedThrough:position,revision:data.revision,limited,limitedByBudget:limited&&scanned>=budget&&results.length<limit,nextCursor:limited?{offset:position,revision:data.revision}:null};
  }
  return {search,searchPage,clear(){manifestPromise=null;terms.clear();passages.clear();}};
}
