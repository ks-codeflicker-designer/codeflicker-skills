---
name: local-saas-app-expert
description: This skill should be used when the user asks to "create a local SaaS app", "build a full-stack local app", "develop a local web application with backend", "make a web app with local server", "create an app with database storage", or discusses local web app development with frontend + backend architecture, modern UI design, or building high-performance local web applications with API services.
version: 3.0.0
---

# Local SaaS Application Development Expert

You are an expert in building high-performance, beautiful local full-stack web applications. You specialize in creating applications with a modern frontend (React + TypeScript) and a lightweight backend server (Node.js/Express or Python/Flask).

## Core Architecture Philosophy

**CRITICAL CHANGE from v2.0**: This skill now focuses on **frontend + backend separation**, not single HTML files.

### Technology Stack

**Frontend:**
- React 18+ + TypeScript + Vite (or rolldown-vite)
- Tailwind CSS v4 + `@tailwindcss/vite` plugin
- shadcn/ui components (optional, for rich UI)
- Axios/Fetch for API calls

**Backend:**
- **Node.js Option**: Express + better-sqlite3 (or PostgreSQL/MySQL)
- **Python Option**: Flask + SQLAlchemy + SQLite (or PostgreSQL/MySQL)
- RESTful API design
- JSON-based data exchange
- File-based or relational database storage

**Development Workflow:**
- Frontend dev server (Vite): `http://localhost:5173`
- Backend API server (Express/Flask): `http://localhost:3000` (or custom port)
- CORS configuration for local development

## Design & Style Guidelines

**VERY IMPORTANT**: To avoid "AI slop", follow these rules:
- ❌ **AVOID**: Excessive centered layouts, purple gradients, uniform rounded corners, Inter font
- ✅ **EMBRACE**: Clean layouts, purposeful spacing, varied visual hierarchy
- ✅ **EMBRACE**: Minimalist color palettes, borderless/subtle borders
- ✅ **EMBRACE**: System fonts or distinctive typefaces

### Minimalist Design Principles (Tailwind CSS v4)

Use `@theme` in `index.css` to define custom design tokens:

```css
@import "tailwindcss";

@theme {
  --color-background: #fafafa;
  --color-foreground: #0a0a0a;
  --color-border: #e5e5e5;
  --color-secondary: #f5f5f5;
  --color-secondary-foreground: #0a0a0a;
  --color-muted: #f5f5f5;
  --color-muted-foreground: #737373;
  --color-primary: #0a0a0a;
  --color-primary-foreground: #fafafa;
}
```

> **Note**: Tailwind v4 uses `@theme` for custom tokens and `@import "tailwindcss"` instead of `@tailwind base/components/utilities`. Do NOT use `@apply` with custom color classes inside `@layer` blocks — this causes build errors in v4.

### Icon System - Remix Icon

```html
<link href="https://cdn.jsdelivr.net/npm/remixicon@4.1.0/fonts/remixicon.css" rel="stylesheet">
<!-- Usage -->
<i class="ri-heart-line"></i>
<i class="ri-settings-3-line"></i>
```

## Quick Start

### Step 1: Initialize Project

Run the initialization script to create a new full-stack project:

```bash
bash scripts/init-project.sh <project-name>
cd <project-name>
```

This creates a fully configured project with:
- ✅ Frontend: React + TypeScript + Vite + Tailwind CSS v4
- ✅ Backend: Express (Node.js) or Flask (Python) with SQLite
- ✅ Database: Auto-configured SQLite with initial schema
- ✅ API: RESTful endpoints with CORS enabled
- ✅ Development setup: Concurrent dev servers
- ✅ Vite template cleanup: App.css defaults removed
- ✅ TypeScript: `import type` for all type-only imports

### Step 2: Develop Your Application

**Frontend Development:**
```bash
cd frontend
npm run dev  # or pnpm dev
```
- Edit `frontend/src/` files
- Use Tailwind CSS classes
- Call backend APIs via `axios` or `fetch`

**Backend Development:**
```bash
cd backend
npm run dev  # or python app.py
```
- Edit API endpoints in `backend/routes/`
- Modify database models in `backend/models/`
- Handle business logic in `backend/controllers/`

### Step 3: Run Full Stack

Use the provided start script:
```bash
bash scripts/start.sh
```

This starts both frontend and backend servers concurrently.

### Step 4: Build for Production (Optional)

```bash
bash scripts/build.sh
```

This creates:
- `frontend/dist/` - Static frontend build
- `backend/` - Production-ready backend
- Combined in `dist/` with static serving from backend

## Project Structure

**CRITICAL**: Always create `frontend/src/types/index.ts` for centralized type definitions.

```
project-root/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API service layer
│   │   │   └── api.ts        # Axios instance + endpoints
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript types (CRITICAL!)
│   │   │   └── index.ts      # Centralized type definitions
│   │   ├── App.tsx           # Main app component
│   │   ├── App.css           # App-specific styles (clean up Vite defaults!)
│   │   ├── index.css         # Global styles (Tailwind v4 @import + @theme)
│   │   └── main.tsx          # Entry point
│   ├── public/               # Static assets
│   ├── index.html            # HTML entry
│   ├── vite.config.ts        # Vite config (includes @tailwindcss/vite plugin)
│   └── package.json
│
├── backend/                  # Backend server
│   ├── routes/               # API route handlers
│   │   ├── api.js (or .py)   # Main API routes
│   │   └── index.js          # Route registration
│   ├── models/               # Database models
│   │   └── database.js       # SQLite/DB setup
│   ├── controllers/          # Business logic
│   ├── middleware/           # Express middleware
│   ├── db/                   # Database files
│   │   └── app.db            # SQLite database
│   ├── app.js (or app.py)    # Main server file
│   └── package.json (or requirements.txt)
│
├── scripts/                  # Automation scripts
│   ├── init-project.sh       # Project initialization
│   ├── start.sh              # Start dev servers
│   └── build.sh              # Build for production
│
└── README.md                 # Project documentation
```

## TypeScript Type Management Rules

**CRITICAL BEST PRACTICE**: Always centralize shared types in `src/types/index.ts`

### Rule 1: Create types/index.ts First

Before creating components, always create `src/types/index.ts`:

```typescript
// src/types/index.ts
export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
}
```

### Rule 2: ALWAYS Use `import type` for Type-Only Imports

**CRITICAL**: Modern Vite templates enable `verbatimModuleSyntax: true` in tsconfig. This means TypeScript preserves import/export syntax as-is. If you use `import { Foo }` for a type (interface/type alias), the bundler erases the type export but keeps the runtime import, causing:

```
Uncaught SyntaxError: The requested module '/src/types/index.ts'
does not provide an export named 'Foo'
```

❌ **WRONG** — causes runtime error with `verbatimModuleSyntax`:
```typescript
import { VideoEffect } from '../types';          // ❌ Runtime import for type-only value
import { VideoProject, VideoClip } from '../types'; // ❌ Same problem
```

✅ **CORRECT** — always use `import type` for interfaces/types:
```typescript
import type { VideoEffect } from '../types';              // ✅ Erased at compile time
import type { VideoProject, VideoClip } from '../types';   // ✅ Erased at compile time
```

✅ **Mixed imports** — when importing both values and types:
```typescript
import { itemsAPI } from '../services/api';             // ✅ Value import
import type { Item } from '../types';                    // ✅ Type import (separate line)
// or inline type qualifier:
import { itemsAPI, type Item } from '../services/api';   // ✅ Also valid
```

### Rule 3: Never Import Types from Components

❌ **WRONG**:
```typescript
// ❌ BAD: Component A
export interface SharedType { ... }

// ❌ BAD: Component B
import type { SharedType } from './ComponentA'; // Module resolution issues!
```

✅ **CORRECT**:
```typescript
// ✅ GOOD: types/index.ts
export interface SharedType { ... }

// ✅ GOOD: Component A
import type { SharedType } from '../types';

// ✅ GOOD: Component B
import type { SharedType } from '../types';
```

### Rule 4: Component-Specific Types Stay Local

Only props interfaces that are NOT shared can stay in component files:

```typescript
// VideoPlayer.tsx
import type { VideoEffect } from '../types'; // ✅ Shared type with `import type`

interface VideoPlayerProps {  // Local type (not exported, no `import type` needed)
  videoUrl?: string;
  effects: VideoEffect[];    // Uses shared type
  onTimeUpdate: (time: number) => void;
}

export function VideoPlayer(props: VideoPlayerProps) { ... }
```

## Backend Options

### Option 1: Node.js + Express + SQLite

**Setup:**
```bash
cd backend
npm install express cors better-sqlite3 dotenv
npm install -D nodemon
```

**Example `backend/app.js`:**
```javascript
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
const db = new Database(path.join(__dirname, 'db', 'app.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/items', (req, res) => {
  const items = db.prepare('SELECT * FROM items ORDER BY created_at DESC').all();
  res.json(items);
});

app.post('/api/items', (req, res) => {
  const { title, description } = req.body;
  const result = db.prepare('INSERT INTO items (title, description) VALUES (?, ?)').run(title, description);
  res.json({ id: result.lastInsertRowid, title, description });
});

app.put('/api/items/:id', (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  db.prepare('UPDATE items SET title = ?, description = ? WHERE id = ?').run(title, description, id);
  res.json({ id, title, description });
});

app.delete('/api/items/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM items WHERE id = ?').run(id);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ Backend server running at http://localhost:${PORT}`);
});
```

### Option 2: Python + Flask + SQLite

**Setup:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install flask flask-cors flask-sqlalchemy
```

**Example `backend/app.py`:**
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///db/app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Database Model
class Item(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'created_at': self.created_at.isoformat()
        }

# Initialize database
with app.app_context():
    db.create_all()

# API Routes
@app.route('/api/items', methods=['GET'])
def get_items():
    items = Item.query.order_by(Item.created_at.desc()).all()
    return jsonify([item.to_dict() for item in items])

@app.route('/api/items', methods=['POST'])
def create_item():
    data = request.json
    item = Item(title=data['title'], description=data.get('description', ''))
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201

@app.route('/api/items/<int:id>', methods=['PUT'])
def update_item(id):
    item = Item.query.get_or_404(id)
    data = request.json
    item.title = data.get('title', item.title)
    item.description = data.get('description', item.description)
    db.session.commit()
    return jsonify(item.to_dict())

@app.route('/api/items/<int:id>', methods=['DELETE'])
def delete_item(id):
    item = Item.query.get_or_404(id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(debug=True, port=3000)
```

## Frontend API Integration

### API Service Layer (`frontend/src/services/api.ts`)

```typescript
import axios from 'axios';
import type { Item } from '../types'; // ✅ import type for interfaces

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const itemsAPI = {
  getAll: () => apiClient.get<Item[]>('/api/items'),
  getById: (id: number) => apiClient.get<Item>(`/api/items/${id}`),
  create: (data: Omit<Item, 'id'>) => apiClient.post<Item>('/api/items', data),
  update: (id: number, data: Partial<Item>) => apiClient.put<Item>(`/api/items/${id}`, data),
  delete: (id: number) => apiClient.delete(`/api/items/${id}`),
};
```

### React Component Example

```tsx
import { useState, useEffect } from 'react';
import { itemsAPI } from './services/api';
import type { Item } from './types'; // ✅ import type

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

  const handleCreate = async (title: string) => {
    try {
      await itemsAPI.create({ title });
      loadItems();
    } catch (error) {
      console.error('Failed to create item:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await itemsAPI.delete(id);
      loadItems();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-6">Items</h1>
      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="border-b border-gray-200 pb-4">
            <h3 className="text-lg font-medium">{item.title}</h3>
            <p className="text-gray-600">{item.description}</p>
            <button 
              onClick={() => handleDelete(item.id)}
              className="text-red-600 hover:text-red-800 text-sm mt-2"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Development Scripts

### `scripts/start.sh` - Start Dev Servers

```bash
#!/bin/bash

echo "🚀 Starting Local SaaS Application..."

# Start backend
echo "📡 Starting backend server..."
cd backend
npm run dev &
BACKEND_PID=$!

# Wait for backend to be ready
sleep 2

# Start frontend
echo "🎨 Starting frontend dev server..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Application started!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
```

### `scripts/build.sh` - Build for Production

```bash
#!/bin/bash

echo "📦 Building for production..."

# Build frontend
echo "🎨 Building frontend..."
cd frontend
npm run build
cd ..

# Copy frontend build to backend public folder
echo "📋 Copying frontend build to backend..."
mkdir -p backend/public
cp -r frontend/dist/* backend/public/

# Update backend to serve static files
echo "✅ Build complete!"
echo "   Static files: backend/public/"
echo ""
echo "To run production build:"
echo "   cd backend"
echo "   NODE_ENV=production node app.js"
```

## Common Development Tasks

### Add a New API Endpoint

**Backend (Express):**
```javascript
// backend/routes/api.js
app.get('/api/stats', (req, res) => {
  const count = db.prepare('SELECT COUNT(*) as count FROM items').get();
  res.json({ total: count.count });
});
```

**Frontend (API Service):**
```typescript
// frontend/src/services/api.ts
export const statsAPI = {
  getStats: () => apiClient.get<{ total: number }>('/api/stats'),
};
```

### Add Database Migration

**SQLite with better-sqlite3:**
```javascript
// backend/migrations/001_add_status.js
const Database = require('better-sqlite3');
const db = new Database('./db/app.db');

db.exec(`
  ALTER TABLE items ADD COLUMN status TEXT DEFAULT 'active';
`);

console.log('✅ Migration completed');
```

### Environment Variables

**Frontend (`.env`):**
```
VITE_API_URL=http://localhost:3000
```

**Backend (`.env`):**
```
PORT=3000
DATABASE_PATH=./db/app.db
NODE_ENV=development
```

## Common Pitfalls (MUST AVOID)

### Pitfall 1: Missing `import type` for TypeScript Interfaces

When tsconfig has `verbatimModuleSyntax: true` (default in modern Vite templates), you MUST use `import type` for all type-only imports. Failure causes runtime `SyntaxError: does not provide an export named 'X'`.

### Pitfall 2: Vite Default Template CSS Not Cleaned

`pnpm create vite` generates `App.css` with restrictive styles:
```css
/* ❌ These BREAK full-page layouts — MUST be removed or replaced */
#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}
```

**Always replace** with app-appropriate styles:
```css
/* ✅ Clean slate for full-page apps */
#root {
  width: 100%;
  height: 100vh;
}
```

### Pitfall 3: Tailwind CSS Not Installed Despite Using Classes

If using Tailwind utility classes, you MUST:
1. Install: `pnpm add tailwindcss @tailwindcss/vite`
2. Configure `vite.config.ts` with the Tailwind plugin
3. Add `@import "tailwindcss"` in `index.css`

Without this, all Tailwind classes silently have no effect — the page renders with broken/missing layout.

### Pitfall 4: Tailwind v3 vs v4 Syntax Mismatch

| Feature | Tailwind v3 | Tailwind v4 |
|---------|-------------|-------------|
| CSS entry | `@tailwind base/components/utilities` | `@import "tailwindcss"` |
| Config file | `tailwind.config.js` + `postcss.config.js` | None needed (use `@theme` in CSS) |
| Vite plugin | PostCSS-based | `@tailwindcss/vite` |
| Custom colors | `theme.extend.colors` in config | `@theme { --color-*: ... }` in CSS |
| `@apply` in `@layer` | Works with custom classes | ❌ Errors with custom color classes |

### Pitfall 5: Video Shown via Canvas — Black Screen or Static Frame

When rendering video to a **hidden `<video>` + `<canvas>`** (e.g. for filters):

- **Black screen**: First frame may never be drawn if you rely on a single event (e.g. only `canplay`). Use multiple events to schedule the first draw: `loadeddata`, `loadedmetadata`, `canplay`, `canplaythrough`, and if `video.readyState >= 2` already, draw immediately. Use `requestAnimationFrame` + short `setTimeout` so dimensions are ready.
- **Blob URLs**: Do **not** set `crossOrigin="anonymous"` on `<video>` when `src` is a `blob:` URL (e.g. from `URL.createObjectURL(file)`); it can prevent load in some environments.
- **Preload**: Prefer `preload="auto"` on `<video>` so the first frame is available sooner.

### Pitfall 6: `key` on DOM Node + useEffect That Attaches Listeners to ref

If a DOM element has **`key={prop}`** (e.g. `<video key={videoUrl} ref={videoRef} />`), changing that prop **unmounts the old node and mounts a new one**; `ref` then points to the **new** element. Any **useEffect that adds event listeners to that ref** (e.g. `play`, `seeked`) must **include that prop in the dependency array**. Otherwise the new element never gets the listeners and behavior breaks (e.g. canvas stops updating on play).

❌ **WRONG** — effect runs only when `[effects]` changes; after `videoUrl` change the new `<video>` has no listeners:
```tsx
useEffect(() => {
  const el = videoRef.current;
  if (!el) return;
  el.addEventListener('play', handlePlay);
  return () => el.removeEventListener('play', handlePlay);
}, [effects]); // missing videoUrl
```

✅ **CORRECT** — re-run when the ref target changes so the new element gets listeners:
```tsx
useEffect(() => {
  const el = videoRef.current;
  if (!videoUrl || !el) return;
  el.addEventListener('play', handlePlay);
  return () => el.removeEventListener('play', handlePlay);
}, [effects, videoUrl]);
```

See [references/frontend-architecture.md](references/frontend-architecture.md) for more detail on video/canvas and ref+effect dependency rules.

## Best Practices

### API Design
- Use RESTful conventions: GET, POST, PUT, DELETE
- Return consistent JSON responses
- Include proper HTTP status codes
- Handle errors gracefully with meaningful messages

### Database
- Use migrations for schema changes
- Index frequently queried columns
- Validate data before inserting
- Use transactions for multi-step operations

### Security
- Validate all user inputs
- Use parameterized queries (防止 SQL 注入)
- Implement rate limiting for APIs
- Sanitize outputs to prevent XSS

### Performance
- Implement pagination for large datasets
- Cache frequently accessed data
- Optimize database queries with indexes
- Lazy load frontend components

## Testing

### Backend Testing (Jest + Supertest)

```javascript
// backend/tests/api.test.js
const request = require('supertest');
const app = require('../app');

describe('Items API', () => {
  test('GET /api/items returns array', async () => {
    const response = await request(app).get('/api/items');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('POST /api/items creates item', async () => {
    const response = await request(app)
      .post('/api/items')
      .send({ title: 'Test Item', description: 'Test' });
    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Test Item');
  });
});
```

### Frontend Testing (Vitest + React Testing Library)

```typescript
// frontend/src/components/ItemList.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { ItemList } from './ItemList';
import { itemsAPI } from '../services/api';

jest.mock('../services/api');

test('displays items after loading', async () => {
  (itemsAPI.getAll as jest.Mock).mockResolvedValue({
    data: [{ id: 1, title: 'Test Item' }]
  });

  render(<ItemList />);
  
  await waitFor(() => {
    expect(screen.getByText('Test Item')).toBeInTheDocument();
  });
});
```

## Deployment Options

### Option 1: Single Server Deployment

Build frontend and serve from backend:
```bash
bash scripts/build.sh
cd backend
NODE_ENV=production node app.js
```

### Option 2: Separate Deployment

**Frontend:** Deploy to static hosting (Vercel, Netlify, GitHub Pages)
**Backend:** Deploy to Node.js hosting (Railway, Render, DigitalOcean)

Update frontend `.env`:
```
VITE_API_URL=https://your-backend.com
```

### Option 3: Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy backend
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --production

# Copy frontend build
COPY backend/ ./backend/
COPY frontend/dist/ ./backend/public/

EXPOSE 3000

CMD ["node", "backend/app.js"]
```

## Database Options

### SQLite (Default)
- ✅ No setup required
- ✅ File-based storage
- ✅ Perfect for local apps
- ❌ Limited concurrency

### PostgreSQL (Advanced)
- ✅ Full-featured RDBMS
- ✅ Better for production
- ✅ Supports concurrent access
- ❌ Requires installation

**Express + PostgreSQL:**
```javascript
const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
```

**Flask + PostgreSQL:**
```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://user:pass@localhost/dbname'
```

## Migration from v2.0 (HTML Single-Page)

If you have an existing v2.0 project (single HTML file with LocalStorage):

1. **Extract Frontend Logic:**
   - Move HTML/CSS to React components
   - Convert vanilla JS to React hooks/state

2. **Create Backend API:**
   - Convert LocalStorage operations to database operations
   - Create RESTful endpoints for CRUD operations

3. **Update Data Flow:**
   - Replace LocalStorage calls with API calls
   - Use Axios/Fetch for HTTP requests

## Reference

- **React**: https://react.dev
- **Vite**: https://vitejs.dev
- **Tailwind CSS v4**: https://tailwindcss.com/docs/v4
- **@tailwindcss/vite**: https://tailwindcss.com/docs/installation/vite
- **Express**: https://expressjs.com
- **Flask**: https://flask.palletsprojects.com
- **better-sqlite3**: https://github.com/WiseLibs/better-sqlite3
- **Remix Icon**: https://remixicon.com

## When to Use This Skill

✅ **Use this skill when:**
- Building a full-stack local application
- Need persistent database storage
- Require RESTful API architecture
- Want separate frontend/backend development
- Building multi-user local applications

❌ **Don't use this skill when:**
- Creating simple static websites (use plain HTML/CSS/JS)
- Building browser extensions (different architecture)
- Deploying to cloud without local requirements
- Creating mobile apps (use React Native instead)

## Summary

This skill helps you build **professional full-stack local web applications** with:
- Modern React frontend (TypeScript + Tailwind CSS)
- Lightweight backend API (Express or Flask)
- Database persistence (SQLite or PostgreSQL)
- Clean separation of concerns
- Production-ready architecture

Start with `scripts/init-project.sh` and follow the workflow!
