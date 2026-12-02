# Cash Prize Destination Change - To Savings Account

## Change Summary

✅ **Cash rewards from the roulette wheel now go to the savings account instead of checking**

### Why This Matters

**Before**: Cash prizes → Checking account
- ❌ Creates variance between checking balance and ledger entries
- ❌ Users must manually reconcile the difference
- ❌ Additional ledger entries required
- ❌ Breaks natural game flow

**After**: Cash prizes → Savings account  
- ✅ No impact on checking account
- ✅ No need for ledger reconciliation
- ✅ No additional ledger entries
- ✅ Natural game flow: earned money goes to savings
- ✅ Cleaner transaction history

### How It Works

When a player spins the roulette wheel and wins cash:
1. Cash is added directly to savings account
2. No impact to checking account balance
3. Log entry notes: "🎁 Reward wheel: $500 (to savings)"
4. Player can review their savings and decide to transfer to checking if needed
5. No ledger reconciliation required

### Technical Changes

**File**: `server/src/game/logic/reward.service.ts`

**Method**: `applyPrizeToState()`

```typescript
// BEFORE: Added to checking
if ((prize as any).kind === 'cash') {
  check = this.round2(check + Number((prize as any).value || 0));
  logs.push({ ... msg: `🎁 Reward wheel: ${label}` });
}

// AFTER: Added to savings
if ((prize as any).kind === 'cash') {
  savings = this.round2(savings + Number((prize as any).value || 0));
  logs.push({ ... msg: `🎁 Reward wheel: ${label} (to savings)` });
}
```

### Impact

| Scenario | Before | After |
|----------|--------|-------|
| Win $500 cash | Checking +$500, Ledger variance | Savings +$500, No variance |
| Win $250 (fallback bonus) | Checking +$250, Ledger variance | Savings +$250, No variance |
| Ledger reconciliation needed? | Yes | No |
| Player workflow | More complex | Simpler |

### Example Player Experience

**Before this change:**
1. Player spins wheel → Wins $500 cash
2. Checking balance increases to $5,500
3. Player opens Ledger tab → Sees mismatch with entries
4. Must manually add ledger entry for $500
5. Eventually reconciles and moves money to savings

**After this change:**
1. Player spins wheel → Wins $500 cash  
2. Savings increases to $5,500
3. Checking stays the same
4. No ledger variance!
5. Player can optionally transfer from savings to checking if needed

### Game Flow Benefits

This aligns perfectly with how the game naturally works:
- Paychecks go to checking
- Savings is for accumulated wealth
- Prize money (unexpected income) naturally goes to savings
- No manual reconciliation needed

### Build Status

✅ Server build: Success
✅ Client build: Success
✅ No TypeScript errors
✅ Backward compatible

### Testing

To verify this change works:
1. Spin the roulette wheel and win a cash prize
2. Check the savings account → Should increase
3. Check the checking account → Should stay the same
4. Review logs → Should show "(to savings)" note
5. No ledger variance!

### Deployment

This is a safe change:
- ✅ Improves user experience
- ✅ Simplifies game flow
- ✅ Reduces ledger variance issues
- ✅ No breaking changes
- ✅ No data migration needed

---

**Status**: ✅ READY FOR DEPLOYMENT
