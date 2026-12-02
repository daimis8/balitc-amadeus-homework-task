import { DateTime } from "luxon";
import { DATE_FORMATS } from "./config.js";

export function validateShipment(shipment, seenIds) {
  if (typeof shipment !== "object" || shipment === null) {
    return { valid: false, id: "", code: "MISSING_FIELD" };
  }

  if (shipment.id !== undefined && shipment.id !== null) {
    if (seenIds.has(shipment.id)) {
      return { valid: false, id: shipment.id, code: "DUPLICATE_ID" };
    }
    seenIds.add(shipment.id);
  }

  if (
    isMissing(shipment.id) ||
    isMissing(shipment.type) ||
    isMissing(shipment.client) ||
    isMissing(shipment.date) ||
    isMissing(shipment.volume) ||
    isMissing(shipment.basePrice) ||
    isMissing(shipment.distance)
  ) {
    return {
      valid: false,
      id: shipment.id ? shipment.id : "",
      code: "MISSING_FIELD",
    };
  }

  const type =
    typeof shipment.type === "string" ? shipment.type.trim().toUpperCase() : "";

  if (type !== "GASOLINE" && type !== "DIESEL" && type !== "LPG") {
    return {
      valid: false,
      id: shipment.id,
      code: "UNKNOWN_TYPE",
    };
  }

  const client =
    typeof shipment.client === "string"
      ? shipment.client.trim().toUpperCase()
      : "";

  if (client !== "PRIVATE" && client !== "EXEMPT") {
    return {
      valid: false,
      id: shipment.id,
      code: "UNKNOWN_CLIENT",
    };
  }

  const date = parseDate(shipment.date);
  if (date === null) {
    return {
      valid: false,
      id: shipment.id,
      code: "INVALID_DATE",
    };
  }

  if (
    !isNumber(shipment.volume) ||
    !isNumber(shipment.distance) ||
    !isNumber(shipment.basePrice)
  ) {
    return {
      valid: false,
      id: shipment.id,
      code: "INVALID_VALUE",
    };
  }

  if (
    shipment.volume === 0 ||
    shipment.volume < 0 ||
    shipment.basePrice < 0 ||
    shipment.distance < 0
  ) {
    return {
      valid: false,
      id: shipment.id,
      code: "INVALID_VALUE",
    };
  }
  return {
    valid: true,
    shipment: {
      id: shipment.id,
      type,
      client,
      date,
      volume: shipment.volume,
      distance: shipment.distance,
      basePrice: shipment.basePrice,
    },
  };
}

function parseDate(rawDate) {
  if (typeof rawDate !== "string") return null;
  for (const format of DATE_FORMATS) {
    const date = DateTime.fromFormat(rawDate, format, { zone: "utc+2" });
    if (date.isValid) return date.toISODate();
  }
  return null;
}

function isMissing(value) {
  return value === undefined || value === null;
}

function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
