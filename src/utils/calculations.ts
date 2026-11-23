import { SimulatorInputs, SimulatorOutputs, RetrofitInputs, RetrofitOutputs } from '../types';
import { BASE_LEAKAGE_FACTORS, CARGO_VALUATION, CONTROL_FACTORS, HAUL_DAYS_PER_YEAR, TRIP_DISTANCE_KM } from '../constants';

/** Planning model: every factor is an editable assumption, not a measured emission rate. */
export function calculateDustLeakage(inputs: SimulatorInputs): SimulatorOutputs {
  const { cargoType, payload, truckCount, avgSpeed, windSpeed, humidity, roadDryness } = inputs;

  const baseFactor = BASE_LEAKAGE_FACTORS[cargoType] ?? 0.05;
  const speedFactor = Math.pow(avgSpeed / 40, 1.4);
  const windFactor = Math.pow(1 + windSpeed / 15, 1.2);
  const drynessFactor = roadDryness / 75;
  const humidityFactor = 100 / (humidity + 50);

  const unmitigated = baseFactor * payload * TRIP_DISTANCE_KM * speedFactor * windFactor * drynessFactor * humidityFactor;
  const beforeLeakage = Math.min(payload * 1000 * 0.05, unmitigated);

  let remaining = 1;
  if (inputs.hasCover) remaining *= CONTROL_FACTORS.cover;
  if (inputs.rearDustCurtain) remaining *= CONTROL_FACTORS.curtain;
  if (inputs.aerodynamicDiffuser) remaining *= CONTROL_FACTORS.diffuser;
  if (inputs.tailgateSeal) remaining *= CONTROL_FACTORS.seal;
  if (inputs.filterInstalled) remaining *= 1 - inputs.filterEfficiency / 100;

  const afterLeakage = beforeLeakage * remaining;
  const beforeDaily = beforeLeakage * truckCount;
  const afterDaily = afterLeakage * truckCount;
  const valuePerKg = (CARGO_VALUATION[cargoType] ?? 2000) / 1000;
  const dailySavings = (beforeDaily - afterDaily) * valuePerKg;

  return {
    totalDailyDustLeakage: Number(afterDaily.toFixed(1)),
    beforeDailyLeakage: Number(beforeDaily.toFixed(1)),
    materialLossValueINR: Math.round(afterDaily * valuePerKg),
    dustReductionPercent: Math.round((1 - remaining) * 100),
    dailySavingsINR: Math.round(dailySavings),
    annualSavingsINR: Math.round(dailySavings * HAUL_DAYS_PER_YEAR),
    beforeLeakage: Number(beforeLeakage.toFixed(2)),
    afterLeakage: Number(afterLeakage.toFixed(2)),
  };
}

export function calculateRetrofitROI(inputs: RetrofitInputs, simulatorInputs: SimulatorInputs): RetrofitOutputs {
  const { fleetSize, retrofitCostPerTruck, annualMaintenancePerTruck, tripsPerDayPerTruck, otherBenefitPerTruck } = inputs;
  const sim = calculateDustLeakage(simulatorInputs);
  const valuePerKg = (CARGO_VALUATION[simulatorInputs.cargoType] ?? 2000) / 1000;

  const annualDustSavedKg = (sim.beforeLeakage - sim.afterLeakage) * tripsPerDayPerTruck * fleetSize * HAUL_DAYS_PER_YEAR;
  const grossAnnualSavingsINR = annualDustSavedKg * valuePerKg + fleetSize * otherBenefitPerTruck;
  const totalInvestment = fleetSize * retrofitCostPerTruck;
  const annualMaintenanceTotal = fleetSize * annualMaintenancePerTruck;
  const netAnnualSavingsINR = grossAnnualSavingsINR - annualMaintenanceTotal;

  return {
    totalInvestment,
    annualMaintenanceTotal,
    annualDustSavedKg: Math.round(annualDustSavedKg),
    grossAnnualSavingsINR: Math.round(grossAnnualSavingsINR),
    netAnnualSavingsINR: Math.round(netAnnualSavingsINR),
    paybackPeriodMonths: netAnnualSavingsINR > 0 ? Number(((totalInvestment / netAnnualSavingsINR) * 12).toFixed(1)) : null,
    roiPercent: totalInvestment > 0 ? Math.round(((netAnnualSavingsINR * 5 - totalInvestment) / totalInvestment) * 100) : 0,
  };
}
