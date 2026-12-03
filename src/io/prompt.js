import readline from "node:readline";
import Big from "big.js";
import { parseDate } from "../validation.js";

const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();

export async function askQuestion(question) {
  process.stdout.write(question + "\n");
  const { value, done } = await lines.next();
  return done ? null : value.trim();
}

export function closeInput() {
  rl.close();
}

export async function validateUserInput(question) {
  while (true) {
    const answer = await askQuestion(question);
    if (answer === null) {
      throw new Error("Input ended before a valid value was given");
    }
    const value = parseNonNegative(answer);
    if (value !== null) {
      return value;
    }
    console.error("\nError: please enter a number that is 0 or greater.");
  }
}

function parseNonNegative(text) {
  try {
    const value = Big(text);
    return value.gte(0) ? value : null;
  } catch {
    return null;
  }
}

export async function askDate(question, notBefore = null) {
  while (true) {
    const answer = await askQuestion(question);
    if (answer === null) {
      throw new Error("Input ended before a valid value was given");
    }
    const value = parseDate(answer);
    if (value === null) {
      console.error("\nError: please enter a valid date.");
      continue;
    }
    if (notBefore !== null && value < notBefore) {
      console.error("\nError: end date cannot be before start date.");
      continue;
    }
    return value;
  }
}
