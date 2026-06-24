# TypeScript Rules

## Compiler Settings

- `strict: true` is always enabled in `tsconfig.json`
- `noImplicitAny: true` — never rely on implicit `any`
- `strictNullChecks: true` — always handle `null` and `undefined` explicitly

## Forbidden Patterns

```typescript
// FORBIDDEN — never use any
const data: any = fetchData();

// CORRECT — use unknown and narrow the type
const data: unknown = fetchData();
if (typeof data === 'string') { ... }
```

```typescript
// FORBIDDEN — type assertion without validation
const user = response as User;

// CORRECT — validate before asserting or use a type guard
function isUser(val: unknown): val is User {
  return typeof val === 'object' && val !== null && 'id' in val;
}
```

## Type vs Interface

Prefer `type` for component props and data shapes. Use `interface` only when declaration merging is needed.

```typescript
// Preferred
type ButtonProps = {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
};

// Only use interface when extending or merging
interface Theme extends BaseTheme {
  era2: Era2Tokens;
}
```

## Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Components | PascalCase | `TaskCard`, `StatusBar` |
| Functions / hooks | camelCase | `useTaskQueue`, `formatDate` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_QUEUE_SIZE` |
| Types / type aliases | PascalCase | `TaskStatus`, `ChatMessage` |
| Files (components) | PascalCase | `TaskCard.tsx` |
| Files (utilities) | camelCase | `formatDate.ts` |
| CSS / Tailwind config keys | kebab-case | `era-accent`, `era-bg` |

## Code Comments

- All inline comments must be written in English.
- Comments describe WHY, not WHAT. Well-named identifiers explain what.
- Do not comment obvious code.

```typescript
// FORBIDDEN — explains what, not why
// increment counter by 1
count++;

// CORRECT — explains a non-obvious constraint
// offset by 1 because Figma exports are 1-indexed
const index = figmaIndex - 1;
```
