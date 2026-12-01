# Academy Enrollment Counter Enhancement

## Feature Summary
Added a month counter next to the progress bar in academy enrollments so students can see exactly how many months have been completed versus total required.

## Changes Made

### File: `client/src/tabs/Academy.tsx`

#### 1. Grid View Enhancement (Course Cards)
**Location:** Line ~176

**Before:**
```tsx
<div className="w-full bg-slate-100 h-2 rounded-full mb-4 overflow-hidden">
  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
</div>
```

**After:**
```tsx
<div className="w-full bg-slate-100 h-2 rounded-full mb-4 overflow-hidden">
  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
</div>
{inProgress && (
  <p className="text-[10px] text-amber-600 font-bold mb-3">Month {Math.round(state.eduProgress[e.n] || 0)} of {e.m}</p>
)}
```

**Display:** `Month X of Y` (e.g., "Month 3 of 6")

---

#### 2. Tree View Enhancement (Course Tree)
**Location:** Line ~259

**Before:**
```tsx
{inProgress && <div className="text-[10px] font-bold text-amber-600">⏳ {Math.round(progress)}% done</div>}
```

**After:**
```tsx
{inProgress && <div className="text-[10px] font-bold text-amber-600">⏳ {Math.round(progress)}% done ({Math.round((state.eduProgress[node.n] || 0))} / {node.m} months)</div>}
```

**Display:** `⏳ 50% done (3 / 6 months)`

---

## User Experience Improvements

### Before
- Students only saw a progress bar and percentage
- Unclear how many actual months remained
- Difficult to track time investment

### After
- **Grid View:** Clear "Month X of Y" counter below each course
- **Tree View:** Month counter integrated into progress line
- **Clarity:** Students understand concrete time commitment
- **Tracking:** Easy to see progress each month

## Example Display

### Grid View (Course Cards)
```
📚 Python Basics
General
$500/mo × 6 months

[████░░░░░░] (progress bar)
Month 3 of 6

(Career unlocks, etc.)
```

### Tree View (Course Tree)
```
📚 Python Basics
6mo · $500/mo · Cert
⏳ 50% done (3 / 6 months)
💼 Junior Developer $45,000/mo
(etc.)
```

## Testing

✅ Client builds successfully
✅ No TypeScript errors
✅ Academy tab loads without issues

## User Impact

This change helps 5th-grade students:
1. **Visualize time investment:** See concrete "Month X of Y" progression
2. **Track progress:** Know exactly where they are in their enrollment
3. **Plan ahead:** Understand how many months remain
4. **Build patience:** Reinforces that some things take time and consistent effort

## Responsive Design

- Works on all screen sizes
- Text is sized appropriately (text-[10px])
- Consistent with existing styling
- Color-coded (amber for in-progress)
