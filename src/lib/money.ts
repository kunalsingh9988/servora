/**
 * Money is always stored as integer paise (INR * 100).
 * Never do float currency math — see docs/PRODUCT_SPEC.md §6.4.
 */
const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inrExact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(paise: number, opts?: { exact?: boolean }) {
  const v = paise / 100;
  const rounded = Math.round(v);
  const needsPaise = opts?.exact || paise % 100 !== 0;
  return (needsPaise ? inrExact : inr).format(needsPaise ? v : rounded);
}

export function paise(amount: number) {
  return Math.round(amount);
}
