# OpenSpec Design: Refactor Pixso Plugin Communication Architecture

## 1. Architectural Overview

The refactored architecture maintains the Pixso Plugin CLI standard where:
- All Pixso plugin API calls occur in `main.ts`
- UI logic remains in `ui/MainApp.tsx`
- Communication happens through standardized message passing
- A clean separation of concerns is established

## 2. Design Principles

### 2.1 Separation of Concerns
- **Main Thread (`main.ts`)**:
  - All Pixso API interactions
  - Message handling and processing
  - Data transformation for UI
  - Plugin lifecycle management

- **UI Thread (`ui/MainApp.tsx`)**:
  - UI rendering and state management
  - User interaction handling
  - Event delegation to main thread
  - Display logic

### 2.2 Communication Pattern
The communication follows Pixso Plugin CLI standards:
```
UI → main.ts: postMessage()
main.ts → UI: pixso.ui.postMessage()
```

## 3. Detailed Design

### 3.1 PixsoPlugin Class Enhancement
The `PixsoPlugin` class will be reimplemented in `main.ts` to leverage full Pixso API capabilities:

```typescript
class PixsoPlugin {
  // Handles all Pixso plugin interactions
  static createRectangle(): RectangleNode
  static getCurrentPage(): PageNode
  static getSelectedNodes(): SceneNode[]
  static exportNode(node: SceneNode): Promise<ArrayBuffer | string>
  static postMessage(message: PixsoMessage): void
  static onMessage(callback: (message: PixsoMessage) => void): void
}
```

### 3.2 Message Flow
1. **UI Event Triggered** → UI calls main thread method
2. **Main Thread Processes** → main.ts executes Pixso API calls
3. **Data Returned** → Results sent back to UI
4. **UI Updates** → UI renders new state

### 3.3 Key Components

#### 3.3.1 Enhanced PixsoPlugin in main.ts
```typescript
// This will replace current implementation in main.ts
class PixsoPlugin {
  static onmessage: (msg: PixsoMessage) => void = (msg) => {
    // Process all Pixso messages here
  }

  // Pixso API methods (used in main.ts context)
  static createRectangle(): RectangleNode {
    return pixso.createRectangle();
  }

  static getSelectedNodes(): SceneNode[] {
    return pixso.currentPage.selection || [];
  }

  // Add other Pixso API methods as needed
}
```

#### 3.3.2 Simplified UI Component
Update `ui/MainApp.tsx` to:
- Call methods on main thread instead of directly managing messages
- Use consistent UI state management
- Keep all UI safety features intact

## 4. Technical Implementation

### 4.1 File Structure Changes
```
main.ts
├── PixsoPlugin class with Pixso API access
├── Message handlers
└── Plugin entry point logic

ui/MainApp.tsx
├── UI rendering logic (unchanged)
├── State management (unchanged)
└── Event handlers that call main thread methods

src/plugins/pixso.ts (optional - may be deprecated)
```

### 4.2 Type Safety
- Maintain `PixsoMessage` interface in `src/plugins/pixso.ts` for consistency
- Type checking between main thread and UI layer
- Use predefined message types for structured communication

### 4.3 Error Handling
- Centralized error handling in main thread
- Proper error messages sent to UI
- UI displays user-friendly error messages

## 5. Implementation Details

### 5.1 Step-by-Step Changes

#### Step 1: Create Enhanced PixsoPlugin in main.ts
- Implement comprehensive Pixso API access
- Set up robust message handling
- Move all current message processing logic

#### Step 2: Update Message Handlers in main.ts
- Move the current message handlers from `main.ts` to proper structure
- Ensure all Pixso API functions are working

#### Step 3: Update UI to Use Main Thread APIs
- Remove direct message handling from UI
- Make UI calls to main thread methods
- Maintain all UI functionality

### 5.2 UI Communication Layer
UI components will:
- Call method stubs or wrappers in main thread
- Receive structured data responses
- Update UI based on responses

## 6. Migration Strategy

### 6.1 Backward Compatibility
- Preserve all existing UI features
- Keep user experience identical
- Maintain same API contracts where applicable

### 6.2 Testing Approach
- Unit tests for main thread logic
- Integration tests for message flow
- End-to-end tests for UI behavior
- Validate Pixso API function calls work correctly

## 7. Benefits of Refactored Design

### 7.1 Developer Experience
- Clear separation of concerns
- All Pixso logic centralized in one place
- Easier to maintain and evolve
- Better debugging and error tracking

### 7.2 Code Quality
- Cleaner architecture
- Reduced code duplication
- Better type safety
- More maintainable codebase

### 7.3 Performance
- Optimal Pixso API usage in main thread
- Cleaner communication pattern
- Reduced UI thread load

## 8. Risk Mitigation

### 8.1 Technical Risks
- Pixso API functions work correctly in new context
- Message passing works reliably
- No breaking UI functionality

### 8.2 Implementation Risks
- Code duplication in migration phase
- Missing message types or handlers
- Incomplete Pixso API coverage

### 8.3 Prevention Strategies
- Comprehensive testing at each phase
- Iterative development with validation
- Preserve current functionality throughout