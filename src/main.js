import { readJson, writeCsv } from "./io/files.js";
import { shipmentsFileName } from "./config.js";
import { priceDelivery } from "./priceDelivery.js";
import { validateShipment } from "./validation.js";
import { ERROR_FILE, OUTPUT_FILES } from "./config.js";
import { formatMoney } from "./money.js";

const shipments = readJson(shipmentsFileName);
const seenIds = new Set();
const errors = [];
const results = [];

for (const shipment of shipments) {
  const check = validateShipment(shipment, seenIds);
  if (!check.valid) {
    errors.push({ id: check.id, code: check.code });
    continue;
  }

  results.push({ id: check.shipment.id, ...priceDelivery(check.shipment) });
}

writeCsv(
  ERROR_FILE,
  ["ShipmentID", "ErrorCode"],
  errors.map((e) => [e.id, e.code]),
);

writeCsv(
  OUTPUT_FILES.task1FileName,
  ["ShipmentID", "NetFuelPrice", "LogisticsCost", "TotalTax", "GrandTotal"],
  results.map((r) => [
    r.id,
    formatMoney(r.netFuelPrice),
    formatMoney(r.logisticsCost),
    formatMoney(r.totalTax),
    formatMoney(r.grandTotal),
  ]),
);
