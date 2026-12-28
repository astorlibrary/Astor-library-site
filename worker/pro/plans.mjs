// What Astor Pro sells, in one place. The Pro page, the checkout, the emails
// and the tests all read these figures; amounts are in pence, VAT included
// where it is charged.
export const PLANS = Object.freeze({
  year: Object.freeze({
    id: 'year', name: 'One year', pence: 2400, months: 12, renews: false,
    price: '£24', terms: 'One payment for twelve months. It does not renew.'
  }),
  month: Object.freeze({
    id: 'month', name: 'Monthly', pence: 299, months: 1, renews: true,
    price: '£2.99', terms: 'Renews each month until you cancel, which you can do on your account page.'
  })
});

// Where membership is sold. Selling elsewhere brings local sales taxes and, for
// a few books, a different copyright position: see docs/ASTOR-PRO.md first.
export const SALES_COUNTRIES = Object.freeze(['GB']);

// Full refund, for any reason, within this many days of joining.
export const REFUND_DAYS = 14;

// How long a member keeps access while a failed renewal is put right.
export const GRACE_DAYS = 7;

// Changed whenever /pro/terms/ changes in substance; kept with every order.
export const TERMS_VERSION = '2026-12-28';

// Books that are out of copyright in the UK but not everywhere. They are not
// opened from the countries listed.
export const NOT_AVAILABLE_IN = Object.freeze({
  'animal-farm': Object.freeze(['US']),
  'seven-pillars-of-wisdom': Object.freeze(['US'])
});
