import { createEditionSearch } from './edition-search.js';

let engine;
self.addEventListener('message', event => {
  const message=event.data;
  try {
    if(message.type==='init') { engine=createEditionSearch(message.edition); return; }
    if(message.type!=='search')return;
    if(!engine)throw new Error('This edition’s search could not be prepared. Please try again.');
    const result=engine.search(message.query,message.options);
    self.postMessage({type:'results',id:message.id,...result});
  } catch(error) {
    self.postMessage({type:'error',id:message.id,message:error.message||'This edition could not be searched.'});
  }
});
