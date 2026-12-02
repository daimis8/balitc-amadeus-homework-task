import Big from "big.js";

export function roundMoney(money) {
  return Big(money).round(2, 1);
}

export function formatMoney(money) {
  return Big(money).toFixed(2, 1);
}
