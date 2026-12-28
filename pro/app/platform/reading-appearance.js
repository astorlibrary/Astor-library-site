/** The site's own light or dark choice, for a reader who has made none here. */
function siteIsDark() {
  try {
    const theme = localStorage.getItem('astor-theme');
    return theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  } catch { return false; }
}

/** Validated appearance preferences; edition text and account storage stay outside this module. */
export function normaliseReadingAppearance(value) {
  const settings = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return {
    theme: ['night', 'dark'].includes(settings.theme) ? 'night' : settings.theme === 'sepia' ? 'sepia' : settings.theme === undefined && siteIsDark() ? 'night' : 'paper',
    font: settings.font === 'sans' ? 'sans' : 'lora',
    measure: ['narrow', 'comfortable', 'wide'].includes(settings.measure) ? settings.measure : 'comfortable',
    lineSpacing: settings.lineSpacing === 'generous' ? 'generous' : 'standard',
    reduceMotion: settings.reduceMotion === true,
  };
}

/** Append owned controls and apply only presentation attributes, never source nodes. */
export function mountReadingAppearance({ root, dialog, onChange = () => {} }) {
  const document = root?.ownerDocument;
  if (!document?.createElement || !root.dataset || !dialog?.append || typeof onChange !== 'function') throw new TypeError('Reading appearance needs a reader and an appearance dialog.');
  const controls = document.createElement('div'); controls.className = 'reading-appearance-controls';
  const fields = new Map(), removers = [];
  const owned = [
    [root, 'readingFont'], [root, 'readingMeasure'], [root, 'lineSpacing'],
    [document.documentElement, 'readingTheme'], [document.documentElement, 'readingReduceMotion'],
  ].map(([element, key]) => ({ element, key, previous: element.dataset[key] }));
  let destroyed = false;
  const listen = (target, handler) => { target.addEventListener('change', handler); removers.push(() => target.removeEventListener('change', handler)); };
  function select(label, name, choices) {
    const group = document.createElement('label'); group.className = 'personal-setting'; group.append(document.createTextNode(label));
    const field = document.createElement('select'); field.name = name; field.setAttribute('aria-label', label);
    for (const [value, title] of choices) { const option = document.createElement('option'); option.value = value; option.textContent = title; field.append(option); }
    group.append(field); controls.append(group); fields.set(name, field);
    listen(field, () => { if (!destroyed) onChange({ [name]: normaliseReadingAppearance({ [name]: field.value })[name] }); });
  }
  select('Page', 'theme', [['paper', 'Paper'], ['sepia', 'Sepia'], ['night', 'Night']]);
  select('Typeface', 'font', [['lora', 'Serif'], ['sans', 'Sans serif']]);
  select('Width', 'measure', [['narrow', 'Narrow'], ['comfortable', 'Standard'], ['wide', 'Wide']]);
  select('Line spacing', 'lineSpacing', [['standard', 'Normal'], ['generous', 'Relaxed']]);
  const motionGroup = document.createElement('label'); motionGroup.className = 'personal-setting reading-motion-setting'; motionGroup.append(document.createTextNode('Reduce motion'));
  const motion = document.createElement('input'); motion.type = 'checkbox'; motion.name = 'reduceMotion'; motion.setAttribute('aria-label', 'Reduce motion'); motionGroup.append(motion); controls.append(motionGroup); fields.set('reduceMotion', motion);
  listen(motion, () => { if (!destroyed) onChange({ reduceMotion: motion.checked }); });
  dialog.append(controls);
  function update(settings) {
    if (destroyed) return false;
    const appearance = normaliseReadingAppearance(settings);
    for (const [name, field] of fields) { if (name === 'reduceMotion') field.checked = appearance[name]; else field.value = appearance[name]; }
    let changed = false;
    for (const [element, key, value] of [
      [root, 'readingFont', appearance.font], [root, 'readingMeasure', appearance.measure], [root, 'lineSpacing', appearance.lineSpacing],
      [document.documentElement, 'readingTheme', appearance.theme], [document.documentElement, 'readingReduceMotion', String(appearance.reduceMotion)],
    ]) if (element.dataset[key] !== value) { element.dataset[key] = value; changed = true; }
    return changed;
  }
  return {
    update,
    destroy() {
      if (destroyed) return;
      destroyed = true; for (const remove of removers) remove(); controls.remove();
      for (const { element, key, previous } of owned) if (previous === undefined) delete element.dataset[key]; else element.dataset[key] = previous;
    },
  };
}
