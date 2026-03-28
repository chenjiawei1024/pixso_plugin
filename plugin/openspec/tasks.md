# OpenSpec Tasks: Refactor Pixso Plugin Communication Architecture

## Task List

### Task 1: Analyze Current Code Structure
- [x] Examine existing `main.ts` for Pixso communication logic
- [x] Review `ui/MainApp.tsx` for UI logic and message handling
- [x] Inspect existing PixsoPlugin class in `src/plugins/pixso.ts`
- [x] Identify communication patterns and dependencies

### Task 2: Design New Architecture
- [x] Define the structure for improved PixsoPlugin in main.ts
- [x] Determine communication interface between UI and main thread
- [x] Plan separation of concerns between UI and main thread logic

### Task 3: Implement Enhanced PixsoPlugin in main.ts
- [ ] Create a comprehensive PixsoPlugin class with full Pixso API access
- [ ] Implement all existing message handling logic in main.ts
- [ ] Add proper error handling and type safety
- [ ] Verify all Pixso API functions work as expected

### Task 4: Refactor UI Component
- [ ] Modify `ui/MainApp.tsx` to use main thread APIs instead of direct message passing
- [ ] Update component event handlers to call main thread methods
- [ ] Remove direct Pixso communication from UI component
- [ ] Keep UI-specific logic intact

### Task 5: Test and Validate
- [ ] Ensure all existing functionality works properly
- [ ] Verify UI/UX behavior remains unchanged
- [ ] Test message passing between main thread and UI
- [ ] Validate Pixso API functions are working correctly

### Task 6: Documentation and Cleanup
- [ ] Update comments and documentation
- [ ] Remove any duplicate or redundant code
- [ ] Ensure type safety is maintained throughout
- [ ] Verify code follows project development standards

## Detailed Implementation Plan

### Phase 1: Analysis (Completed)
Current structure:
- `main.ts` - Contains Pixso communication logic as required
- `ui/MainApp.tsx` - Uses PixsoPlugin class for communication
- `src/plugins/pixso.ts` - UI-facing communication wrapper

### Phase 2: New Implementation (In Progress)
The goal is to make `main.ts` the hub for all Pixso API interactions, while keeping `ui/MainApp.tsx` as only UI logic.

### Phase 3: Migration
- Refactor message handling to belong to `main.ts` only
- Keep UI interaction in `ui/MainApp.tsx`
- Ensure all existing features work as before

## Dependencies
- TypeScript 5.5
- React 19.2.0
- Pixso Plugin CLI standard implementation

## Success Metrics
- All Pixso plugin functionality preserved
- Proper compartmentalization of concerns
- No breaking changes to UI behavior
- All existing tests pass