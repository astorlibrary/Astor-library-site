(() => {
  const search = document.querySelector('#catalog-search');
  const filters = [...document.querySelectorAll('.catalog-filter')];
  const cards = [...document.querySelectorAll('.catalog-card')];
  const count = document.querySelector('#catalog-count');
  const empty = document.querySelector('#catalog-empty');

  if (!search || !filters.length || !cards.length || !count) return;

  const toolkitFilter = document.querySelector('[data-toolkit-filter]');
  const grid = cards[0].parentElement;
  // Accents are optional, so "My Antonia" finds My Ántonia.
  const fold = text => text.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'");
  const titleOf = card => fold(card.querySelector('h2, h3')?.textContent || '');
  let activeCollection = 'all';
  let toolkitOnly = false;
  let reordered = false;

  function updateCatalogue() {
    // Each word must appear somewhere on the card, so "dickens christmas" finds
    // A Christmas Carol and Dickens at Christmas.
    const words = fold(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;

    for (const card of cards) {
      const matchesCollection = activeCollection === 'all' || card.dataset.collection === activeCollection;
      const matchesToolkit = !toolkitOnly || card.dataset.toolkit === 'yes';
      const searchableText = fold(`${card.textContent} ${card.dataset.search || ''}`);
      const matchesSearch = words.every(word => searchableText.includes(word));
      card.hidden = !(matchesCollection && matchesSearch && matchesToolkit);
      if (!card.hidden) visible += 1;
    }

    // While searching, books with the words in their title come before books
    // that only mention them; otherwise the shelf keeps its A to Z order.
    if (words.length || reordered) {
      const rank = card => {
        const title = titleOf(card);
        const inTitle = words.filter(word => title.includes(word)).length;
        return inTitle === words.length ? 0 : inTitle ? 1 : 2;
      };
      const order = words.length ? cards.slice().sort((a, b) => rank(a) - rank(b)) : cards;
      for (const card of order) grid.append(card);
      reordered = words.length > 0;
    }

    count.textContent = `${visible} ${visible === 1 ? 'book' : 'books'}`;
    if (empty) empty.hidden = visible > 0;
  }

  search.addEventListener('input', updateCatalogue);

  // Covers or a bibliographic list; the choice is remembered on this device.
  const view = document.querySelector('.catalog-view');
  if (view) {
    const buttons = [...view.querySelectorAll('[data-view]')];
    const show = name => {
      grid.dataset.view = name;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.view === name));
    };
    let saved = null;
    try { saved = localStorage.getItem('astor-catalogue-view'); } catch (error) {}
    if (saved === 'list' || saved === 'covers') show(saved);
    for (const button of buttons) {
      button.addEventListener('click', () => {
        show(button.dataset.view);
        try { localStorage.setItem('astor-catalogue-view', button.dataset.view); } catch (error) {}
      });
    }
    view.hidden = false;
  }

  if (toolkitFilter) {
    toolkitFilter.addEventListener('click', () => {
      toolkitOnly = !toolkitOnly;
      toolkitFilter.classList.toggle('is-active', toolkitOnly);
      toolkitFilter.setAttribute('aria-pressed', String(toolkitOnly));
      updateCatalogue();
    });
  }

  for (const filter of filters.filter(filter => filter !== toolkitFilter)) {
    filter.addEventListener('click', () => {
      activeCollection = filter.dataset.filter;
      for (const item of filters.filter(item => item !== toolkitFilter)) {
        const active = item === filter;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      }
      updateCatalogue();
    });
  }
})();
