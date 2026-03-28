# OpenSpec: Refactor Pixso Plugin Communication Architecture

## 1. Proposal Overview

This OpenSpec proposes a refactoring of the Pixso plugin communication architecture to properly separate UI logic from main thread logic. Currently, all code logic is in `ui/MainApp.tsx` but Pixso communication should be in `main.ts` according to the Pixso Plugin CLI standard.

## 2. Problem Statement

The current implementation violates the Pixso Plugin CLI standard architecture where:
1. Pixso communication (`parent.postMessage`, `pixso.ui.onmessage`, `pixso.ui.postMessage`) should be handled in `main.ts`
2. UI logic should remain in `ui/MainApp.tsx`
3. Communication between UI and main thread requires a structured approach
4. All Pixso plugin API calls should happen in `main.ts`

## 3. Solution Approach

I'll implement a proper communication layer that:
1. Moves all Pixso communication to `main.ts`
2. Creates a standardized PixsoPlugin class in `main.ts` for communication
3. Establishes a clean separation of concerns
4. Maintains the existing functionality and user experience
5. Ensures all Pixso API calls are properly encapsulated

## 4. Implementation Plan

### 4.1 Current Architecture Analysis
Based on examining the files:
- `main.ts` already has all Pixso communication logic - this is correct
- `ui/MainApp.tsx` uses `PixsoPlugin` class that sends messages via `parent.postMessage` and listens for responses via `window.addEventListener('message')`
- The `PixsoPlugin` class in `src/plugins/pixso.ts` acts as a wrapper for UI communication

### 4.2 Refactoring Steps
1. Create a proper PixsoPlugin class in `main.ts` with full Pixso API access
2. Move message handling logic from `ui/MainApp.tsx` to `main.ts`
3. Update `ui/MainApp.tsx` to use API methods from main.ts instead of direct message passing
4. Ensure current functionality is preserved
5. Leverage existing typed PixsoMessage interface

## 5. Risk Assessment

Low - This refactor only involves moving logic to where it should be according to Pixso Plugin CLI standards. All existing features will be preserved, just with better architecture.

## 6. Acceptance Criteria

- Pixso communication logic is properly moved to `main.ts`
- UI components no longer handle Pixso communication directly
- All existing UI functionality is preserved
- Communication is correctly established between main thread and UI
- A standard PixsoPlugin class is implemented in main.ts for communication
- Type safety is maintained
- No functionality is broken

## 7. Key Implementation Details

### 7.1 Major Changes
1. **main.ts** - Full Pixso API access and communication handling
2. **ui/MainApp.tsx** - Simplified UI component that calls main thread methods
3. **PixsoPlugin class** - Enhanced version in main.ts with full Pixso capabilities

### 7.2 Technical Requirements
- All Pixso plugin API calls (createRectangle, currentPage, selection, etc.) happen in main.ts
- UI-only operations stay in UI component
- Message passing between main thread and UI follows Pixso Plugin CLI standards
- Typescript interfaces maintained for type safety

## 8. Migration Plan

1. **Phase 1**: Analyze existing interactions between UI and main thread
2. **Phase 2**: Update main.ts with comprehensive PixsoPlugin implementation
3. **Phase 3**: Refactor ui/MainApp.tsx to use main thread API methods
4. **Phase 4**: Remove redundant or duplicate code
5. **Phase 5**: Test all functionality remains intact

## 9. Benefits

- Proper separation of concerns following Pixso Plugin CLI standards
- Easier maintenance and debugging
- Clearer code structure and organization
- Better scalability for future features