# Astor Pro

Astor Pro is the library of whole books to read on screen. It lives at `/pro/`. This guide covers how it is put together, how to open it, how to add and correct books, and what to look at once it is running.

**This repository is public.** No whole book, search index, password, key or member's record belongs in it. What is here on purpose is the reader's program, the catalogue, the covers and the free opening of each book.

## How it fits together

| Part | Where it is |
| --- | --- |
| The public page and the terms | `pro/index.html`, `pro/terms/`, `assets/pro.css`, `assets/pro.js` |
| The library, book, search and reading pages | `pro/library/`, `pro/book/`, `pro/search/`, `pro/read/`, with the program in `pro/app/` |
| Free samples | `pro/samples/` (served as ordinary files; anyone can read them) |
| Whole books, search index, illustrations | Cloudflare Workers KV, bound as `PRO_CONTENT`. Reached only through `/api/pro/…` |
| Who may read what, payments, letters | `worker/pro/` |
| Accounts, memberships, notes and places | Supabase: `supabase/migrations/20261228170000_astor_pro_membership.sql` |
| Prices and countries | `worker/pro/plans.mjs` |
| Whether the site links to it | `scripts/pro-config.json` |

A whole book is sent only after the database has said that this reader has a membership today. A signed cookie then lets the same reader fetch pictures and search files for half an hour without asking again. It also lets members go on reading if the database is briefly out of reach.

## How it looks

Pro is set in the rest of the site's design. It has no palette, type or
components of its own where the site already has one.

- **The library, My books, the notebook and search** open on the navy band the
  site's catalogue opens on, with the same search field, filters, covers and
  row of colours for the collections. `pro/app/platform/pages.css` holds what
  Pro adds; the rest comes from `assets/library.css`.
- **A book's page and the reader** open on a band in the colour of the book's
  cover. `scripts/pro-plates.js` takes the colour, the cover and the study
  guide from the records the site's own book pages use, and the build writes
  them to `platform/plates.json`, so a new cover reaches Pro by itself.
- **The reader** is laid out as the close readings are: the speaker's name on
  its own line, line numbers at the left, a thin line under each phrase with a
  note, and all of the section's notes beside the text in the order of the
  text. The column of notes moves with the page
  (`pro/app/reader/notes-column.js`). A note is numbered by its line where the
  lines are numbered, and otherwise in order (`pro/app/reader/notes.js`).
- **Headings** that an edition prints in capitals are shown in title case
  (`headingCase` in `section-label.js`). The files are not changed.
- **The public page** is made of the homepage's sections. Its passage and two
  notes are the ones in the Macbeth edition, and a test keeps them the same.
  The pictures of the reader in `assets/pro/` are photographs of Great
  Expectations, Chapter I; take them again if the reader changes.

## Two switches

They are separate so that everything can be tried before anyone sees it.

1. **`PRO_SALES`**, a setting on the Worker: `closed` (as it is when missing), `test` or `live`. In `test`, only the people listed in `PRO_TESTERS` can buy, with Stripe's test cards and no money. Sales stay closed if any setting is missing or a test key is used in live mode.
2. **`public`** in `scripts/pro-config.json`. While it is `false` the pages exist but nothing links to them, search engines are told to leave them out, and the wording about Pro on other pages is not printed.

## Setting it up

Do these in order. Nothing before step 8 can take money.

1. **Database.** In Supabase, open the SQL editor and run `supabase/migrations/20261228170000_astor_pro_membership.sql`, then `20270101190000_pro_reminder_timing.sql`. They add tables and functions and change nothing that is there already.
2. **Two secrets.** Make two long random values (`openssl rand -hex 32`, twice). Keep them in a password manager. One is `PRO_BILLING_SECRET`; tell the database its fingerprint, not the value:

   ```sql
   insert into private.billing_secrets (name, secret_sha256)
   values ('worker', sha256(convert_to('PASTE PRO_BILLING_SECRET HERE', 'UTF8')));
   ```

   The other is `PRO_PASS_SECRET`.
3. **The private store.** This is done: the store is called `astor-pro-content`, and its id is in `wrangler.toml`. To start again with an empty one, run `pnpm wrangler kv namespace create astor-pro-content-2` and put the id it prints there instead.
4. **The books.** See "Publishing books" below. The first upload is about 775 files and fits in one day of Cloudflare's free allowance.
5. **Email.** Set up a sending address (`MAIL_FROM`, for example `Astor Library <hello@astorlibrary.com>`) with Resend and verify the domain. Members must be sent a record of what they bought, so sales will not open without this.
6. **Stripe, in test mode.** Turn on [Managed Payments](https://dashboard.stripe.com/settings/managed-payments): Stripe is then the seller, and works out, collects and pays over sales tax and VAT in the [countries it covers](https://docs.stripe.com/payments/managed-payments/tax-compliance). In the countries it does not cover, tax remains the publisher's to deal with. Create one product called "Astor Pro" with no prices (the prices come from `plans.mjs`) and the category "Digital Books - viewable only - subscription - with conditional rights" (`txcd_10302003`). Under Business details, set the statement descriptor and a support email address that is read: Stripe writes to it about members' questions, and may refund a member if nobody answers within 48 hours. On the Managed Payments page, choose to be asked about refund requests; otherwise Stripe [approves eligible ones itself](https://docs.stripe.com/payments/managed-payments/how-it-works#refund-support). Add a webhook endpoint at `https://astorlibrary.com/api/pro/webhook` for these events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `.updated`, `.deleted`, `.paused` and `.resumed`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created`. Make a [customer portal configuration](https://docs.stripe.com/api/customer_portal/configurations/create) that allows customers to update their payment method; its id is `STRIPE_PORTAL`. Under Billing → Subscriptions and emails, set failed payments to retry within one week and then **cancel the subscription**.
7. **Settings on the Worker.** `pnpm wrangler secret put NAME` for each: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRODUCT`, `STRIPE_PORTAL`, `PRO_BILLING_SECRET`, `PRO_PASS_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO` (only if replies should go to a different address), `PRO_SELLER` (the legal name and postal address behind Astor Library, on one line and ending in the postcode), `PRO_TESTERS` (email addresses separated by commas), and `PRO_SALES` as `test`. `SITE_URL` is set already. If Cloudflare answers that the latest version is not deployed, a preview is newer than the live site: use `pnpm wrangler versions secret put NAME` instead, and the setting takes effect the next time the site is published.
8. **Try everything in test mode** with the list below.
9. **Go live.** Make the product, the webhook and a restricted key again in Stripe's live mode (write access to customers, checkout sessions, subscriptions and the customer portal; read access to payment intents and invoices; none to refunds), replace the three `STRIPE_` settings, set `PRO_SALES` to `live`, then set `public` to `true` and publish the site. Buy a membership with a real card and refund it.

### The legal name and address

Readers deal with Astor Library. The law also asks for the legal name and a postal address, so they are printed in one place: "Business details", the last section of `/pro/terms/`. The Worker adds them from `PRO_SELLER`, and only when `PRO_SALES` is `live`. Until the setting holds a name and an address with a UK postcode, real payments stay closed.

Do not write them anywhere in this repository. It is public, and it keeps every earlier version. The terms page is never offered to search engines, and the emails and the PDF of the terms give only the name Astor Library and the address of that page.

### Cancelling and refunds

A reader who joins asks for the library to open at once, and agrees that the right to cancel within 14 days ends when it does. That is allowed for digital content only if the reader agrees to exactly that, by an action of their own, and is sent written confirmation before the library opens. Accepting general terms and conditions does not count ([guidance on subscription contracts](https://www.gov.uk/government/publications/subscription-contracts), section 6.2.3; for a year, [regulation 37](https://www.legislation.gov.uk/uksi/2013/3134/regulation/37) of the Consumer Contracts Regulations). So the box of terms on the Pro page is closed until it is wanted, but pressing Join always opens it, and only then does the button say "Agree and continue". The Worker refuses an order without that agreement and keeps it with the order as `open_now`, and the welcome letter goes before the membership is recorded. Do not change either without reading those rules.

The letters are in `worker/pro/mail.mjs`, each written once and sent as a page and as plain text. Their pictures are `assets/pro/email-*`; letters already sent point at them, so keep the names. The welcome letter says once, in its small print, what the reader agreed to about the 14 days, and has the terms attached as a PDF that `scripts/pro-terms-pdf.js` makes from `pro/terms/` at each build. Both have to stay: the law asks for a confirmation and a copy of the terms that the reader can keep, and a link is not enough.

Monthly members can always stop the renewal from their account page. Nobody can refund themselves. To refund somebody, refund the payment in Stripe: the library closes, the subscription ends and the letter is sent.

### Things to try in test mode

Use the test cards at <https://docs.stripe.com/testing>. Stripe's test clocks move a subscription forward by a month in a few seconds.

- [ ] The payment page names the price, says whether it renews, and its button reads "Pay" or "Subscribe" with the price above it. (UK rules want it to be plain that pressing it means paying.)
- [ ] Type an address in New York, one in California, one in France and one in London, and look at the tax. In America it is added to the dollar price; elsewhere it is part of the price. To see the page as an American reader does, visit from an American address (a VPN will do).
- [ ] Join by the month; the library opens at once and the welcome letter arrives.
- [ ] A declined card (`4000 0000 0000 0002`) and one that asks for confirmation (`4000 0025 0000 3155`).
- [ ] A renewal, then a renewal that fails (`4000 0000 0000 0341`): reading goes on for seven days, then stops; the letter arrives.
- [ ] Change the card from the account page.
- [ ] Cancel, keep reading, undo the cancellation, cancel again and let the month run out.
- [ ] Press Join: the terms open, and nothing has been ordered. Press "Agree and continue": the payment page opens, and the welcome letter afterwards says what was agreed and has the terms attached.
- [ ] Buy a year; it does not renew. Its end closes the library, and the notes are still there.
- [ ] Refund a payment from the Stripe dashboard, for a month and for a year; access ends, and the monthly subscription with it, without anything being done here.
- [ ] Delete an account that has a monthly membership; the subscription ends in Stripe.
- [ ] Sign in on a phone and a computer; notes and places follow.
- [ ] Signed out, open `/api/pro/editions/hamlet` and `/api/pro/search/manifest.json`: both must refuse.

## Trying it on your own computer

No Cloudflare, Supabase or Stripe is needed. The payment page is a stand-in with "good card" and "declined card" links.

```sh
node scripts/pro/publish.mjs ~/path/to/astor-pro --stage ~/astor-pro-store
ASTOR_PRO_PREVIEW=1 node scripts/build-static.js
node scripts/pro/preview.mjs ~/astor-pro-store
```

Open <http://localhost:4400/pro/>. Sign in as `reader@example.test` or `member@example.test`, password `correct horse`.

## Publishing books

The books are kept in a private folder on your computer, laid out as the Astor Pro project always has been: `platform/catalogue.json`, `content/<key>.json` and `assets/`. Keep a second copy somewhere else. The folder must not be inside this repository, and the tool refuses if it is.

```sh
node scripts/pro/publish.mjs ~/path/to/astor-pro            # check everything and say what would change
node scripts/pro/publish.mjs ~/path/to/astor-pro --write    # write the catalogue, covers and samples here
node scripts/pro/publish.mjs ~/path/to/astor-pro --upload   # send the books to Cloudflare
```

It checks every edition before doing anything: that each note is attached to words that are in the text, that no two parts share a name, that the pictures and covers exist. It works out the samples and the search index itself, so neither can fall out of step with the books. Only what has changed is sent.

**To add a book:** put its file in `content/`, its pictures in `assets/` and its entry in `platform/catalogue.json`; add its page on this site to `pro/links.json`; run `--write` and `--upload`; commit what changed here.

**To hold a book back,** while its rights are being cleared for example, add `"held": true` to its entry in `platform/catalogue.json` and run both again. It stays in the folder, and nothing of it is published: no text, no sample, no search results. **To take it out for good,** remove it from the catalogue and from `content/`.

**To correct a note:**

```sh
node scripts/pro/correct-note.mjs ~/path/to/astor-pro macbeth-revised --find "hurlyburly"
node scripts/pro/correct-note.mjs ~/path/to/astor-pro macbeth-revised act-1-scene-1-note-1 --body "The corrected note."
```

Many corrections can go in one file; see the top of `scripts/pro/correct-note.mjs`. Then publish as above. Readers have the new wording the next time they open the book, within an hour.

**References.** Publishing tidies the references under the notes, so that a reader sees “Astor Library edition, Chapter IX” and not which PDF page was open when the note was written. The patterns are at the top of `scripts/pro/library.mjs`. It also turns straight quotation marks in the notes into curly ones. No word of a note is altered by either.

**Copyright.** Before adding a book, check that its text, and its translation if it has one, may be sold in the countries membership is sold in, which is nearly all of them. The *edition* counts as well as the author: a play three hundred years out of copyright can still have been copied from a modern editor’s text whose terms do not allow it to be sold. Keep a note of where each text came from. In the UK that means the author *and* the translator died more than seventy years before the first of January just gone. In the United States a book published in the last 95 years is usually still in copyright, whenever its author died. To close a book to some countries, list it in `NOT_AVAILABLE_IN` in `worker/pro/plans.mjs`; it then has no public sample either. None is closed at present. A few open-licence translations carry conditions of their own.

**Kindle.** A book enrolled in KDP Select may not be sold or given away in digital form anywhere else while it is enrolled. That includes membership here and, beyond a tenth of the text, a sample. Check that box for each title before adding it.

## What to look at

- **Every week:** Stripe → Payments (failures and disputes) and Developers → Webhooks (anything failing). Cloudflare → Workers → `astor-library-site` → Metrics (errors, and requests against the daily free allowance). Supabase → Reports.
- **Email from Supabase saying the project will be paused.** The free plan pauses a project that hardly anyone uses for a week. The nightly job talks to the database every night, which should be enough. If one is ever paused, restore it from the Supabase dashboard; members can read for up to half an hour meanwhile.
- **Signs that it is time to pay for something:** the database nearing 500 MB, or requests to the Worker nearing 100,000 in a day. Nothing is charged automatically at either limit: the service refuses until the next day, or until you upgrade.

## Copies and recovery

- **Members' records.** Each night the memberships, notes and places are copied to the private store under `backups/<day of the week>/`, and seven days are kept. To fetch one: `pnpm wrangler kv key get --binding PRO_CONTENT --remote "backups/1/0000.json"`. Treat it as personal data and delete it when you have finished.
- **Payments.** Stripe holds the full record. If the database were lost, resending events from Stripe → Developers → Events rebuilds memberships.
- **The books.** Your private folder is the original. Delete `.astor-pro-published.json` in it and run `--upload` to send everything again.
- **A leaked secret.** Make a new one, `wrangler secret put` it, and for `PRO_BILLING_SECRET` replace the row in `private.billing_secrets`. A new `PRO_PASS_SECRET` simply makes readers' next page ask the database again.

## An app, later

Nothing here has to be rebuilt for one. Every address under `/api/pro/` also accepts `Authorization: Bearer <Supabase access token>` in place of the cookie, returns JSON, and applies the same rules. Notes and places are one document per reader with a revision number, so two devices cannot silently overwrite each other. A membership records where it was bought (`source`), so a purchase made through Apple or Google can sit beside one made here, once a function is written to check their receipts.
