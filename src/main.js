import { readJson, writeCsv } from "./io/files.js";
import { priceDelivery } from "./priceDelivery.js";
import { validateShipment } from "./validation.js";
import {
  ERROR_FILE,
  OUTPUT_FILES,
  DEFAULT_RATES,
  PRICE_HEADER,
  INPUT_FILES,
  BONUS1_HEADER,
} from "./config.js";
import { formatMoney } from "./money.js";
import { askDate, closeInput, validateUserInput } from "./io/prompt.js";
import { calculateDataBetweenDates } from "./dateRange.js";

const shipments = readJson(INPUT_FILES.shipments);
if (!Array.isArray(shipments)) {
  console.error("shipments.json must contain a JSON array");
  process.exit(1);
}
const seenIds = new Set();
const errors = [];
const validShipments = [];

for (const shipment of shipments) {
  const check = validateShipment(shipment, seenIds);
  if (!check.valid) {
    errors.push({ id: check.id, code: check.code });
    continue;
  }

  validShipments.push(check.shipment);
}

const task1Results = validShipments.map((s) => ({
  id: s.id,
  ...priceDelivery(s, DEFAULT_RATES),
}));

writeCsv(
  ERROR_FILE,
  ["ShipmentID", "ErrorCode"],
  errors.map((e) => [e.id, e.code]),
);

writeCsv(
  OUTPUT_FILES.task1FileName,
  PRICE_HEADER,
  task1Results.map((r) => [
    r.id,
    formatMoney(r.netFuelPrice),
    formatMoney(r.logisticsCost),
    formatMoney(r.totalTax),
    formatMoney(r.grandTotal),
  ]),
);

const userGivenVat = await validateUserInput(
  "Enter custom VAT rate for Private clients (%):",
);
const userGivenExcise = await validateUserInput(
  "Enter custom Excise rate for Gasoline:",
);

const userGivenRates = {
  ...DEFAULT_RATES,
  excisePerLitre: {
    ...DEFAULT_RATES.excisePerLitre,
    GASOLINE: userGivenExcise,
  },
  vat: {
    ...DEFAULT_RATES.vat,
    privateBefore: userGivenVat.div(100),
    privateFrom: userGivenVat.div(100),
  },
};

const task2Results = validShipments.map((s) => ({
  id: s.id,
  date: s.date,
  ...priceDelivery(s, userGivenRates),
}));

writeCsv(
  OUTPUT_FILES.task2FileName,
  PRICE_HEADER,
  task2Results.map((r) => [
    r.id,
    formatMoney(r.netFuelPrice),
    formatMoney(r.logisticsCost),
    formatMoney(r.totalTax),
    formatMoney(r.grandTotal),
  ]),
);

const userGivenStartDate = await askDate(
  "Start date(YYYY-MM-DD or DD/MM/YYYY):",
);
const userGivenEndDate = await askDate(
  "End date(YYYY-MM-DD or DD/MM/YYYY):",
  userGivenStartDate,
);
closeInput();

const bonus1Results = calculateDataBetweenDates(
  userGivenStartDate,
  userGivenEndDate,
  task2Results,
);

writeCsv(OUTPUT_FILES.bonus1FileName, BONUS1_HEADER, [
  [
    bonus1Results.countOfDeliveries,
    bonus1Results.mostExpensiveId,
    formatMoney(bonus1Results.totalVAT),
  ],
]);
