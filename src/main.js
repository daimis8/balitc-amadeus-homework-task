import { readJson } from "./io/files.js";
import { shipmentsFileName } from "./config.js";

const shipments = readJson(shipmentsFileName);
console.log(shipments);
