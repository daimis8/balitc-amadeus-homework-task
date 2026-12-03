export const OUTPUTDIR = "output";
export const INPUT_FILES = Object({
  shipments: "shipments.json",
  payments: "payments.json",
});
export const OUTPUT_FILES = Object({
  task1FileName: "task1.csv",
  task2FileName: "task2.csv",
  bonus1FileName: "bonus1.csv",
  bonus2FileName: "bonus2.csv",
});
export const ERROR_FILE = "errors.csv";
export const AUTHOR = "Daimonas_Jocys";

export const DEFAULT_RATES = Object({
  deliveryPricePerKm: "1.80",
  smallLoad: {
    belowLitres: "1000",
    fee: "150.00",
  },
  discounts: [
    { overLitres: "20000", rate: "0.10" },
    { overLitres: "5000", rate: "0.05" },
  ],
  excisePerLitre: {
    GASOLINE: "0.47",
    DIESEL: "0.33",
    LPG: "0.18",
  },
  vat: {
    EXEMPT: "0",
    privateBefore: "0.21",
    privateFrom: "0.23",
    changeDate: "2024-01-01",
  },
});

export const DATE_FORMATS = ["yyyy-MM-dd", "dd/MM/yyyy"];

export const PRICE_HEADER = [
  "ShipmentID",
  "NetFuelPrice",
  "LogisticsCost",
  "TotalTax",
  "GrandTotal",
];

export const BONUS1_HEADER = ["ShipmentCount", "MostExpensiveID", "TotalVAT"];
