import { ACCOUNT, JOIN, LIBRARY } from './routes.js';
import { membershipLine } from './access.js';
import { loadLibrary, setUserScope, configureCloudTransport, importData, exportData, getStorageStatus, subscribe, flushCloud } from './storage.js';
import { createSyncCoordinator } from './sync.js';
import { node, link, button, closeOnBackdrop, downloadJSON } from './ui.js';
let mounted=false,user=null,configured=false,busy=false,conflict=null,config={},entitlement=null,lastSessionCheck=0;
let dialog, status, accountBody, connection;
let resolveReady;
let readiness = new Promise(resolve => { resolveReady = resolve; });
let readinessGeneration = 0;
export function whenAccountReady() { return readiness; }
function beginAccountReadiness() {
  const previousResolve = resolveReady;
  const generation = ++readinessGeneration;
  readiness = new Promise(resolve => { resolveReady = resolve; });
  // A caller waiting on an older identity checks the latest readiness again.
  previousResolve?.();
  return () => finishAccountReadiness(generation);
}
function finishAccountReadiness(generation = readinessGeneration) {
  if (generation !== readinessGeneration) return;
  resolveReady?.(); resolveReady = null;
  window.dispatchEvent(new CustomEvent('astor:account-ready', { detail: { user, configured } }));
}
async function request(path, options={}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(path,{credentials:'same-origin',...options,signal:controller.signal,headers:{'Accept':'application/json',...(options.body?{'Content-Type':'application/json'}:{}),...options.headers}});
    const type=response.headers.get('content-type')||'';
    const data=type.includes('application/json')?await response.json():{error:'The account service is unavailable.'};
    if(!response.ok){const error=new Error(typeof data.error==='string'?data.error:data.error?.message||data.message||'The account service is unavailable.');error.status=response.status;error.data=data;throw error;}return data;
  }
  catch(error) { if (controller.signal.aborted) throw new Error('Your account took too long to answer. Everything on this device is safe.'); throw error; }
  finally { clearTimeout(timer); }
}
function message(text){if(status)status.textContent=text;}
const sync=createSyncCoordinator({request,readLocal:loadLibrary,replaceLocal:importData,attachTransport:configureCloudTransport,onStatus(value){
  conflict=value.conflict;
  if(!connection)return;
  if(value.state==='loading')connection.textContent='Opening your notebook…';
  if(value.state==='saving')connection.textContent='Saving to your account…';
  if(value.state==='synced')connection.textContent=getStorageStatus().cloud==='pending'?'Saving to your account…':'Saved to your account';
  if(value.state==='pending'){connection.textContent='Saved on this device, but not yet to your account';message(value.error?.status===413?'Your notebook is too large to save to your account. It is still on this device, and you can download it.':'Everything is saved on this device. We will try your account again.');}
  if(value.state==='conflict'){connection.textContent='Your account has a different copy';message('The notes on this device and the notes on your account are different. Download this device’s copy, then choose which to keep.');renderAccount();}
}});
async function connectState(){if(user)await sync.connect(user.id);}
/** Whether this reader may open whole books. The server decides; this only words the buttons. */
export const isMember=()=>Boolean(entitlement?.active);
function accountChanged(signedIn=false){
  const trigger=document.querySelector('#account-trigger');if(trigger)trigger.textContent=user?'Account':'Sign in';
  window.dispatchEvent(new CustomEvent('astor:account-change',{detail:{user,configured,entitlement,signedIn}}));
}
async function refreshSession(){
  if(!configured||busy||Date.now()-lastSessionCheck<15000)return;lastSessionCheck=Date.now();
  try{const session=await request('/api/pro/session');if(session.user?.id!==user?.id){const finish=beginAccountReadiness();try{sync.disconnect();user=session.user||null;entitlement=session.entitlement||null;setUserScope(user?.id||'guest');accountChanged();renderAccount();if(user)await connectState();}finally{finish();}}else if(user&&getStorageStatus().cloud==='pending'&&!conflict)await connectState();}
  catch{if(user)message('Your account could not be reached. Everything on this device is safe.');}
}
export function mountAccount(){
  if(mounted)return;mounted=true;
  const initialGeneration=readinessGeneration;
  dialog=node('dialog','account-dialog form-dialog');dialog.id='account-dialog';dialog.setAttribute('aria-labelledby','account-title');
  const header=node('div','dialog-heading');const heading=node('h2','','Your account');heading.id='account-title';header.append(heading,button('×',()=>dialog.close(),'dialog-close'));header.lastChild.setAttribute('aria-label','Close account');
  connection=node('p','connection-state','Saved on this device only');status=node('p','account-status');status.setAttribute('role','status');accountBody=node('div','account-body');dialog.append(header,connection,accountBody,status);document.body.append(dialog);closeOnBackdrop(dialog);
  renderAccount();
  request('/api/auth/config').then(async c=>{
    config=c;configured=Boolean(c.configured);
    const session=c.configured?await request('/api/pro/session'):{user:null};
    user=session.user||null;entitlement=session.entitlement||null;
    if(user)setUserScope(user.id);
    accountChanged();
    if(user){try{await connectState();}catch{connection.textContent='Saved on this device, but not yet to your account';message('Everything is saved on this device. We will try your account again.');}}
    renderAccount();
  }).catch(()=>{accountChanged();renderAccount();message('Your account could not be reached. Everything on this device is safe.');}).finally(()=>finishAccountReadiness(initialGeneration));
  subscribe((_snapshot,state)=>{if(user&&!conflict){if(state.cloud==='pending')connection.textContent='Saving to your account…';if(state.cloud==='synced')connection.textContent='Saved to your account';if(state.reason==='sync-error')connection.textContent='Saved on this device, but not yet to your account';}});
  window.addEventListener('online',()=>{lastSessionCheck=0;refreshSession();});window.addEventListener('focus',refreshSession);
}
function renderAccount(){
  if(!accountBody)return;accountBody.replaceChildren();
  if(user){
    accountBody.append(node('p','signed-in-email',user.email||'Signed in'));
    if(conflict){
      accountBody.append(node('h3','','Two copies of your notes'),node('p','','They are not combined for you. Download this device’s copy first if you are not sure.'));
      accountBody.append(button('Download this copy',()=>downloadJSON(exportData(),'astor-pro-device-copy.json'),'outline-button'));
      const actions=node('div','dialog-actions');
      actions.append(button('Use account copy',()=>{try{sync.useCloud();message('Your account’s copy is now on this device.');renderAccount();}catch(error){message(error.message);}},'outline-button'),button('Keep this device’s copy',async()=>{try{await sync.useDevice();message('This device’s copy is now on your account.');renderAccount();}catch{}},'solid-button'));accountBody.append(actions);
    }else{
      accountBody.append(node('p','membership-line',membershipLine(entitlement)));
      const links=node('p','account-links');
      links.append(link(entitlement?.active?'Manage membership':'See membership',entitlement?.active?`${ACCOUNT}#membership`:JOIN),link('Download or import your notes',`${LIBRARY}?view=account`));accountBody.append(links);
      if(getStorageStatus().cloud==='pending')accountBody.append(button('Save to your account now',async()=>{try{await connectState();message('Saved.');}catch{message('Your account could not be reached. Everything is still saved on this device.');}},'outline-button'));
    }
    const signout=button('Sign out',async()=>{if(busy)return;busy=true;try{await flushCloud().catch(()=>{});await request('/api/auth/sign-out',{method:'POST',body:'{}'});const finish=beginAccountReadiness();try{sync.disconnect();user=null;entitlement=null;conflict=null;setUserScope('guest');accountChanged();connection.textContent='Saved on this device';message('Signed out.');renderAccount();}finally{finish();}}catch{message('You could not be signed out. Try again.');}finally{busy=false;}},'text-button');accountBody.append(signout);return;
  }
  if(!configured){accountBody.append(node('p','','Accounts are not open here yet. Your books, places and notes are saved in this browser.'),link('Download your notes',`${LIBRARY}?view=account`,'text-link'));return;}
  const form=node('form','signin-form');
  const emailLabel=node('label','','Email address');const email=node('input');email.type='email';email.name='email';email.required=true;email.autocomplete='username';emailLabel.append(email);
  const passwordLabel=node('label','','Password');const password=node('input');password.type='password';password.name='password';password.required=true;password.autocomplete='current-password';passwordLabel.append(password);
  form.append(emailLabel,passwordLabel);
  let token='';if(config.turnstileRequired){const target=node('div','turnstile-slot');form.append(target);loadTurnstile().then(()=>{if(target.isConnected)window.turnstile.render(target,{sitekey:config.turnstileSiteKey,action:'signin',callback:value=>{token=value;},'expired-callback':()=>{token='';}});}).catch(()=>message('The security check could not load. Try again.'));}
  const submit=node('button','solid-button','Sign in');submit.type='submit';form.append(submit);
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy)return;busy=true;submit.disabled=true;message('Signing in…');
    try{await request('/api/auth/sign-in',{method:'POST',body:JSON.stringify({email:email.value,password:password.value,turnstileToken:token})});password.value='';const session=await request('/api/pro/session');if(!session.user)throw new Error('Your session could not be opened.');const finish=beginAccountReadiness();try{user=session.user;entitlement=session.entitlement||null;setUserScope(user.id);accountChanged(true);renderAccount();await connectState();message(sync.getStatus().state==='conflict'?'Signed in. Choose which copy of your notes to keep.':'Signed in.');if(sync.getStatus().state!=='conflict')setTimeout(()=>dialog.close(),700);}finally{finish();}}
    catch(error){message(error.message);if(config.turnstileRequired&&window.turnstile)window.turnstile.reset();token='';}
    finally{busy=false;submit.disabled=false;}
  });const back=encodeURIComponent(location.pathname+location.search+location.hash),links=node('p','account-links');
  links.append(link('Create an account',`${ACCOUNT}?mode=register&next=${back}`),link('Forgotten your password?',`${ACCOUNT}recover/`));
  accountBody.append(form,links,node('p','small-print','Notes you make before signing in stay in this browser. Your account keeps a separate notebook that follows you from one device to another.'));
}
let turnstilePromise;
function loadTurnstile(){if(window.turnstile)return Promise.resolve();return turnstilePromise||=new Promise((resolve,reject)=>{const script=node('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.onload=resolve;script.onerror=reject;document.head.append(script);});}
