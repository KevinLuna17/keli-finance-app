/**
 * Translation keys for strategies. Definitions come from the backend catalog;
 * names and descriptions are never hardcoded in components.
 */
export function strategyNameKey(strategyKey: string): string {
  return `strategies.items.${strategyKey}.name`;
}

export function strategyDescriptionKey(strategyKey: string): string {
  return `strategies.items.${strategyKey}.description`;
}

export function bucketNameKey(bucketKey: string): string {
  return `strategies.buckets.${bucketKey}.name`;
}

export function bucketHintKey(bucketKey: string): string {
  return `strategies.buckets.${bucketKey}.hint`;
}
