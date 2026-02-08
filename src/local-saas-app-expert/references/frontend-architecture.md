# Frontend Architecture Guide

Best practices for building React frontends in local SaaS applications.

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── ui/           # Base UI components (buttons, inputs, cards)
│   │   ├── layout/       # Layout components (header, sidebar, footer)
│   │   └── features/     # Feature-specific components
│   ├── pages/            # Page components
│   ├── services/         # API service layer
│   │   └── api.ts        # API client configuration
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript types (CRITICAL: centralized type definitions)
│   │   └── index.ts      # Main type exports
│   ├── utils/            # Utility functions
│   ├── App.tsx           # Main app component
│   ├── App.css           # App-specific styles (MUST clean Vite defaults!)
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles (Tailwind v4: @import + @theme)
├── public/               # Static assets
├── index.html            # HTML entry
├── vite.config.ts        # Vite config (includes @tailwindcss/vite plugin)
├── tsconfig.json         # TypeScript configuration
└── package.json
```

## TypeScript Type Management

**CRITICAL BEST PRACTICE**: Always centralize shared types in `src/types/index.ts`

### Why Centralized Types?

❌ **AVOID** defining types in component files and importing across components:
```tsx
// ❌ BAD: VideoPlayer.tsx
export interface VideoEffect { ... }

// ❌ BAD: EffectsPanel.tsx
import { VideoEffect } from './VideoPlayer'; // Can cause module resolution issues!
```

✅ **CORRECT** approach - centralized type definitions:
```tsx
// ✅ GOOD: types/index.ts
export interface VideoEffect {
  type: string;
  name: string;
  value: number | string;
}

export interface VideoProject {
  id: number;
  name: string;
  // ... other fields
}

// ✅ GOOD: VideoPlayer.tsx — MUST use `import type`
import type { VideoEffect } from '../types';

// ✅ GOOD: EffectsPanel.tsx — MUST use `import type`
import type { VideoEffect } from '../types';
```

### CRITICAL: Always Use `import type` for Interfaces/Types

Modern Vite templates set `verbatimModuleSyntax: true` in tsconfig. This requires type-only imports to use `import type`, otherwise you get a runtime error:
```
SyntaxError: The requested module does not provide an export named 'X'
```

```tsx
// ❌ BAD: causes runtime error with verbatimModuleSyntax
import { VideoEffect } from '../types';

// ✅ GOOD: properly marked as type-only import
import type { VideoEffect } from '../types';

// ✅ GOOD: inline type qualifier for mixed imports
import { someFunction, type SomeType } from '../utils';
```

### Type File Structure

**Basic Structure** (`types/index.ts`):
```typescript
// Domain Types
export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Project {
  id: number;
  name: string;
  created_at: string;
}

// Component Props Types (if shared)
export interface VideoEffect {
  type: string;
  name: string;
  value: number | string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

// Form Types
export interface CreateProjectData {
  name: string;
  description?: string;
}
```

**Advanced Structure** (for larger projects):
```
types/
├── index.ts           # Main exports
├── api.ts             # API-related types
├── models.ts          # Domain models
├── components.ts      # Component prop types
└── utils.ts           # Utility types
```

### Type Import Rules

1. **ALWAYS** use `import type` for interfaces and type aliases
2. **Component files**: Import types from `../types` or `../../types`
3. **Service files**: Import types from `../types`
4. **Never**: Import types from other component files
5. **Always**: Export types from `types/index.ts` for reuse

Example:
```tsx
// src/components/VideoEditor/Player.tsx
import type { VideoEffect } from '../../types';

// src/services/api.ts
import type { VideoProject, VideoClip } from '../types';

// src/App.tsx
import type { VideoEffect } from './types';
```

## Component Organization

### Base UI Components (`components/ui/`)

```tsx
// components/ui/Button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '',
  ...props 
}: ButtonProps) {
  const baseClasses = 'transition-opacity disabled:opacity-50';
  const variantClasses = {
    primary: 'bg-primary text-primary-foreground hover:opacity-80',
    secondary: 'bg-secondary text-secondary-foreground border border-border hover:bg-muted',
    ghost: 'hover:bg-muted'
  };
  const sizeClasses = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-6 py-2',
    lg: 'px-8 py-3 text-lg'
  };

  return (
    <button 
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

```tsx
// components/ui/Input.tsx
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm text-muted-foreground">{label}</label>}
      <input
        className={`input w-full ${error ? 'border-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
```

### Feature Components (`components/features/`)

```tsx
// components/features/ItemList.tsx
import { useState, useEffect } from 'react';
import { itemsAPI } from '@/services/api';
import type { Item } from '@/types';
import { Button } from '@/components/ui/Button';
import { ItemCard } from './ItemCard';

export function ItemList() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const response = await itemsAPI.getAll();
      setItems(response.data);
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await itemsAPI.delete(id);
      setItems(items.filter(item => item.id !== id));
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-4">
      {items.map(item => (
        <ItemCard 
          key={item.id} 
          item={item} 
          onDelete={() => handleDelete(item.id)} 
        />
      ))}
    </div>
  );
}
```

## Custom Hooks

### Data Fetching Hook

```tsx
// hooks/useItems.ts
import { useState, useEffect } from 'react';
import { itemsAPI } from '@/services/api';
import type { Item } from '@/types';

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const response = await itemsAPI.getAll();
      setItems(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load items');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (data: Omit<Item, 'id'>) => {
    try {
      const response = await itemsAPI.create(data);
      setItems([response.data, ...items]);
      return response.data;
    } catch (err) {
      setError('Failed to create item');
      throw err;
    }
  };

  const updateItem = async (id: number, data: Partial<Item>) => {
    try {
      const response = await itemsAPI.update(id, data);
      setItems(items.map(item => item.id === id ? response.data : item));
      return response.data;
    } catch (err) {
      setError('Failed to update item');
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    try {
      await itemsAPI.delete(id);
      setItems(items.filter(item => item.id !== id));
    } catch (err) {
      setError('Failed to delete item');
      throw err;
    }
  };

  return {
    items,
    loading,
    error,
    loadItems,
    createItem,
    updateItem,
    deleteItem
  };
}
```

### Form Hook

```tsx
// hooks/useForm.ts
import { useState, ChangeEvent, FormEvent } from 'react';

interface UseFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => void | Promise<void>;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
}

export function useForm<T extends Record<string, any>>({
  initialValues,
  onSubmit,
  validate
}: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name as keyof T]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validate
    if (validate) {
      const validationErrors = validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
    }

    // Submit
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      setValues(initialValues); // Reset form
      setErrors({});
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
  };

  return {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    reset
  };
}
```

Usage:
```tsx
function CreateItemForm() {
  const { createItem } = useItems();
  
  const { values, errors, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: { title: '', description: '' },
    onSubmit: async (values) => {
      await createItem(values);
    },
    validate: (values) => {
      const errors: any = {};
      if (!values.title.trim()) errors.title = 'Title is required';
      return errors;
    }
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        name="title"
        value={values.title}
        onChange={handleChange}
        label="Title"
        error={errors.title}
        placeholder="Enter title"
      />
      <Input
        name="description"
        value={values.description}
        onChange={handleChange}
        label="Description"
        placeholder="Enter description"
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create Item'}
      </Button>
    </form>
  );
}
```

## State Management

### Local State (useState)

Use for component-specific state:
```tsx
const [isOpen, setIsOpen] = useState(false);
const [count, setCount] = useState(0);
```

### Context API for Global State

```tsx
// contexts/AppContext.tsx
import { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  return (
    <AppContext.Provider value={{ user, setUser, theme, setTheme }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
```

Usage:
```tsx
// main.tsx
import { AppProvider } from './contexts/AppContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppProvider>
    <App />
  </AppProvider>
);

// In components
function Header() {
  const { theme, setTheme } = useApp();
  return <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
    Toggle Theme
  </button>;
}
```

## Routing (Optional)

For multi-page apps, use React Router:

```bash
pnpm install react-router-dom
```

```tsx
// App.tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ItemsPage } from './pages/ItemsPage';
import { ItemDetailPage } from './pages/ItemDetailPage';

function App() {
  return (
    <BrowserRouter>
      <nav className="border-b border-border p-4">
        <div className="container mx-auto flex gap-4">
          <Link to="/" className="hover:text-muted-foreground">Home</Link>
          <Link to="/items" className="hover:text-muted-foreground">Items</Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Error Handling

### Error Boundary

```tsx
// components/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-semibold mb-2">Something went wrong</h1>
            <p className="text-muted-foreground mb-4">
              {this.state.error?.message}
            </p>
            <button 
              onClick={() => this.setState({ hasError: false })}
              className="btn"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

Usage:
```tsx
// main.tsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

## Performance Optimization

### Memoization

```tsx
import { useMemo, useCallback } from 'react';

function ItemList({ items }: { items: Item[] }) {
  // Memoize expensive computations
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [items]);

  // Memoize callback functions
  const handleClick = useCallback((id: number) => {
    console.log('Clicked:', id);
  }, []);

  return (
    <div>
      {sortedItems.map(item => (
        <ItemCard key={item.id} item={item} onClick={handleClick} />
      ))}
    </div>
  );
}
```

### Lazy Loading

```tsx
import { lazy, Suspense } from 'react';

const ItemDetailPage = lazy(() => import('./pages/ItemDetailPage'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ItemDetailPage />
    </Suspense>
  );
}
```

## Testing

### Component Tests (Vitest + React Testing Library)

```bash
pnpm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

```tsx
// components/Button.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies variant classes', () => {
    render(<Button variant="secondary">Click me</Button>);
    const button = screen.getByText('Click me');
    expect(button.className).toContain('bg-secondary');
  });
});
```

## Accessibility

```tsx
// Accessible form
<form onSubmit={handleSubmit} aria-label="Create item form">
  <label htmlFor="title">Title</label>
  <input 
    id="title" 
    name="title"
    aria-required="true"
    aria-invalid={!!errors.title}
    aria-describedby={errors.title ? 'title-error' : undefined}
  />
  {errors.title && <span id="title-error" role="alert">{errors.title}</span>}
</form>

// Accessible modal
<div role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <h2 id="modal-title">Modal Title</h2>
  {/* content */}
</div>

// Accessible loading state
<div role="status" aria-live="polite" aria-busy={loading}>
  {loading ? 'Loading...' : 'Content loaded'}
</div>
```

## Video & Canvas in React (Avoid Black Screen / Static Frame)

When the UI shows video by drawing to a **canvas** (e.g. hidden `<video>` + `<canvas>` for filters):

### First-Frame / Black Screen

- Do **not** rely on a single event (e.g. only `canplay`) to draw the first frame; timing can miss. **Use multiple events** to schedule the first draw: `loadeddata`, `loadedmetadata`, `canplay`, `canplaythrough`. Also if `video.readyState >= 2` when the effect runs, draw immediately.
- Schedule the first draw with `requestAnimationFrame` + a short `setTimeout` (e.g. 50ms) so `video.videoWidth` / `video.videoHeight` are ready before `drawImage`.
- Use `preload="auto"` on `<video>` so the first frame is available sooner.

### Blob URLs and crossOrigin

- When `src` is a **blob URL** (`URL.createObjectURL(file)`), do **not** set `crossOrigin="anonymous"` on `<video>`; it can prevent loading or events in some browsers. Only set `crossOrigin` when loading from another origin (e.g. CDN).

### Playback Loop (requestAnimationFrame)

- The effect that adds `play` / `seeked` (and starts the canvas animation loop) must **depend on the same prop used as `key`** on the video element (see next section). Otherwise after changing the video (new `key`), the new `<video>` never gets the listeners and the canvas does not update during play.

---

## useEffect + key() Dependency Rule (Refs and Event Listeners)

When a **DOM element has `key={someProp}`** (e.g. `<video key={videoUrl} ref={videoRef} />`), changing that prop causes React to **unmount the old element and mount a new one**. The ref then points to the **new** element.

**Rule:** Any **useEffect that attaches event listeners (or other ref-based setup) to that element** must **include the same prop in its dependency array**. Otherwise:

- The effect ran once for the old element; cleanup ran when the old element was unmounted.
- The effect does **not** re-run when only the `key` (and thus the ref target) changes, because that prop was not a dependency.
- The **new** element never gets the listeners → e.g. play works (another effect calls `.play()` on the new ref) but the canvas never receives `play` and the animation loop never starts.

**Correct pattern:**

```tsx
// Element recreated when videoUrl changes
<video key={videoUrl} ref={videoRef} src={videoUrl} />

// Effect must depend on videoUrl so it re-runs for the new <video>
useEffect(() => {
  if (!videoUrl || !videoRef.current) return;
  const video = videoRef.current;
  video.addEventListener('play', handlePlay);
  return () => video.removeEventListener('play', handlePlay);
}, [effects, videoUrl]); // videoUrl required
```

**Summary:** If you use `key={x}` on a ref-backed element, every effect that uses that ref for addEventListener/setup must list `x` in its dependency array.

## References

- [React Documentation](https://react.dev)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev)
- [React Router](https://reactrouter.com/)
- [React Testing Library](https://testing-library.com/react)
