// Where everything in Astor Pro lives. The books, the search index and the
// illustrations come from /api/pro/, which checks the reader's membership; the
// free samples are ordinary public files.
export const LIBRARY = '/pro/library/';
export const BOOK = '/pro/book/';
export const READ = '/pro/read/';
export const SEARCH = '/pro/search/';
export const ABOUT = '/pro/';
export const JOIN = '/pro/#join';
export const ACCOUNT = '/account/';
export const PRIVACY = '/privacy/';

export const catalogueURL = new URL('./catalogue.json', import.meta.url);
// Written by the site's build (scripts/pro-plates.js).
export const platesURL = new URL('./plates.json', import.meta.url);
export const editionURL = key => `/api/pro/editions/${key}`;
export const sampleURL = key => `/pro/samples/${key}.json`;
export const searchIndexURL = file => `/api/pro/search/${file}`;
export const imageURL = source => `/api/pro/images/${source.replace(/^assets\//, '')}`;
export const coverURL = path => new URL(`../${path}`, import.meta.url).href;
