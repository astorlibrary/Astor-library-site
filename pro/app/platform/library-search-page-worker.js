import { searchIndexURL } from './routes.js';
import { createSearchEngine } from './search-engine.js';

let current;
const engine = createSearchEngine(async (path, signal) => {
  const response = await fetch(searchIndexURL(path), { signal, credentials: 'same-origin' });
  if (!response.ok) {
    const error = new Error([401, 402].includes(response.status)
      ? 'Sign in with active Astor Pro access to search inside the library.'
      : 'The library search could not be reached. Please try again.');
    error.status = response.status; throw error;
  }
  return response.json();
});

self.addEventListener('message', async event => {
  if (event.data.type === 'cancel') { current?.abort(); return; }
  if (event.data.type !== 'search') return;
  current?.abort();
  const controller = new AbortController(), id = event.data.id; current = controller;
  try {
    const result = await engine.searchPage(event.data.query, {
      ...event.data.options, signal: controller.signal,
      onProgress: progress => { if (!controller.signal.aborted) self.postMessage({ id, type: 'progress', ...progress }); },
    });
    if (!controller.signal.aborted) self.postMessage({ id, type: 'results', ...result });
  } catch (error) {
    if (error.status === 404) engine.clear();
    if (error.name !== 'AbortError' && !controller.signal.aborted) self.postMessage({ id, type: 'error', message: error.message, status: error.status });
  }
});
