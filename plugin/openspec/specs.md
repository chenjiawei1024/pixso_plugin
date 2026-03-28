# OpenSpec: Pixso Plugin Communication Architecture

## 1. Specification Overview

This specification defines the refactored Pixso plugin communication architecture that properly separates UI logic from main thread logic while maintaining all existing functionality.

## 2. Architecture Requirements

### 2.1 Pixso Plugin Standards Compliance
All Pixso plugin API calls must occur in `main.ts`, following the Pixso Plugin CLI standard:
- Pixso communication via `pixso.ui.postMessage()` and `pixso.ui.onmessage`
- Pixso API methods like `pixso.createRectangle()`, `pixso.currentPage.selection`
- Pixso plugin lifecycle in main thread context

### 2.2 Separation of Concerns
- **Main Thread (`main.ts`)**: All Pixso API interactions, message handling
- **UI Thread (`ui/MainApp.tsx`)**: UI rendering, state, user events only

### 2.3 Communication Layer
- Message passing between UI and main thread via `postMessage()` and `onmessage()`
- Structured `PixsoMessage` interface for type safety
- Standardized message flow consistent with Pixso Plugin CLI

## 3. Implementation Specifications

### 3.1 PixsoPlugin Class Specification

#### 3.1.1 Location and Access
The enhanced `PixsoPlugin` class will be implemented in `main.ts` with access to full Pixso API:

```typescript
class PixsoPlugin {
  // Message handling in main thread context
  static onMessage(callback: (message: PixsoMessage) => void): void {
    pixso.ui.onmessage = callback;
  }

  // Direct Pixso API access
  static createRectangle(): RectangleNode {
    return pixso.createRectangle();
  }

  static getSelectedNodes(): SceneNode[] {
    return pixso.currentPage.selection || [];
  }

  // Other Pixso API methods as required
  static postMessage(message: PixsoMessage): void {
    pixso.ui.postMessage(message);
  }

  static exportNode(node: SceneNode): Promise<ArrayBuffer | string> {
    return node.exportAsync({ format: "PNG", quality: 1 });
  }
}
```

#### 3.1.2 Message Interface
```typescript
interface PixsoMessage {
  type: 'create-rectangles' | 'fetch-node-data' | 'generate-code' | 'response' | 'error';
  data?: any;
  error?: string;
}
```

### 3.2 File Structure Requirements

#### 3.2.1 main.ts
Should contain:
- Complete Pixso API implementation
- Message handler setup (`pixso.ui.onmessage`)
- All Pixso plugin logic
- `PixsoPlugin` class with full Pixso API access

#### 3.2.2 ui/MainApp.tsx
Should contain:
- Only UI rendering logic
- State management
- User event handling (button clicks, form changes)
- NO direct Pixso API calls
- Calls to main thread methods for Pixso interactions

#### 3.2.3 src/plugins/pixso.ts
Should maintain existing interface for UI compatibility:
```typescript
// This maintains UI-side interface
interface PixsoMessage { ... }
class PixsoPlugin { ... }
```

### 3.3 Message Flow Specification

#### 3.3.1 UI -> Main Thread
1. UI component calls a method (e.g., `fetchNodeData`)
2. This calls a main thread method via messaging
3. Main thread executes Pixso API calls
4. Results returned via `pixso.ui.postMessage()`

#### 3.3.2 Main Thread -> UI
1. Main thread processes messages via `pixso.ui.onmessage`
2. Pixso API operations executed
3. Results formatted and sent back via `pixso.ui.postMessage()`
4. UI receives and handles messages through `window.addEventListener('message')`

### 3.4 Error Handling
- Errors in main thread shall be caught and formatted
- Errors sent to UI via error messages
- UI displays user-friendly error messages

## 4. Interface Specifications

### 4.1 PixsoPlugin API
The `PixsoPlugin` class in main.ts must expose:
- `onMessage(callback: (msg) => void)` - Set up message handler
- `createRectangle()` - Create rectangle node in design
- `getSelectedNodes()` - Get selected nodes from design
- `postMessage(message: PixsoMessage)` - Send message to UI
- `exportNode(node: SceneNode)` - Export node as PNG

### 4.2 Message Contracts
All messages must be of type `PixsoMessage` and include:
- `type`: One of predefined message types
- `data`: Optional structured data for request/response
- `error`: Optional error message

## 5. Data Flow Specifications

### 5.1 Data Types
- `SceneNode`: Standard Pixso scene node
- `RectangleNode`: Pixso rectangle node type
- `PageNode`: Pixso page node

### 5.2 Data Transformation
All data transformation between main thread and UI must:
- Be type-safe using TypeScript
- Preserve data integrity
- Handle large data appropriately
- Provide clear error messages on failure

## 6. Performance Requirements

### 6.1 Message Passing
- Efficient message serialization for transfers
- Low latency between UI and main thread
- Handle asynchronous operations properly

### 6.2 API Calls
- Pixso API calls optimized for performance
- Proper resource management
- Avoid unnecessary re-renders in UI

## 7. Security Considerations

### 7.1 Message Security
- All messages validated against expected types
- Prevent unauthorized message passing
- Maintain Pixso Plugin security boundaries

### 7.2 Data Handling
- No sensitive data in messages
- Data is properly sanitized where required
- Pixso environment constraints respected

## 8. Testing Requirements

### 8.1 Unit Tests
- PixsoPlugin class functionality
- Message handling in main thread
- Pixso API method execution

### 8.2 Integration Tests
- UI-to-main thread communication
- Message passing reliability
- Error handling scenarios

### 8.3 End-to-End Tests
- Complete UI workflow testing
- Pixso interaction validation
- User experience maintenance