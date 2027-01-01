import { el, annotatedText, renderBlocks, renderNote } from './render.js';
import { readPreferences, savePreferences, sizes } from './preferences.js';
import { observeSharedLines } from './shared-lines.js';
import { relatedNotes, numberedLines } from './model.js';
import { noteNumbers, orderNotes } from './notes.js';
import { createNotesColumn } from './notes-column.js';
import { headingCase, sectionHeading } from '../platform/section-label.js';

export class Reader {
  constructor(root, edition) {
    this.root = root;
    this.edition = edition;
    for (const section of edition.sections) section.notes = orderNotes(section);
    this.preferences = readPreferences();
    this.sectionIndex = Math.max(0, edition.sections.findIndex(section => `#${section.id}` === location.hash));
    this.noteIndex = 0;
    this.mobile = matchMedia('(max-width: 1100px)');
  }

  get section() { return this.edition.sections[this.sectionIndex]; }

  mount() {
    this.root.innerHTML = `
      <div class="reader-toolbar" role="group" aria-label="Reader controls">
        <div class="toolbar-inner">
          <button type="button" class="contents-button" data-action="contents" aria-haspopup="dialog">Contents</button>
          <span class="current-section"><b></b> <span></span></span>
          <div class="reading-controls">
            <button type="button" class="notes-toggle" data-action="toggle-notes" role="switch" aria-label="Annotations" aria-checked="true"><span class="control-label">Notes</span><span class="switch-track" aria-hidden="true"><span></span></span></button>
            <div class="type-controls" role="group" aria-label="Text size">
              <button type="button" data-action="smaller" aria-label="Decrease text size">A<span aria-hidden="true">−</span></button>
              <output class="text-size" aria-label="Current text size">100%</output>
              <button type="button" data-action="larger" aria-label="Increase text size">A<span aria-hidden="true">+</span></button>
            </div>
          </div>
        </div>
      </div>
      <section class="reader-band" aria-labelledby="section-heading">
        <div class="reader-band-inner">
          <div class="reader-band-text">
            <p class="edition-name" hidden></p>
            <div class="work-heading"><h1></h1><p class="author"></p></div>
            <div class="scene-heading"><p class="part-label"></p><h2 tabindex="-1" id="section-heading"><span class="section-lead"></span><span class="words"></span></h2><p class="location"></p></div>
          </div>
        </div>
      </section>
      <div class="reader-layout">
        <aside class="edition-nav" aria-label="Edition contents"></aside>
        <main class="reading-page" id="reading-page">
          <article class="section-content" aria-labelledby="section-heading">
            <details class="scene-introduction" open><summary>Scene introduction</summary><p></p></details>
            <p class="line-wrap-guide" hidden></p>
            <div id="reading-text" class="reading-text" tabindex="-1"></div>
          </article>
          <footer class="reading-footer"><nav class="section-navigation" aria-label="Previous and next"></nav><p class="source-reference"></p></footer>
        </main>
        <aside class="annotations-panel" aria-label="Notes"><h2>Notes</h2><div class="notes-list"></div></aside>
      </div>
      <button type="button" class="mobile-notes-button" data-action="open-notes">Notes</button>
      <dialog class="notes-dialog" aria-labelledby="mobile-notes-title"><div class="dialog-heading"><h2 id="mobile-notes-title">Notes</h2><button type="button" data-action="close-notes" aria-label="Close notes">×</button></div><div class="mobile-note-detail" aria-live="polite"></div><div class="related-notes"></div><nav class="note-navigation" aria-label="Previous and next note"><button type="button" data-action="previous-note">Previous</button><span class="note-position"></span><button type="button" data-action="next-note">Next</button></nav></dialog>
      <dialog class="contents-dialog" aria-labelledby="contents-title"><div class="dialog-heading"><h2 id="contents-title">Contents</h2><button type="button" data-action="close-contents" aria-label="Close contents">×</button></div><div class="dialog-contents"></div></dialog>
      <p class="sr-only reader-status" role="status"></p>`;

    this.root.querySelector('h1').textContent = this.edition.title;
    this.root.querySelector('.author').textContent = this.edition.author + (this.edition.translator ? ` · Translated by ${this.edition.translator}` : '');
    this.notesDialog = this.root.querySelector('.notes-dialog');
    this.contentsDialog = this.root.querySelector('.contents-dialog');
    this.root.querySelector('.scene-introduction').open = !matchMedia('(max-width: 760px)').matches;
    this.sharedLines = observeSharedLines(this.root.querySelector('#reading-text'));
    this.notesColumn = createNotesColumn({ panel: this.root.querySelector('.annotations-panel'), list: this.root.querySelector('.notes-list'), text: this.root.querySelector('#reading-text') });
    this.renderSection();
    this.root.addEventListener('click', event => this.handleClick(event));
    // Pointing at a phrase or at its note lights the other, as on the site's close readings.
    for (const type of ['pointerover', 'pointerout']) this.root.addEventListener(type, event => {
      const target = event.pointerType === 'mouse' && this.preferences.notes && event.target.closest('.annotation-anchor, .note-entry');
      if (target) this.light(type === 'pointerover' ? (target.dataset.notes || target.dataset.entry).split(' ') : []);
    });
    window.addEventListener('hashchange', () => {
      const index = location.hash ? this.edition.sections.findIndex(section => `#${section.id}` === location.hash) : 0;
      if (index !== -1 && index !== this.sectionIndex) this.navigate(index, false);
    });
    // Closing native dialogs with Escape restores focus to the invoking control.
    for (const dialog of [this.notesDialog, this.contentsDialog]) {
      dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
    }
    this.mobile.addEventListener('change', event => { if (!event.matches && this.notesDialog.open) this.notesDialog.close(); });
  }

  light(ids) {
    for (const link of this.root.querySelectorAll('.annotation-anchor')) link.classList.toggle('is-lit', link.dataset.notes.split(' ').some(id => ids.includes(id)));
    for (const entry of this.root.querySelectorAll('.note-entry')) entry.classList.toggle('is-lit', ids.includes(entry.dataset.entry));
  }

  renderSection() {
    const section = this.section;
    document.title = `${this.edition.title} · ${section.label} · Astor Pro`;
    this.root.dataset.kind = this.edition.kind;
    const { lead, above } = sectionHeading(section), { numbers, lines, marked } = noteNumbers(section);
    this.numbers = numbers;
    const marks = marked ? numbers : undefined;
    this.root.querySelector('.current-section b').textContent = this.edition.title;
    this.root.querySelector('.current-section span').textContent = section.label;
    this.root.querySelector('.part-label').textContent = above;
    this.root.querySelector('.part-label').hidden = !above;
    this.root.querySelector('.section-lead').textContent = lead ? `${lead}, ` : '';
    this.root.querySelector('#section-heading').classList.toggle('is-long', lead.length + section.title.length > 34);
    this.root.querySelector('#section-heading .words').replaceChildren(section.titleUnit ? annotatedText(section.titleUnit, section, marks) : document.createTextNode(section.title));
    // A title with notes of its own keeps the edition's text; only its capitals change,
    // and a dot between two parts stays on the line of the first.
    const heading = this.root.querySelector('#section-heading .words'), cased = headingCase(section.title).replaceAll(' · ', '\u00a0· ');
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let at = 0; walker.nextNode(); at += walker.currentNode.data.length) walker.currentNode.data = cased.slice(at, at + walker.currentNode.data.length);
    this.root.querySelector('.location').textContent = section.location || '';
    this.root.querySelector('.location').hidden = !section.location;
    this.root.querySelector('.scene-introduction').hidden = !section.summary;
    this.root.querySelector('.scene-introduction p').textContent = section.summary || '';
    this.root.querySelector('.scene-introduction summary').textContent = this.edition.kind === 'drama' ? 'Scene introduction' : 'Introduction';
    this.root.querySelector('.line-wrap-guide').hidden = !section.numberingNote;
    this.root.querySelector('.line-wrap-guide').textContent = section.numberingNote || '';
    const text = this.root.querySelector('#reading-text');
    text.classList.toggle('has-line-numbers', lines);
    text.replaceChildren(renderBlocks(section, this.edition.source.lineNumberInterval, marks));
    const pages = String(section.sourcePages || this.edition.source.printedPages || '').split(/[–-]/);
    this.root.querySelector('.source-reference').textContent = [
      this.edition.edition + (pages[0] ? pages[1] && pages[1] !== pages[0] ? `, pages ${pages[0]}–${pages[1]}` : `, page ${pages[0]}` : '') + '.',
      section.notes.some(note => note.origin === 'editorial') && 'With further notes written for Astor Pro.',
    ].filter(Boolean).join(' ');
    for (const button of this.root.querySelectorAll('[data-section]')) {
      if (Number(button.dataset.section) === this.sectionIndex) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    this.root.querySelector('.notes-list').replaceChildren(...section.notes.map(note => {
      const entry = el('article', 'note-entry');
      entry.dataset.entry = note.id;
      entry.append(renderNote(note, { number: numbers.get(note.id), action: true }));
      return entry;
    }));
    this.root.querySelector('.annotations-panel').classList.toggle('is-empty', !section.notes.length);
    const navigation = this.root.querySelector('.section-navigation');
    navigation.replaceChildren();
    for (const [offset, name] of [[-1, 'previous'], [1, 'next']]) {
      const other = this.edition.sections[this.sectionIndex + offset];
      if (!other) continue;
      const button = el('button', `section-nav-button is-${name}`, other.label);
      button.type = 'button'; button.dataset.section = this.sectionIndex + offset;
      button.setAttribute('aria-label', `${name === 'next' ? 'Next' : 'Previous'}: ${other.label}`);
      navigation.append(button);
    }
    if (this.sectionIndex === this.edition.sections.length - 1) {
      const top = el('button', 'section-nav-button is-top', 'Back to the beginning');
      top.type = 'button';
      if (this.edition.sections.length > 1) top.dataset.section = 0; else top.dataset.action = 'top';
      navigation.append(top);
    }
    this.notesColumn.refresh();
    this.updateNote({ chosen: false });
    this.applyPreferences();
  }

  /** Show the note at noteIndex. Nothing is lit until the reader has chosen one. */
  updateNote({ chosen = true } = {}) {
    const notes = this.section.notes;
    const note = notes[this.noteIndex];
    this.noteChosen = chosen && Boolean(note);
    const number = note && this.numbers.get(note.id);
    const detail = this.root.querySelector('.mobile-note-detail');
    detail.replaceChildren(note ? renderNote(note, { number: number && this.root.querySelector('.has-line-numbers') ? `Line ${number}` : number }) : el('p', '', 'There are no notes here.'));
    this.root.querySelector('.note-position').textContent = note ? `${this.noteIndex + 1} of ${notes.length}` : '';
    const related = relatedNotes(this.section, note), others = this.root.querySelector('.related-notes');
    others.replaceChildren(); others.hidden = !related.length;
    if (related.length) {
      others.append(el('p', '', 'Also on this passage'));
      for (const item of related) {
        const button = el('button', '', item.lemma);
        button.type = 'button'; button.dataset.note = item.id; others.append(button);
      }
    }
    const lit = this.noteChosen ? [note.id] : [];
    for (const link of this.root.querySelectorAll('.annotation-anchor')) link.classList.toggle('is-selected', link.dataset.notes.split(' ').some(id => lit.includes(id)));
    for (const entry of this.root.querySelectorAll('.note-entry')) {
      const selected = lit.includes(entry.dataset.entry);
      entry.classList.toggle('is-selected', selected);
      entry.classList.toggle('is-related', this.noteChosen && related.some(item => item.id === entry.dataset.entry));
      entry.querySelector('.note-lemma button').setAttribute('aria-pressed', String(selected));
    }
    for (const button of this.root.querySelectorAll('[data-action="previous-note"]')) button.disabled = this.noteIndex <= 0;
    for (const button of this.root.querySelectorAll('[data-action="next-note"]')) button.disabled = this.noteIndex >= notes.length - 1;
    this.notesDialog.scrollTop = 0;
    if (this.noteChosen) this.notesColumn.show(note.id);
  }

  /** Move the keyboard to the note that was asked for. */
  focusNote() {
    const target = this.notesDialog.open ? this.notesDialog.querySelector('.note-lemma') : this.root.querySelector('.note-entry.is-selected .note-lemma button');
    target?.focus({ preventScroll: true });
  }

  /** The first note whose phrase is still to be read on this screen. */
  nearestNote() {
    for (const link of this.root.querySelectorAll('#reading-text .annotation-anchor')) if (link.getBoundingClientRect().bottom > 64) return this.section.notes.findIndex(note => note.id === link.dataset.note);
    return this.section.notes.length - 1;
  }

  applyPreferences() {
    const { notes, size } = this.preferences;
    this.root.dataset.annotations = notes ? 'on' : 'off';
    this.root.style.setProperty('--reader-scale', size);
    this.root.querySelector('[data-action="toggle-notes"]').setAttribute('aria-checked', String(notes));
    this.root.querySelector('.text-size').textContent = `${Math.round(size * 100)}%`;
    this.root.querySelector('[data-action="smaller"]').disabled = size === sizes[0];
    this.root.querySelector('[data-action="larger"]').disabled = size === sizes.at(-1);
    for (const link of this.root.querySelectorAll('.annotation-anchor')) {
      if (notes) { link.href = `#${link.dataset.note}`; link.setAttribute('aria-label', link.dataset.annotationLabel); link.removeAttribute('tabindex'); }
      else { link.removeAttribute('href'); link.removeAttribute('aria-label'); link.setAttribute('tabindex', '-1'); }
    }
    this.root.querySelector('.annotations-panel').hidden = !notes;
    this.root.querySelector('.mobile-notes-button').hidden = !notes || !this.section.notes.length;
    if (!notes && this.notesDialog.open) this.notesDialog.close();
    savePreferences(this.preferences);
    this.sharedLines.refresh();
    this.notesColumn.follow();
  }

  navigate(index, writeHistory = true) {
    if (!this.edition.sections[index]) return;
    this.sectionIndex = index; this.noteIndex = 0;
    this.contentsDialog.close();
    if (writeHistory) history.pushState(null, '', `#${this.section.id}`);
    this.renderSection();
    this.goToStart();
  }

  goToStart() {
    const target = this.root.querySelector('#section-heading');
    target.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  /** Bring a note's phrase into view, if it is off the screen. */
  showPassage(note) {
    const link = [...this.root.querySelectorAll('.annotation-anchor')].find(item => item.dataset.notes.split(' ').includes(note.id));
    const rect = link?.getBoundingClientRect();
    if (rect && (rect.top < 72 || rect.bottom > innerHeight - 24)) link.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  handleClick(event) {
    const target = event.target.closest('button, [data-note]');
    if (!target || !this.root.contains(target)) return;
    if (target.dataset.section !== undefined) { this.navigate(Number(target.dataset.section)); return; }
    if (target.dataset.note) {
      event.preventDefault();
      if (!this.preferences.notes) return;
      this.noteIndex = this.section.notes.findIndex(note => note.id === target.dataset.note);
      this.updateNote();
      const note = this.section.notes[this.noteIndex];
      if (this.mobile.matches) { if (!this.notesDialog.open) this.notesDialog.showModal(); }
      else this.root.querySelector('.reader-status').textContent = `${note.lemma}. ${note.body}`;
      if (target.closest('.related-notes')) this.focusNote();
      if (target.closest('.note-entry')) this.showPassage(note);
      return;
    }
    const action = target.dataset.action;
    if (action === 'contents') this.contentsDialog.showModal();
    if (action === 'close-contents') this.contentsDialog.close();
    if (action === 'open-notes') { this.noteIndex = Math.max(0, this.nearestNote()); this.updateNote(); this.notesDialog.showModal(); }
    if (action === 'close-notes') this.notesDialog.close();
    if (action === 'top') this.goToStart();
    if (action === 'toggle-notes') {
      this.preferences.notes = !this.preferences.notes;
      this.applyPreferences();
      this.root.querySelector('.reader-status').textContent = `Annotations ${this.preferences.notes ? 'on' : 'off'}.`;
    }
    if (action === 'larger' || action === 'smaller') {
      const index = sizes.indexOf(this.preferences.size) + (action === 'larger' ? 1 : -1);
      this.preferences.size = sizes[Math.max(0, Math.min(sizes.length - 1, index))];
      this.applyPreferences();
      this.root.querySelector('.reader-status').textContent = `Text size ${Math.round(this.preferences.size * 100)} percent.`;
    }
    if (action === 'previous-note' || action === 'next-note') {
      this.noteIndex = Math.max(0, Math.min(this.section.notes.length - 1, this.noteIndex + (action === 'next-note' ? 1 : -1)));
      this.updateNote();
    }
  }
}
