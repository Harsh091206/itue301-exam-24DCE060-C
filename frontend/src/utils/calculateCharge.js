/**
 * Shared parcel pricing rule (matches backend/utils/calculateCharge.js):
 * charge = 50 + 20 * weightKg; multiplied by 1.5 for express; rounded to nearest rupee.
 */
export function calculateCharge(weightKg, serviceType = 'standard') {
  const numericWeight = Number(weightKg);
  if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
    return 0;
  }
  const base = 50 + 20 * numericWeight;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}
