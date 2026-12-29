const key = 'astor-reader-preferences-v1';
export const sizes = [0.9, 1, 1.15, 1.3, 1.5];
export function readPreferences() {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return { notes: typeof value?.notes === 'boolean' ? value.notes : true, size: sizes.includes(value?.size) ? value.size : 1 };
  } catch { return { notes: true, size: 1 }; }
}
export function savePreferences(value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing still supports in-memory settings. */ }
}
