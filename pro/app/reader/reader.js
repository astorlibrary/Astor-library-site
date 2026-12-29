import { el, annotatedText, renderBlocks, renderNote } from './render.js';
import { readPreferences, savePreferences, sizes } from './preferences.js';
import { observeSharedLines } from './shared-lines.js';
import { relatedNotes, numberedLines } from './model.js';

export class Reader {
  constructor(root, edition) {
    this.root = root;
    this.edition = edition;
    this.preferences = readPreferences();
    this.sectionIndex = Math.max(0, edition.sections.findIndex(section => `#${section.id}` === location.hash));
    this.noteIndex = 0;
    this.mobile = matchMedia('(max-width: 1100px)');
  }

  get section() { return this.edition.sections[this.sectionIndex]; }

  mount() {
    this.root.innerHTML = `
      <div class="reader-toolbar" aria-label="Reader controls">
        <div class="toolbar-inner">
          <button type="button" class="contents-button" data-action="contents" aria-haspopup="dialog"><span class="contents-icon" aria-hidden="true">☰</span> Contents</button>
          <span class="current-section"></span>
          <div class="reading-controls">
            <button type="button" class="notes-toggle" data-action="toggle-notes" role="switch" aria-label="Annotations" aria-checked="true"><span class="control-label">Annotations</span><span class="switch-track" aria-hidden="true"><span></span></span></button>
            <div class="type-controls" role="group" aria-label="Text size">
              <button type="button" data-action="smaller" aria-label="Decrease text size">A<span aria-hidden="true">−</span></button>
              <output class="text-size" aria-label="Current text size">100%</output>
              <button type="button" data-action="larger" aria-label="Increase text size">A<span aria-hidden="true">+</span></button>
            </div>
          </div>
        </div>
      </div>
      <div class="reader-layout">
        <aside class="edition-nav" aria-label="Edition contents"></aside>
        <main class="reading-page" id="reading-page">
          <header class="work-heading"><p class="eyebrow edition-name"></p><h1></h1><p class="author"></p></header>
          <article class="section-content">
            <header class="scene-heading"><p class="part-label"></p><div class="scene-rule" aria-hidden="true"><span>◆</span></div><h2 tabindex="-1" id="section-heading"></h2><p class="location"></p></header>
            <details class="scene-introduction" open><summary>Scene introduction</summary><p></p></details>
            <p class="line-wrap-guide">Indented rows continue the same verse line.</p>
            <div id="reading-text" class="reading-text" tabindex="-1"></div>
          </article>
          <footer class="reading-footer"><span class="end-ornament" aria-hidden="true">◆</span><p class="end-label"></p><div class="section-navigation"></div><p class="source-reference"></p></footer>
        </main>
        <aside class="annotations-panel" aria-label="Edition annotations">
          <div class="panel-heading"><h2>Edition notes</h2><span class="note-count"></span></div>
          <p class="notes-hint">Select an underlined passage to read its note.</p>
          <section class="selected-note" aria-label="Selected annotation"><div class="note-detail" aria-live="polite"></div><nav class="note-navigation" aria-label="Annotation navigation"><button type="button" data-action="previous-note">← Previous</button><button type="button" data-action="next-note">Next →</button></nav></section>
          <div class="notes-index"><h3>IN THIS SCENE</h3><div class="notes-list"></div></div>
          <p class="notes-source">Annotations from the<br><em>Astor Library Edition</em></p>
        </aside>
      </div>
      <button type="button" class="mobile-notes-button" data-action="open-notes"><span>Edition notes</span><span class="mobile-note-count"></span><span aria-hidden="true">↗</span></button>
      <dialog class="notes-dialog" aria-labelledby="mobile-notes-title"><div class="dialog-heading"><h2 id="mobile-notes-title">Edition notes</h2><button type="button" data-action="close-notes" aria-label="Close annotation">×</button></div><div class="mobile-note-detail" aria-live="polite"></div><nav class="note-navigation" aria-label="Mobile annotation navigation"><button type="button" data-action="previous-note">← Previous</button><button type="button" data-action="next-note">Next →</button></nav></dialog>
      <dialog class="contents-dialog" aria-labelledby="contents-title"><div class="dialog-heading"><h2 id="contents-title">Contents</h2><button type="button" data-action="close-contents" aria-label="Close contents">×</button></div><div class="dialog-contents"></div></dialog>
      <p class="sr-only reader-status" role="status"></p>`;

    this.root.querySelector('h1').textContent = this.edition.title;
    this.root.querySelector('.author').textContent = this.edition.author + (this.edition.translator ? ` · Translated by ${this.edition.translator}` : '');
    this.root.querySelector('.edition-name').textContent = this.edition.edition;
    this.root.querySelector('.notes-source em').textContent = this.edition.edition;
    if (this.edition.sections.some(section => section.notes.some(note => note.origin === 'editorial'))) {
      this.root.querySelector('.notes-source').textContent = 'Original edition notes and additional Astor Pro notes.';
    }
    for (const target of this.root.querySelectorAll('.note-detail, .mobile-note-detail')) target.after(el('div', 'related-notes'));
    this.notesDialog = this.root.querySelector('.notes-dialog');
    this.contentsDialog = this.root.querySelector('.contents-dialog');
    this.root.querySelector('.scene-introduction').open = !matchMedia('(max-width: 760px)').matches;
    this.sharedLines = observeSharedLines(this.root.querySelector('#reading-text'));
    this.renderContents();
    this.renderSection();
    this.root.addEventListener('click', event => this.handleClick(event));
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

  renderContents() {
    for (const target of this.root.querySelectorAll('.edition-nav, .dialog-contents')) {
      target.replaceChildren();
      target.append(el('p', 'eyebrow', 'IN THIS EDITION'), el('h2', 'nav-work-title', this.edition.title), el('p', 'nav-author', this.edition.author));
      const nav = el('nav', 'section-list');
      nav.setAttribute('aria-label', 'Reading sections');
      let group, part;
      for (const [index, section] of this.edition.sections.entries()) {
        if (this.edition.sections.length > 1 && section.part !== part) {
          part = section.part;
          group = undefined;
          if (part) {
            group = el('details', 'contents-part');
            group.dataset.part = part;
            group.append(el('summary', '', part));
            nav.append(group);
          }
        }
        const button = el('button', 'section-link');
        button.type = 'button'; button.dataset.section = index;
        button.setAttribute('aria-label', section.label);
        if (!group) button.append(el('span', 'section-part', section.part || section.label));
        button.append(el('span', 'section-title', section.title));
        if (section.location) button.append(el('span', 'section-location', section.location));
        (group || nav).append(button);
      }
      target.append(nav);
      if (this.edition.scope) target.append(el('p', 'scope-note', `Reader preview\n${this.edition.scope} only`));
    }
  }

  renderSection() {
    const section = this.section;
    document.title = `${this.edition.title} · ${section.label} · Astor Pro`;
    this.root.dataset.kind = this.edition.kind;
    this.root.querySelector('.current-section').textContent = `${this.edition.title} / ${section.label}`;
    this.root.querySelector('.part-label').textContent = section.part || '';
    this.root.querySelector('#section-heading').replaceChildren(section.titleUnit ? annotatedText(section.titleUnit, section) : document.createTextNode(section.title));
    this.root.querySelector('.location').textContent = section.location || '';
    this.root.querySelector('.scene-introduction').hidden = !section.summary;
    this.root.querySelector('.scene-introduction p').textContent = section.summary || '';
    this.root.querySelector('.scene-introduction summary').textContent = this.edition.kind === 'drama' ? 'Scene introduction' : 'Section introduction';
    this.root.querySelector('.notes-index h3').textContent = this.edition.kind === 'drama' ? 'IN THIS SCENE' : 'IN THIS SECTION';
    this.root.querySelector('.line-wrap-guide').hidden = !section.numberingNote && !numberedLines(section).length;
    this.root.querySelector('.line-wrap-guide').textContent = section.numberingNote || 'Indented rows continue the same verse line.';
    this.root.querySelector('.line-wrap-guide').classList.toggle('edition-numbering-guide', Boolean(section.numberingNote));
    this.root.querySelector('#reading-text').replaceChildren(renderBlocks(section, this.edition.source.lineNumberInterval));
    this.root.querySelector('.end-label').textContent = `End of ${section.label}`;
    this.root.querySelector('.source-reference').textContent = `${this.edition.edition} · pp. ${section.sourcePages || this.edition.source.printedPages}`;
    this.root.querySelector('.note-count').textContent = `${section.notes.length} ${section.notes.length === 1 ? 'note' : 'notes'}`;
    this.root.querySelector('.mobile-note-count').textContent = section.notes.length;
    for (const button of this.root.querySelectorAll('[data-section]')) {
      if (Number(button.dataset.section) === this.sectionIndex) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    for (const group of this.root.querySelectorAll('.contents-part')) group.open = group.dataset.part === section.part;
    this.root.querySelector('.edition-nav').scrollTop = 0;
    const list = this.root.querySelector('.notes-list');
    list.replaceChildren();
    for (const note of section.notes) {
      const button = el('button', 'note-index-link');
      button.type = 'button'; button.dataset.note = note.id;
      button.append(el('span', 'index-line', note.line || note.footnoteNumber || '—'), el('span', '', note.lemma));
      list.append(button);
    }
    const navigation = this.root.querySelector('.section-navigation');
    navigation.replaceChildren();
    if (this.edition.sections.length > 1) {
      for (const [offset, label] of [[-1, '← Previous section'], [1, 'Next section →']]) {
        const button = el('button', 'section-nav-button', label);
        button.type = 'button'; button.dataset.section = this.sectionIndex + offset;
        button.disabled = !this.edition.sections[this.sectionIndex + offset]; navigation.append(button);
      }
    } else {
      const top = el('button', 'back-to-start', 'Back to the beginning ↑');
      top.type = 'button'; top.dataset.action = 'top'; navigation.append(top);
    }
    this.updateNote();
    this.applyPreferences();
  }

  updateNote() {
    const notes = this.section.notes;
    const note = notes[this.noteIndex];
    for (const target of this.root.querySelectorAll('.note-detail, .mobile-note-detail')) {
      target.replaceChildren(note ? renderNote(note, notes.length, this.noteIndex) : el('p', '', 'No annotations in this section.'));
    }
    const related = relatedNotes(this.section, note);
    for (const target of this.root.querySelectorAll('.related-notes')) {
      target.replaceChildren(); target.hidden = !related.length;
      if (related.length) {
        target.append(el('p', '', 'Also on this passage'));
        for (const item of related) {
          const button = el('button', '', item.lemma);
          button.type = 'button'; button.dataset.note = item.id; target.append(button);
        }
      }
    }
    for (const link of this.root.querySelectorAll('[data-note]')) {
      const selected = (link.dataset.notes || link.dataset.note).split(' ').includes(note?.id);
      link.classList.toggle('is-selected', selected);
      if (link.classList.contains('note-index-link')) link.setAttribute('aria-pressed', String(selected));
    }
    for (const button of this.root.querySelectorAll('[data-action="previous-note"]')) button.disabled = this.noteIndex <= 0;
    for (const button of this.root.querySelectorAll('[data-action="next-note"]')) button.disabled = this.noteIndex >= notes.length - 1;
    this.root.querySelector('.annotations-panel').scrollTop = 0;
    this.notesDialog.scrollTop = 0;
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

  handleClick(event) {
    const target = event.target.closest('button, [data-note]');
    if (!target || !this.root.contains(target)) return;
    if (target.dataset.section !== undefined) { this.navigate(Number(target.dataset.section)); return; }
    if (target.dataset.note) {
      event.preventDefault();
      if (!this.preferences.notes) return;
      const fromRelatedNote = Boolean(target.closest('.related-notes'));
      this.noteIndex = this.section.notes.findIndex(note => note.id === target.dataset.note);
      this.updateNote();
      if (this.mobile.matches && !this.notesDialog.open) this.notesDialog.showModal();
      if (fromRelatedNote) this.root.querySelector(this.mobile.matches ? '.mobile-note-detail .note-lemma' : '.note-detail .note-lemma').focus({ preventScroll: true });
      return;
    }
    const action = target.dataset.action;
    if (action === 'contents') this.contentsDialog.showModal();
    if (action === 'close-contents') this.contentsDialog.close();
    if (action === 'open-notes') this.notesDialog.showModal();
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
