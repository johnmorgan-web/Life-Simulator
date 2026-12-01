# Quick Reference: Key Code Changes

## 1. Market Service - advanceMarketPrices() Signature Change

**Before:**
```typescript
advanceMarketPrices(currentPrices: any, year: number, month: number, overrides?: any): Record<string, number>
```

**After:**
```typescript
advanceMarketPrices(
  currentPrices: any,
  year: number,
  month: number,
  overrides?: any,
  assetSpecificShocks?: Record<string, number>,
  recoveryBoost: number = 0,
): Record<string, number>
```

## 2. Market Service - Asset-Specific Shock Logic

**New logic inside advanceMarketPrices loop:**
```typescript
// Get asset-specific shock if available, otherwise use global shock
const assetShock = assetSpecificShocks && assetSpecificShocks[asset.ticker] !== undefined
  ? Number(assetSpecificShocks[asset.ticker])
  : shock;

// Apply recovery boost if market is recovering from an event
const totalShock = assetShock + recoveryBoost;

const monthlyMove = (asset.drift - driftPenalty) + (noise * asset.volatility * volatilityMultiplier) + totalShock;
```

## 3. Market Service - Recovery State Derivation

**Updated deriveStockEconomyOverridesForMonth() return:**
```typescript
return {
  economyOverrides: {
    ...baseEconomy,
    nextMonthStockShock: mergedShock,
  },
  appliedShock: mergedShock,
  assetSpecificShocks,        // NEW
  recoveryBoost,              // NEW
};
```

**New logic:**
```typescript
// Get asset-specific shocks from the event
if ((activeHistoricalEvent as any).assetSpecificShocks) {
  assetSpecificShocks = (activeHistoricalEvent as any).assetSpecificShocks;
}
```

## 4. Game Controller - Calling advanceMarketPrices()

**Before:**
```typescript
const nextMarketPrices = this.marketService.advanceMarketPrices(
  previousMarketPrices,
  nextYear,
  nextMonth,
  mergedEconomy.economyOverrides,
);
```

**After:**
```typescript
const nextMarketPrices = this.marketService.advanceMarketPrices(
  previousMarketPrices,
  nextYear,
  nextMonth,
  mergedEconomy.economyOverrides,
  mergedEconomy.assetSpecificShocks,
  mergedEconomy.recoveryBoost,
);
```

## 5. Game Controller - Recovery State Calculation

**New code in advanceStockMarket():**
```typescript
// Calculate new recovery state
let nextMarketRecoveryMonthsRemaining = Number(stateSnapshot?.marketRecoveryMonthsRemaining || 0);
const activeEvent = stateSnapshot?.historicalEconomicEvent;
const isEventEnding = activeEvent && Number(activeEvent.monthsRemaining || 0) === 1;

if (isEventEnding) {
  nextMarketRecoveryMonthsRemaining = 3;
} else if (nextMarketRecoveryMonthsRemaining > 0) {
  nextMarketRecoveryMonthsRemaining = Math.max(0, nextMarketRecoveryMonthsRemaining - 1);
}
```

**Return value includes:**
```typescript
marketRecoveryMonthsRemaining: nextMarketRecoveryMonthsRemaining,
```

## 6. Historical Events - Asset-Specific Shocks Example (Dot-Com Bust)

**Type Definition:**
```typescript
type AssetImpactMap = Record<string, number>;
```

**Example in Event:**
```typescript
assetSpecificShocks: {
  NVDA: -0.22,  // Tech hit hardest
  AAPL: -0.18,
  MSFT: -0.15,
  GOOGL: -0.17,
  META: -0.19,
  NFLX: -0.16,
  RBLX: -0.21,
  EA: -0.18,
  TSLA: -0.14,
  SBUX: -0.08,  // Defensive hit less
  MCD: -0.06,
  WMT: -0.05,
  DIS: -0.10,
  KO: -0.03,    // Most defensive, least impact
  JPM: -0.12,
  XOM: -0.07,
  NKE: -0.07,
  MAT: -0.08,
  HAS: -0.08,
  VTI: -0.08,
  SPY: -0.08,
  QQQ: -0.18,
  DIA: -0.07,
}
```

## 7. GameContext - Initial State Addition

```typescript
marketRecoveryMonthsRemaining: 0,
```

## 8. GameContext - Normalization Addition

```typescript
marketRecoveryMonthsRemaining: Math.max(0, Number(data.marketRecoveryMonthsRemaining ?? 0)),
```

## 9. GameContext - Reducer Update

```typescript
marketRecoveryMonthsRemaining: Math.max(0, Number(stockMarketOverride.marketRecoveryMonthsRemaining || 0)),
```

## 10. GameState Type Addition

```typescript
export interface GameState {
  // ... existing fields ...
  marketRecoveryMonthsRemaining: number;
  // ... other fields ...
}
```

---

## Summary of Changes by Component

| Component | Change | Impact |
|-----------|--------|--------|
| Market Service | Added asset-specific shock parameter and recovery boost to advanceMarketPrices() | Individual assets respond differently to events |
| Market Service | Enhanced deriveStockEconomyOverridesForMonth() to return shocks and recovery boost | Server can determine which phase market is in |
| Game Controller | Passes new parameters to market advancement | Asset-specific logic is applied each month |
| Game Controller | Calculates recovery state transitions | Recovery phase starts when event ends |
| Game State Type | Added marketRecoveryMonthsRemaining field | Recovery state is tracked across sessions |
| GameContext | Added recovery state to initial/normalized state | Client properly manages recovery counter |
| GameContext | Updated PROCESS_MONTH reducer | Recovery state persists through gameplay |
| Historical Events | Added assetSpecificShocks to 5 major events | Realistic event impacts based on asset type |

---

## Verification Steps

1. **Check Event Structure:**
   ```bash
   grep -n "assetSpecificShocks" client/src/constants/historicalEconomicEvents.constants.ts
   ```
   Should show 5 events with shock mappings

2. **Verify Market Service:**
   ```bash
   grep -n "assetSpecificShocks\|recoveryBoost" server/src/game/logic/market.service.ts
   ```
   Should show parameters in function signature and usage in loop

3. **Check Game Controller:**
   ```bash
   grep -n "isEventEnding\|marketRecoveryMonthsRemaining" server/src/game/game.controller.ts
   ```
   Should show recovery state calculation and return

4. **Verify GameContext:**
   ```bash
   grep -n "marketRecoveryMonthsRemaining" client/src/context/GameContext.tsx
   ```
   Should show 3 occurrences: initial state, normalization, reducer update
