import { roundMoney } from "./money.js";
import Big from "big.js";

export function priceDelivery(shipment, rates) {
  const volume = Big(shipment.volume);

  const volumeDiscount = rates.discounts.find((d) => volume.gt(d.overLitres));
  const volumeDiscountRate = volumeDiscount ? volumeDiscount.rate : Big(0);

  const netFuelPrice = roundMoney(
    volume
      .times(shipment.basePrice)
      .times(Big(1).minus(Big(volumeDiscountRate))),
  );

  const smallLoadFee = roundMoney(
    volume.lt(rates.smallLoad.belowLitres) ? rates.smallLoad.fee : Big(0),
  );
  const distance = Big(shipment.distance);
  const logisticsCost = roundMoney(
    distance.times(rates.deliveryPricePerKm).plus(smallLoadFee),
  );

  const excise = roundMoney(volume.times(rates.excisePerLitre[shipment.type]));

  const VATRate = VATRateCalculation(shipment.client, shipment.date, rates);

  const VAT = roundMoney(
    netFuelPrice.plus(logisticsCost).plus(excise).times(VATRate),
  );

  const totalTax = roundMoney(excise.plus(VAT));

  const grandTotal = netFuelPrice.plus(logisticsCost).plus(totalTax);

  return { netFuelPrice, logisticsCost, excise, VAT, totalTax, grandTotal };
}

function VATRateCalculation(client, date, rates) {
  if (client === "EXEMPT") {
    return rates.vat.EXEMPT;
  }

  return date < rates.vat.changeDate
    ? rates.vat.privateBefore
    : rates.vat.privateFrom;
}
