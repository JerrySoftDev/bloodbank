# Blood Return Request Flow Fix

## Problem Identified
The UI allows editing of already returned blood requests because there's a mismatch between the data source and the UI logic for determining if a request has already been returned.

## Root Cause
1. **Data Source Mismatch**: The main query (`PR_Trans_FetchIssueforreturn`) includes return status fields (`ReturnHandOverToName`, `ReturnRemarks`), but the detailed component query (`PR_Trans_FetchIssueForReturnDetailsById`) does NOT include these fields.

2. **UI Logic Problem**: The `BloodReturnSearchTable` component tries to determine if an item is already returned using `!!item.ReturnHandOverToName`, but this field is not available in the component details data.

## Solution

### 1. New Stored Procedure Created
**File**: `scripts/sp/PR_Trans_FetchIssueForReturnDetailsById_WithReturnStatus.sql`

This new stored procedure includes the return status information by joining with the return tables:
- `ReturnHandOverToName` - indicates if the item has been returned
- `ReturnRemarks` - contains the return remarks
- Maintains all existing functionality

### 2. Backend API Update Required
The backend API endpoint `IssueReturnResponseDetail` needs to be updated to use the new stored procedure:

**Current**: `PR_Trans_FetchIssueForReturnDetailsById`
**New**: `PR_Trans_FetchIssueForReturnDetailsById_WithReturnStatus`

### 3. Frontend Logic (Already Correct)
The frontend logic in `BloodReturnSearchTable.js` is already correctly implemented:
- Lines 63-78: Properly determines `isAlreadyReturned` status
- Lines 228-229: Disables checkbox for already returned items
- Lines 236-237: Disables remarks input for already returned items

## Implementation Steps

### Step 1: Deploy New Stored Procedure
Run the new stored procedure script on the database:
```sql
-- Execute: scripts/sp/PR_Trans_FetchIssueForReturnDetailsById_WithReturnStatus.sql
```

### Step 2: Update Backend API
Update the backend service to call the new stored procedure instead of the old one.

### Step 3: Test the Fix
1. Create a blood return request
2. Submit the return request (this should set `ReturnHandOverToName`)
3. Try to edit the same request - it should now be disabled

## Verification
After implementing the fix:
- Already returned items should have disabled checkboxes
- Already returned items should have disabled remarks input
- The UI should clearly indicate which items cannot be edited

## Files Modified
- ✅ `scripts/sp/PR_Trans_FetchIssueForReturnDetailsById_WithReturnStatus.sql` (NEW)
- ⏳ Backend API endpoint (needs update)
- ✅ Frontend logic (already correct)

## Database Schema Reference
The fix relies on these key tables:
- `O_TransfusionOrderReturn` - Contains return header information
- `d_TransfusionOrderReturn` - Contains return detail information
- `d_transfustionOrderIssueDetails` - Contains issued component details
