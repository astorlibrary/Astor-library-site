const params = new URLSearchParams(location.search);
const platformView = ['library','shelf','browse','notebook','reading','account'].includes(params.get('view'));
if(params.has('edition') && !platformView) {
  location.replace(`/pro/read/${location.search}${location.hash}`);
}else await import('./library.js');
