export function formatMony(amountCents) {
  return `$${(amountCents / 100).toFixed(2)}`;
}

export const formatmoney = formatMony;
