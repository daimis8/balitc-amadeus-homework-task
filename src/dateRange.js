import { formatMoney } from "./money.js";
import Big from "big.js";

export function calculateDataBetweenDates(startDate, endDate, results) {
  const inRange = results.filter(
    (r) => r.date >= startDate && r.date <= endDate,
  );
  let mostExpensive = null;
  let totalVAT = Big(0);
  for (const d of inRange) {
    if (mostExpensive === null || d.grandTotal.gt(mostExpensive.grandTotal)) {
      mostExpensive = d;
    }
    totalVAT = totalVAT.plus(d.VAT);
  }

  return {
    countOfDeliveries: inRange.length,
    mostExpensiveId: mostExpensive ? mostExpensive.id : "N/A",
    totalVAT: formatMoney(totalVAT),
  };
}
