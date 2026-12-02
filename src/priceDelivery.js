import { roundMoney } from "./money.js";
import { DEFAULT_RATES } from "./config.js";
import Big from "big.js";

export function priceDelivery(shipment) {
  const volume = Big(shipment.volume);

  const volumeDiscount = DEFAULT_RATES.discounts.find((d) =>
    volume.gt(d.overLitres),
  );
  const volumeDiscountRate = volumeDiscount ? volumeDiscount.rate : Big(0);

  const netFuelPrice = roundMoney(
    volume
      .times(shipment.basePrice)
      .times(Big(1).minus(Big(volumeDiscountRate))),
  );

  const smallLoadFee = roundMoney(
    volume.lt(DEFAULT_RATES.smallLoad.belowLitres)
      ? DEFAULT_RATES.smallLoad.fee
      : Big(0),
  );
  const distance = Big(shipment.distance);
  const logisticsCost = roundMoney(
    distance.times(DEFAULT_RATES.deliveryPricePerKm).plus(smallLoadFee),
  );

  const excise = roundMoney(
    volume.times(DEFAULT_RATES.excisePerLitre[shipment.type]),
  );

  const VATRate = VATRateCalculation(shipment.client, shipment.date);

  const VAT = roundMoney(
    netFuelPrice.plus(logisticsCost).plus(excise).times(VATRate),
  );

  const totalTax = roundMoney(excise.plus(VAT));

  const grandTotal = netFuelPrice.plus(logisticsCost).plus(totalTax);

  return { netFuelPrice, logisticsCost, excise, VAT, totalTax, grandTotal };
}

function VATRateCalculation(client, date) {
  if (client === "EXEMPT") {
    return DEFAULT_RATES.vat.EXEMPT;
  }

  return date < DEFAULT_RATES.vat.changeDate
    ? DEFAULT_RATES.vat.privateBefore
    : DEFAULT_RATES.vat.privateFrom;
}
