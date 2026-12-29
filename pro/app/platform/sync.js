const copy=value=>JSON.parse(JSON.stringify(value));
function stable(value){if(Array.isArray(value))return value.map(stable);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])]));return value;}
const doc=value=>copy({schemaVersion:1,saved:value?.saved||[],progress:value?.progress||{},marks:value?.marks||[],settings:value?.settings||{}});
export const sameReadingState=(a,b)=>JSON.stringify(stable(doc(a)))===JSON.stringify(stable(doc(b)));
const populated=value=>value.saved.length||value.marks.length||Object.keys(value.progress).length||Object.keys(value.settings).length;

/** A revision-aware coordinator. It never chooses between conflicting copies for the reader. */
export function createSyncCoordinator({request,readLocal,replaceLocal,attachTransport,onStatus=()=>{}}){
  let generation=0,owner=null,revision=0,baseline=null,conflict=null,state='local';
  function report(next,details={}){state=next;onStatus({state:next,conflict,...details});}
  function transport(token){attachTransport(async(snapshot,context)=>{
    if(token!==generation||context.scope!==owner)throw new Error('This account session changed. Your local copy is safe.');
    return upload(snapshot,token);
  });}
  async function upload(snapshot,token=generation){
    if(token!==generation||!owner||conflict)throw new Error('Review the account copies before synchronising.');
    report('saving');
    try{
      const result=await request('/api/pro/state',{method:'PUT',headers:{'If-Match':`"${revision}"`},body:JSON.stringify({revision,state:doc(snapshot)})});
      if(token!==generation)return;
      revision=result.revision;baseline=doc(snapshot);report('synced');return result;
    }catch(error){
      if(token!==generation)throw error;
      if(error.status===409){conflict={...error.data,localSnapshot:copy(readLocal())};report('conflict');}
      else report('pending',{error});throw error;
    }
  }
  async function connect(userId){
    const sameOwner=owner===userId;const previousBaseline=sameOwner?baseline:null;
    owner=userId;const token=++generation;attachTransport(null);conflict=null;report('loading');
    let remote;
    try{remote=await request('/api/pro/state');}catch(error){if(token===generation)report('pending',{error});throw error;}
    if(token!==generation)return;
    const local=readLocal();revision=remote.revision;
    const cloud=remote.state&&doc(remote.state);
    if(cloud&&!sameReadingState(local,cloud)){
      if(previousBaseline&&sameReadingState(local,previousBaseline)){
        replaceLocal(cloud,{source:'cloud',expected:local});baseline=cloud;
      }else if(!populated(local)){
        replaceLocal(cloud,{source:'cloud',expected:local});baseline=cloud;
      }else if(previousBaseline&&sameReadingState(cloud,previousBaseline)){
        baseline=cloud;transport(token);return upload(local,token);
      }else{
        conflict={...remote,localSnapshot:copy(local)};report('conflict');return;
      }
    }else baseline=cloud;
    transport(token);
    if(!cloud&&populated(local))return upload(local,token);
    report('synced');
  }
  function useCloud(){
    if(!conflict)throw new Error('There are no account copies to review.');
    const local=readLocal();if(!sameReadingState(local,conflict.localSnapshot)){conflict.localSnapshot=copy(local);report('conflict');throw new Error('This device changed while you were reviewing. Export the latest device copy, then choose again.');}
    const cloud=doc(conflict.state);replaceLocal(cloud,{source:'cloud',expected:local});revision=conflict.revision;baseline=cloud;conflict=null;transport(generation);report('synced');
  }
  async function useDevice(){if(!conflict)throw new Error('There are no account copies to review.');revision=conflict.revision;conflict=null;transport(generation);return upload(readLocal());}
  function disconnect(){generation++;owner=null;revision=0;baseline=null;conflict=null;attachTransport(null);report('local');}
  return{connect,useCloud,useDevice,disconnect,getStatus:()=>({state,owner,revision,conflict:conflict&&copy(conflict)})};
}
