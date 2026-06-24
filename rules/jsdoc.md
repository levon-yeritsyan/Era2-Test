# JSDoc Rules

## Mandatory Coverage

JSDoc is required for:
- All exported functions
- All custom React hooks
- All utility functions in `lib/`
- All shared types in `types/`

JSDoc is optional for:
- Internal helper functions used in one place
- React components (props type already documents the interface)

## Language

All JSDoc text must be written in **English only**. This applies to descriptions, `@param` labels, `@returns` text, and `@example` comments.

## Required Tags

```typescript
/**
 * Formats a task status into a human-readable label.
 *
 * @param status - The task status value from the queue API.
 * @returns A display string for the given status.
 */
export function formatTaskStatus(status: TaskStatus): string { ... }
```

## Optional Tags

Use `@throws` when a function can throw, `@example` when usage is non-obvious.

```typescript
/**
 * Fetches the task queue from the API.
 *
 * @returns An array of tasks ordered by creation date (oldest first).
 * @throws {Error} When the network request fails or returns a non-2xx status.
 * @example
 * const tasks = await fetchTaskQueue();
 * console.log(tasks[0].status); // 'queued'
 */
export async function fetchTaskQueue(): Promise<Task[]> { ... }
```

## Custom Hook Template

```typescript
/**
 * Manages the open/close state of the status bar.
 *
 * @returns An object with `isOpen` state and `toggle` handler.
 */
export function useStatusBar(): { isOpen: boolean; toggle: () => void } {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useCallback(() => setIsOpen(o => !o), []);
  return { isOpen, toggle };
}
```

## Shared Type Template

```typescript
/**
 * Represents a single task in the generation queue.
 */
export type Task = {
  /** Unique identifier for the task. */
  id: string;
  /** Display title shown in the queue list. */
  title: string;
  /** Current processing status. */
  status: 'queued' | 'processing' | 'done' | 'error';
  /** ISO 8601 timestamp of when the task was created. */
  createdAt: string;
};
```

## What NOT to Write

```typescript
// FORBIDDEN — describes what, not why (code already shows this)
/**
 * Returns the sum of a and b.
 * @param a - first number
 * @param b - second number
 * @returns sum of a and b
 */
function add(a: number, b: number): number { return a + b; }

// FORBIDDEN — non-English text
/**
 * Возвращает статус задачи.
 */
```
