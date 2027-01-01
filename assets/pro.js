// Joining Astor Pro (/pro/) and looking after a membership (/account/).
(() => {
  const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
  const day = value => DAY.format(new Date(value));
  const SUPPORT = 'support@astorlibrary.com';

  async function call(path, body) {
    let response;
    try {
      response = await fetch(`/api/pro/${path}`, body === undefined ? { credentials: 'same-origin', cache: 'no-store' }
        : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    } catch { throw new Error('We could not reach Astor Library. Check your connection and try again.'); }
    const value = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(value.error || 'Something went wrong. Try again.'), { status: response.status });
    return value;
  }

  function say(element, message, kind = 'status') {
    if (!element) return;
    element.textContent = message;
    element.hidden = !message;
    element.dataset.kind = kind;
  }

  // ---- The Pro page ---------------------------------------------------------

  async function setupJoin(section) {
    const status = section.querySelector('[data-pro-status]');
    const forms = [...section.querySelectorAll('[data-pro-plan]')];
    const stop = message => { for (const part of section.querySelectorAll('.pro-plan button, .pro-agree')) part.hidden = true; say(status, message); };
    // Before Pro is on sale: says so, and which account is signed in.
    const closed = user => {
      stop(user ? `Membership is not open yet. You are signed in as ${user.email}.` : 'Membership is not open yet. ');
      if (user) return;
      const signIn = document.createElement('a');
      signIn.href = `/account/?next=${encodeURIComponent('/pro/#join')}`; signIn.textContent = 'Sign in';
      status.append(signIn);
    };
    let session;
    const names = [], ready = [];
    const check = () => call('session').then(value => {
      session = value;
      say(status, '');
      for (const price of section.querySelectorAll('[data-pro-price]')) price.textContent = value.sales.prices[price.dataset.proPrice];
      const { note } = value.sales.prices;
      for (const line of section.querySelectorAll('[data-pro-price-note]')) {
        line.textContent = note && `${note[0].toUpperCase()}${note.slice(1)}.`;
        line.hidden = !note;
      }
      for (const name of names) name();
      if (value.entitlement?.active) {
        const renews = value.entitlement.membership.renews;
        say(status, `You are a member${renews ? '.' : ` until ${day(value.entitlement.membership.accessUntil)}.`}`);
      } else if (!value.sales.open) closed(value.user);
      else if (!value.sales.here) stop('Stripe cannot take payments from the country you are in.');
    });
    const known = check().catch(error => say(status, error.message, 'error'));
    for (const form of forms) {
      // The button itself answers, and any problem is explained beneath it: the
      // line above the prices is off the screen on a phone.
      const button = form.querySelector('button'), label = button.textContent, note = form.querySelector('[data-pro-note]');
      // The terms open when the reader asks for them, or else on pressing Join:
      // either way they are on the page, and the button says what pressing it
      // means, before anybody is sent to pay.
      const terms = form.querySelector('[data-pro-agree]'), agree = 'Agree and continue';
      let busy = false;
      const name = () => { if (!busy) button.textContent = terms.open && session?.user ? agree : label; };
      const reset = () => { busy = false; button.disabled = false; name(); say(note, ''); };
      names.push(name); ready.push(reset);
      terms.addEventListener('toggle', name);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const agreed = button.textContent === agree;
        busy = true;
        button.disabled = true;
        button.textContent = 'One moment…';
        say(note, '');
        try {
          await known;
          if (!session) await check();
          if (!session.user) window.location.assign(`/account/?mode=register&next=${encodeURIComponent('/pro/#join')}`);
          else if (agreed) window.location.assign((await call('checkout', { plan: form.dataset.proPlan, openNow: true })).url);
          else {
            terms.open = true;
            reset();
            // A double press must not agree to something nobody has seen.
            button.disabled = true;
            setTimeout(() => { button.disabled = false; }, 700);
            terms.scrollIntoView({ block: 'nearest' });
            terms.querySelector('summary').focus({ preventScroll: true });
          }
        } catch (error) {
          reset();
          say(note, error.message, 'error');
        }
      });
    }
    // Coming back from the payment page with the browser's Back button.
    window.addEventListener('pageshow', event => { if (event.persisted) for (const reset of ready) reset(); });
  }

  // ---- The account page --------------------------------------------------------

  function setupMembership(section) {
    const body = section.querySelector('[data-membership-body]');
    const status = section.querySelector('[data-membership-status]');
    const make = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };
    const link = (text, href, className) => { const node = make('a', text, className); node.href = href; return node; };
    const act = (text, className, action) => {
      const node = make('button', text, className); node.type = 'button';
      node.addEventListener('click', async () => {
        node.disabled = true; say(status, 'One moment…');
        try { await action(); } catch (error) { say(status, error.message, 'error'); node.disabled = false; }
      });
      return node;
    };
    let session;

    function draw(message = '') {
      const { entitlement } = session, membership = entitlement?.membership, active = entitlement?.active;
      body.replaceChildren();
      const actions = make('div', '', 'account-actions'), lines = [];
      if (!membership) {
        lines.push('You do not have a membership.');
        actions.append(link('Join', '/pro/#join', 'account-secondary'));
      } else if (!active) {
        lines.push(`Your membership ended on ${day(membership.accessUntil)}. Your notes are still in your account.`);
        actions.append(link('Join again', '/pro/#join', 'account-secondary'));
      } else {
        const paid = membership.source === 'stripe';
        if (membership.status === 'past_due') {
          lines.push(`Your last payment did not go through. We will try the card again. If that fails, your membership ends on ${day(membership.accessUntil)}.`);
        } else if (membership.renews) {
          lines.push(`Monthly membership at ${session.price}. The next payment is on ${day(membership.periodEnd)}.`);
        } else {
          lines.push(`Your membership runs until ${day(membership.accessUntil)}. It will not renew.`);
        }
        actions.append(link('Go to the library', '/pro/library/', 'account-secondary'));
        if (paid && (membership.renews || membership.status === 'past_due')) actions.append(act('Change card', 'account-secondary', async () => { window.location.assign((await call('card', {})).url); }));
        if (paid && membership.renews) actions.append(act('Cancel membership', 'account-secondary', () => ask(
          `Your membership will stop on ${day(membership.periodEnd)}. You will not be charged again.`,
          'Yes, cancel it', async () => {
            const result = await call('cancel', {}); Object.assign(session.entitlement, result);
            draw(`Cancelled. You can read until ${day(result.membership.accessUntil)}. We have sent you an email to confirm it.`);
          })));
        else if (paid && membership.plan === 'month' && membership.status !== 'past_due') actions.append(act('Keep my membership', 'account-secondary', async () => {
          Object.assign(session.entitlement, await call('resume', {}));
          draw('Your membership will renew as before.');
        }));
      }
      for (const line of lines) body.append(make('p', line));
      body.append(actions);
      say(status, message);
    }

    // A second step in the page itself, for anything that cannot be undone by
    // pressing the same button again.
    function ask(question, confirm, action) {
      const box = make('div', '', 'membership-confirm');
      box.append(make('p', question));
      const buttons = make('div', '', 'account-actions');
      const yes = act(confirm, 'account-submit', action);
      const no = make('button', 'No, go back', 'account-secondary'); no.type = 'button';
      no.addEventListener('click', () => draw());
      buttons.append(yes, no); box.append(buttons);
      body.replaceChildren(box); say(status, ''); yes.focus();
    }

    async function load() {
      const params = new URLSearchParams(window.location.search), joined = params.get('joined');
      session = await call('session');
      // Nothing about Pro is shown until it is on sale, unless it concerns you.
      if (!session.user || !(session.sales.open || session.entitlement?.membership || joined)) return;
      section.hidden = false;
      if (!joined) { draw(); if (window.location.hash === '#membership') section.scrollIntoView(); return; }
      window.history.replaceState(null, '', `${window.location.pathname}#membership`);
      section.scrollIntoView();
      say(status, 'Checking your payment…');
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const result = await call('confirm', { session: joined });
        if (result.outcome === 'joined') {
          session = await call('session');
          draw('Thank you. You are now a member. We have emailed you a confirmation.');
          return;
        }
        await new Promise(resolve => { setTimeout(resolve, 2500); });
      }
      draw('Your payment has not been confirmed yet. It can take a few minutes; load this page again shortly.');
    }
    load().catch(error => { if (!section.hidden || window.location.hash === '#membership') { section.hidden = false; say(status, `${error.message} If you need help, write to ${SUPPORT}.`, 'error'); } });
  }

  const join = document.querySelector('[data-pro-join]');
  if (join) setupJoin(join);
  const membership = document.querySelector('[data-account-membership]');
  if (membership) {
    const signedIn = document.querySelector('[data-account-signed-in]');
    // account.js shows this part of the page once it knows who is here.
    if (!signedIn.hidden) setupMembership(membership);
    else new MutationObserver((_, observer) => { if (!signedIn.hidden) { observer.disconnect(); setupMembership(membership); } }).observe(signedIn, { attributes: true, attributeFilter: ['hidden'] });
  }
})();
