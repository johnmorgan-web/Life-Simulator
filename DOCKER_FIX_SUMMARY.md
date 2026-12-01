# Docker Build Failure Fix - Careers.tsx TypeScript Error

## Problem
Docker image builds were failing on recent merge commits (#87-#90) due to a TypeScript compilation error in `client/src/tabs/Careers.tsx` at line 703.

**Error:**
```
error TS2345: Argument of type '{ label: string; required: string | null | undefined; met: any; inProgress: boolean; }' 
is not assignable to parameter of type '{ label: string; required: string; }'.
Types of property 'required' are incompatible.
Type 'string | null | undefined' is not assignable to type 'string'.
Type 'undefined' is not assignable to type 'string'.
```

## Root Cause
The `requirements` array in Careers.tsx was being populated with `required` values that could be `null | undefined`:
- `goal.req` could be undefined
- `goal.certReq` could be undefined

However, the component expected `required` to always be a string.

## Solution
Updated the requirements array initialization to provide default empty strings when the values are null/undefined:

**File:** `client/src/tabs/Careers.tsx` (lines 558-574)

**Changes:**
```typescript
// Before
{
  label: 'Education',
  required: goal.req,  // Could be undefined
  met: !goal.req || state.credentials.includes(goal.req),
  inProgress: state.activeEdu === goal.req
}

// After
{
  label: 'Education',
  required: goal.req || '',  // Always a string
  met: !goal.req || state.credentials.includes(goal.req),
  inProgress: state.activeEdu === goal.req
}
```

Applied the same fix to both Education and Certification requirements.

## Verification
✅ Client build now succeeds
✅ Server build succeeds
✅ Docker build should now pass

## Files Modified
- `client/src/tabs/Careers.tsx` - Fixed nullable `required` field on requirements objects

## Impact
This fix resolves the TypeScript compilation error that was preventing Docker images from being built. The Docker builds for all recent commits (#87-#90) should now succeed when pushed.

## Testing
Run the full build to verify:
```bash
npm run build  # or npm run full-build for both client and server
```

Then Docker image can be built successfully:
```bash
docker build -t life-simulator:latest .
```
