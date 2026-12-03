# Fuel Delivery Pricing

Calculates invoices for fuel deliveries from `shipments.json` and writes the results as CSV files into the `output` folder.

## Parts done

- Task 1: standard prices (`output/task1.csv`)
- Task 2: what-if prices (`output/task2.csv`)
- Bonus 1: date range (`output/bonus1.csv`)
- `output/errors.csv` is always written

Bonus 2 is **not** done, so `payments.json` is not read and `bonus2.csv` is not written.

## How to run

### 1. Install Node.js (once)

The program needs [Node.js](https://nodejs.org/) 18 or newer. npm is installed together with Node.js.

- **Windows / macOS:** download the LTS installer from https://nodejs.org/ and run it with the default options.
- **Linux (Ubuntu/Debian):** follow the instructions at https://nodejs.org/en/download (the version in the default `apt` repository can be too old).

Open a new terminal and check the installation:

```sh
node -v   # must print v18.0.0 or higher
npm -v
```

### 2. Get the code

Clone the repository (or download it from GitHub with **Code -> Download ZIP** and unzip it), then open a terminal in the project folder (the folder with `package.json`):

```sh
git clone https://github.com/daimis8/balitc-amadeus-homework-task.git
cd balitc-amadeus-homework-task
```

### 3. Install the dependencies (once)

```sh
npm install
```

This downloads the two libraries the program uses (big.js and luxon) into `node_modules`.

### 4. Start the program

```sh
npm start
```

The command needs no arguments.

The program reads `shipments.json` from the folder where it is started and writes the `output` folder there.
It then reads four answers from standard input, one per line: Task 2 VAT, Task 2 excise, Bonus 1 start date, Bonus 1 end date.

Example runs:

```sh
# Linux, macOS
printf "25\n0.52\n2024-01-01\n2024-01-31\n" | npm start
```

```powershell
# PowerShell
"25","0.52","2024-01-01","2024-01-31" | npm start
```

If PowerShell says "running scripts is disabled on this system", use `npm.cmd start` instead of `npm start`, or start the program directly with `node src/main.js` (after `npm install`). Both do the same thing.

## Date formats

- Two formats are accepted: `YYYY-MM-DD` and `DD/MM/YYYY`.
- Dates are parsed with luxon `DateTime.fromFormat` using `yyyy-MM-dd` and `dd/MM/yyyy`. The date must be a real calendar date (`2023-02-30` is invalid, `2024-02-29` is valid) and must have exactly that shape: two-digit day and month, four-digit year, no time and no spaces around it.
- After parsing, every date is stored as `YYYY-MM-DD` text. Text in this format sorts in date order, so the VAT change date check and the Bonus 1 range check compare the strings directly.
- The same parsing is used for shipment dates and for the Bonus 1 start and end dates.

## Validation and decisions

Each rejected record gets one error code. The checks run in this order and the first problem found is reported:

1. `DUPLICATE_ID`: the id appeared earlier in the file (exact, case-sensitive comparison). Only the first occurrence counts, even if that record was invalid.
2. `MISSING_FIELD`: a field is missing or `null`. If the id is missing, `ShipmentID` is left empty. A record that is not an object (for example `null`) is also `MISSING_FIELD`.
3. `UNKNOWN_TYPE`: type is not GASOLINE, DIESEL or LPG after trimming and ignoring case. A type that is not text is also unknown.
4. `UNKNOWN_CLIENT`: client is not PRIVATE or EXEMPT, with the same rules as type.
5. `INVALID_DATE`: the date is not a real date in one of the two formats.
6. `INVALID_VALUE`: volume, distance or basePrice is not a JSON number (for example `"5000"` as text), volume is 0 or negative, or distance or basePrice is negative.

Other decisions:

- An id that is present but empty (`""`) is not missing, so the record is calculated.
- **Task 2 input**: a value is accepted if big.js can read it as a number and it is 0 or more (for example `25`, `0.52`, `.5`, `1e2`). Otherwise an error is shown and the question is asked again. Spaces around the value are ignored.
- **Bonus 1 input**: an invalid date asks for the same date again. If the end date is before the start date, only the end date is asked again. Start and end on the same day is allowed (both dates are included).
- **Bonus 1 ties**: if two deliveries have the same highest GrandTotal, the first one in the file is used.
- If the input ends before a valid answer is given, the program stops with an error. Files from the parts already done are written before the questions are asked.

## AI usage

I used Claude Code (Opus 5.5) for these tasks:

- README generation
- Which packages to choose
- Help with luxon and Big.js package docs
- Project structure
- config.js file content
- Checking the work by the requirements
- Asking for ways to make the code more readable
- Help with understanding the task requirements correctly
- Checking results if they are correct (AI creates script with different packages, logic and by hand)
- Filling shipments.json with all kind of data
- Some parts for debugging
