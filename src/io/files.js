import fs from "node:fs";
import path from "node:path";

export function readJson(fileName) {
  try {
    const fullPath = path.resolve(process.cwd(), fileName);
    return JSON.parse(fs.readFileSync(fullPath, "utf-8"));
  } catch (error) {
    console.error(`Could not read file ${fileName}: ${error.message}`);
    process.exit(1);
  }
}

export function writeCSV(fileName) {}
