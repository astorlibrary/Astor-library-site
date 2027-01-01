// What Astor Pro sells, in one place. The Pro page, the checkout, the emails
// and the tests all read these figures.
export const PLANS = Object.freeze({
  year: Object.freeze({ id: 'year', name: 'One year', months: 12, renews: false }),
  month: Object.freeze({ id: 'month', name: 'Monthly', months: 1, renews: true })
});

// The prices, by where the reader is. Amounts are in pence and cents. In the
// United States sales tax is added on the payment page, as is usual there;
// elsewhere the price includes any tax, and Stripe offers to take it in the
// reader's own currency.
const sterling = { currency: 'gbp', tax: 'inclusive', year: { amount: 2400, text: '£24' }, month: { amount: 299, text: '£2.99' } };
export const PRICES = Object.freeze({
  gb: Object.freeze({ ...sterling, note: '' }),
  us: Object.freeze({ currency: 'usd', tax: 'exclusive', year: { amount: 2999, text: '$29.99' }, month: { amount: 399, text: '$3.99' }, note: 'plus any sales tax' }),
  world: Object.freeze({ ...sterling, note: 'or the same in your own currency' })
});

/** Which of the price lists above a country has. */
export const pricesFor = country => country === 'US' ? 'us' : !country || country === 'GB' ? 'gb' : 'world';

/** A price as a letter or a page states it: "$3.99 a month, plus any sales tax". */
export function statedPrice(plan, prices) {
  const list = PRICES[prices] || PRICES.gb;
  return `${list[plan].text}${PLANS[plan].renews ? ' a month' : ''}${list.note ? `, ${list.note}` : ''}`;
}

// Membership is sold wherever Stripe Managed Payments can sell it. These are
// the places it cannot:
// https://docs.stripe.com/payments/managed-payments/eligibility#restricted-countries
export const NOT_SOLD_IN = Object.freeze(['AC', 'CN', 'CU', 'IR', 'KP', 'RU', 'SY', 'TA', 'XK']);

// Full refund, for any reason, within this many days of joining.
export const REFUND_DAYS = 14;

// How long a member keeps access while a failed renewal is put right.
export const GRACE_DAYS = 7;

// Changed whenever /pro/terms/ changes in substance; kept with every order.
export const TERMS_VERSION = '2026-12-29';

// To close a book to readers in some countries, add its key and theirs, for
// example 'some-book': ['US']. It then has no public sample either. None is
// closed at present.
export const NOT_AVAILABLE_IN = Object.freeze({});
