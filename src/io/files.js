import fs from "node:fs";
import path from "node:path";
import { AUTHOR, OUTPUTDIR } from "../config.js";

export function readJson(fileName) {
  try {
    const fullPath = path.resolve(process.cwd(), fileName);
    return JSON.parse(fs.readFileSync(fullPath, "utf-8"));
  } catch (error) {
    console.error(`Could not read file ${fileName}: ${error.message}`);
    process.exit(1);
  }
}

export function writeCsv(fileName, header, data) {
  const outputDirPath = path.resolve(process.cwd(), OUTPUTDIR);
  if (!fs.existsSync(outputDirPath)) {
    fs.mkdirSync(outputDirPath, { recursive: true });
  }
  const lines = [AUTHOR, header.join(","), ...data.map((row) => row.join(","))];

  fs.writeFileSync(
    path.join(outputDirPath, fileName),
    lines.join("\n") + "\n",
    "utf-8",
  );
}
