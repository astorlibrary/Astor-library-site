// From the Library: the six books on the homepage, and the one beside the
// Books menu, on a given day.
//
// Every fortnight's six are worked out ahead by scripts/from-the-library.js
// and kept in assets/from-the-library.json. This file finds the day's entry,
// and is used twice: by the build, which prints the selection for the day it
// runs, and by the reader's browser (from site.js), which moves on to the
// next one when a fortnight has passed without a deploy.
//
// Days are counted in UTC rather than on the reader's own clock, so that
// every visitor sees the same six at the same moment.
(function () {
  var DAY = 864e5;

  function dayNumber(iso) {
    var part = iso.split('-');
    return Date.UTC(+part[0], part[1] - 1, +part[2]) / DAY;
  }

  // The day's selection: the books, and a key that names it.
  function selection(data, iso) {
    var i, set, turn, count = data.fortnights.length;
    for (i = 0; i < data.overrides.length; i++) {
      set = data.overrides[i];
      if (iso >= set.from && iso <= set.to) return { key: 'chosen-' + set.from, books: books(data, set.books) };
    }
    turn = Math.floor((dayNumber(iso) - dayNumber(data.start)) / data.days);
    return { key: 'fortnight-' + turn, books: books(data, data.fortnights[((turn % count) + count) % count]) };
  }

  function books(data, list) {
    return list.map(function (i) { return data.books[i]; });
  }

  // The printed markup is kept and its details changed, so the page looks
  // the same however the selection reached it.
  function fill(place, book) {
    var link = place.querySelector('a');
    var image = place.querySelector('img');
    link.setAttribute('href', book.href);
    // The same sizes of the new cover, in the order the build printed them.
    var before = image.getAttribute('src').replace(/\.jpg$/, ''), after = book.cover.replace(/\.jpg$/, '');
    if (image.hasAttribute('srcset')) image.setAttribute('srcset', image.getAttribute('srcset').split(before).join(after));
    image.setAttribute('src', book.cover);
    place.querySelector('strong').textContent = book.title;
    place.querySelector('[data-library-author]').textContent = book.author;
  }

  function show(address, iso) {
    return fetch(address).then(function (response) {
      if (!response.ok) throw new Error('No selection');
      return response.json();
    }).then(function (data) {
      var chosen = selection(data, iso).books;
      var places = document.querySelectorAll('[data-library-place]');
      for (var i = 0; i < places.length; i++) {
        var book = chosen[+places[i].getAttribute('data-library-place')];
        if (book) fill(places[i], book);
      }
    });
  }

  var api = { selection: selection, show: show };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.astorFromTheLibrary = api;
})();
