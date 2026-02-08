#!/bin/bash

# Local SaaS App - Project Initialization Script
# Creates a full-stack React + Express/Flask project with database

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Detect Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)

echo -e "${BLUE}🔍 Detected Node.js version: $NODE_VERSION${NC}"

if [ "$NODE_VERSION" -lt 18 ]; then
  echo -e "${RED}❌ Error: Node.js 18 or higher is required${NC}"
  echo "   Current version: $(node -v)"
  exit 1
fi

# Set Vite version based on Node version
if [ "$NODE_VERSION" -ge 20 ]; then
  VITE_VERSION="latest"
  echo -e "${GREEN}✅ Using Vite latest (Node 20+)${NC}"
else
  VITE_VERSION="5.4.11"
  echo -e "${GREEN}✅ Using Vite $VITE_VERSION (Node 18 compatible)${NC}"
fi

# Check if project name is provided
if [ -z "$1" ]; then
  echo -e "${RED}❌ Usage: ./init-project.sh <project-name> [backend-type]${NC}"
  echo "   Backend types: express (default), flask"
  exit 1
fi

PROJECT_NAME="$1"
BACKEND_TYPE="${2:-express}"

if [ "$BACKEND_TYPE" != "express" ] && [ "$BACKEND_TYPE" != "flask" ]; then
  echo -e "${RED}❌ Error: Invalid backend type. Use 'express' or 'flask'${NC}"
  exit 1
fi

echo -e "${BLUE}🚀 Creating Local SaaS Application: $PROJECT_NAME${NC}"
echo -e "${BLUE}   Backend: $BACKEND_TYPE${NC}"
echo ""

# Create project directory
mkdir -p "$PROJECT_NAME"
cd "$PROJECT_NAME"

# =====================
# FRONTEND SETUP
# =====================

echo -e "${YELLOW}📦 Setting up frontend (React + Vite + Tailwind)...${NC}"

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
  echo -e "${YELLOW}📦 pnpm not found. Installing pnpm...${NC}"
  npm install -g pnpm
fi

# Create Vite React project
pnpm create vite frontend --template react-ts

cd frontend

# Install dependencies
echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
pnpm install

# Pin Vite version for Node 18
if [ "$NODE_VERSION" -lt 20 ]; then
  echo -e "${YELLOW}📌 Pinning Vite to $VITE_VERSION for Node 18 compatibility...${NC}"
  pnpm add -D vite@$VITE_VERSION
fi

# Install Tailwind CSS v4 with Vite plugin
echo -e "${YELLOW}🎨 Installing Tailwind CSS v4...${NC}"
pnpm add tailwindcss @tailwindcss/vite
pnpm install axios

# Update vite.config.ts to include Tailwind plugin
cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
})
EOF

# Update index.css with Tailwind v4 syntax
cat > src/index.css << 'EOF'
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

* {
  border-color: var(--color-border);
}

body {
  background-color: var(--color-background);
  color: var(--color-foreground);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  margin: 0;
}
EOF

# Clean up Vite default App.css (CRITICAL: removes max-width/padding/text-align)
echo -e "${YELLOW}🧹 Cleaning up Vite default template styles...${NC}"
cat > src/App.css << 'EOF'
/* App-specific styles */
#root {
  width: 100%;
  height: 100vh;
}
EOF

# Create .env file
cat > .env << 'EOF'
VITE_API_URL=http://localhost:3000
EOF

# Create API service
mkdir -p src/services
cat > src/services/api.ts << 'EOF'
import axios from 'axios';
import type { Item } from '../types'; // CRITICAL: use `import type` for interfaces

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

export default apiClient;
EOF

# Create types directory and index.ts (CRITICAL for type management)
echo -e "${YELLOW}📝 Creating centralized type definitions...${NC}"
mkdir -p src/types
cat > src/types/index.ts << 'EOF'
// Centralized Type Definitions
// IMPORTANT: All shared types must be defined here to avoid module resolution issues

export interface Item {
  id: number;
  title: string;
  description?: string;
  created_at?: string;
}

// Add more shared types here as your application grows
// Example:
// export interface User {
//   id: number;
//   username: string;
//   email: string;
// }
EOF

# Create sample App component
cat > src/App.tsx << 'EOF'
import { useState, useEffect } from 'react';
import { itemsAPI } from './services/api';
import type { Item } from './types'; // CRITICAL: use `import type` for interfaces
import './App.css';

function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await itemsAPI.create({ title, description });
      setTitle('');
      setDescription('');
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <header className="mb-12">
          <h1 className="text-3xl font-semibold mb-2">Local SaaS App</h1>
          <p className="text-muted-foreground">Full-stack application with React + Backend API</p>
        </header>

        <form onSubmit={handleCreate} className="mb-12 space-y-4">
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="input w-full text-lg"
            />
          </div>
          <div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className="input w-full min-h-[80px] resize-none"
            />
          </div>
          <button type="submit" className="btn">
            Add Item
          </button>
        </form>

        <div className="space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No items yet. Create your first item above.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium mb-2">{item.title}</h3>
                    {item.description && (
                      <p className="text-muted-foreground mb-3">{item.description}</p>
                    )}
                    {item.created_at && (
                      <p className="text-sm text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors ml-4"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
EOF

echo -e "${GREEN}✅ Frontend setup complete${NC}"

cd ..

# =====================
# BACKEND SETUP
# =====================

if [ "$BACKEND_TYPE" == "express" ]; then
  echo -e "${YELLOW}📦 Setting up backend (Express + SQLite)...${NC}"
  
  mkdir -p backend
  cd backend
  
  # Initialize npm project
  npm init -y
  
  # Install dependencies
  npm install express cors better-sqlite3 dotenv
  npm install -D nodemon
  
  # Update package.json scripts
  node -e "
    const fs = require('fs');
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    pkg.type = 'module';
    pkg.scripts = {
      'dev': 'nodemon app.js',
      'start': 'node app.js'
    };
    fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
  "
  
  # Create database directory
  mkdir -p db
  
  # Create .env file
  cat > .env << 'EOF'
PORT=3000
DATABASE_PATH=./db/app.db
NODE_ENV=development
EOF
  
  # Create main app.js
  cat > app.js << 'EOF'
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
const dbPath = path.join(__dirname, process.env.DATABASE_PATH || 'db/app.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log('✅ Database initialized');

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'public')));
}

// API Routes
app.get('/api/items', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM items ORDER BY created_at DESC').all();
    res.json(items);
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

app.get('/api/items/:id', (req, res) => {
  try {
    const { id } = req.params;
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({ error: 'Failed to fetch item' });
  }
});

app.post('/api/items', (req, res) => {
  try {
    const { title, description } = req.body;
    
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    const result = db.prepare('INSERT INTO items (title, description) VALUES (?, ?)').run(
      title.trim(),
      description?.trim() || null
    );
    
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(item);
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

app.put('/api/items/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    const result = db.prepare('UPDATE items SET title = ?, description = ? WHERE id = ?').run(
      title.trim(),
      description?.trim() || null,
      id
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    res.json(item);
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

app.delete('/api/items/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`✅ Backend server running at http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Database: ${dbPath}`);
});
EOF
  
  echo -e "${GREEN}✅ Express backend setup complete${NC}"
  
  cd ..

elif [ "$BACKEND_TYPE" == "flask" ]; then
  echo -e "${YELLOW}📦 Setting up backend (Flask + SQLite)...${NC}"
  
  mkdir -p backend
  cd backend
  
  # Create requirements.txt
  cat > requirements.txt << 'EOF'
Flask==3.0.0
Flask-CORS==4.0.0
Flask-SQLAlchemy==3.1.1
python-dotenv==1.0.0
EOF
  
  # Create .env file
  cat > .env << 'EOF'
PORT=3000
DATABASE_PATH=sqlite:///db/app.db
FLASK_ENV=development
EOF
  
  # Create database directory
  mkdir -p db
  
  # Create main app.py
  cat > app.py << 'EOF'
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_PATH', 'sqlite:///db/app.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Database Model
class Item(db.Model):
    __tablename__ = 'items'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Initialize database
with app.app_context():
    db.create_all()
    print('✅ Database initialized')

# API Routes
@app.route('/api/items', methods=['GET'])
def get_items():
    try:
        items = Item.query.order_by(Item.created_at.desc()).all()
        return jsonify([item.to_dict() for item in items])
    except Exception as e:
        print(f'Error fetching items: {e}')
        return jsonify({'error': 'Failed to fetch items'}), 500

@app.route('/api/items/<int:id>', methods=['GET'])
def get_item(id):
    try:
        item = Item.query.get(id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        return jsonify(item.to_dict())
    except Exception as e:
        print(f'Error fetching item: {e}')
        return jsonify({'error': 'Failed to fetch item'}), 500

@app.route('/api/items', methods=['POST'])
def create_item():
    try:
        data = request.json
        
        if not data.get('title') or not data['title'].strip():
            return jsonify({'error': 'Title is required'}), 400
        
        item = Item(
            title=data['title'].strip(),
            description=data.get('description', '').strip() or None
        )
        db.session.add(item)
        db.session.commit()
        
        return jsonify(item.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f'Error creating item: {e}')
        return jsonify({'error': 'Failed to create item'}), 500

@app.route('/api/items/<int:id>', methods=['PUT'])
def update_item(id):
    try:
        item = Item.query.get(id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        
        data = request.json
        
        if not data.get('title') or not data['title'].strip():
            return jsonify({'error': 'Title is required'}), 400
        
        item.title = data['title'].strip()
        item.description = data.get('description', '').strip() or None
        
        db.session.commit()
        return jsonify(item.to_dict())
    except Exception as e:
        db.session.rollback()
        print(f'Error updating item: {e}')
        return jsonify({'error': 'Failed to update item'}), 500

@app.route('/api/items/<int:id>', methods=['DELETE'])
def delete_item(id):
    try:
        item = Item.query.get(id)
        if not item:
            return jsonify({'error': 'Item not found'}), 404
        
        db.session.delete(item)
        db.session.commit()
        
        return jsonify({'success': True})
    except Exception as e:
        db.session.rollback()
        print(f'Error deleting item: {e}')
        return jsonify({'error': 'Failed to delete item'}), 500

if __name__ == '__main__':
    PORT = int(os.getenv('PORT', 3000))
    app.run(
        debug=os.getenv('FLASK_ENV') == 'development',
        port=PORT,
        host='0.0.0.0'
    )
EOF
  
  # Create virtual environment setup script
  cat > setup-venv.sh << 'EOF'
#!/bin/bash
echo "Setting up Python virtual environment..."
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
echo "✅ Virtual environment setup complete"
echo "To activate: source venv/bin/activate"
EOF
  
  chmod +x setup-venv.sh
  
  echo -e "${GREEN}✅ Flask backend setup complete${NC}"
  echo -e "${YELLOW}⚠️  Run 'cd backend && bash setup-venv.sh' to set up Python environment${NC}"
  
  cd ..
fi

# =====================
# PROJECT SCRIPTS
# =====================

echo -e "${YELLOW}📝 Creating project scripts...${NC}"

mkdir -p scripts

# Create start script
cat > scripts/start.sh << 'EOF'
#!/bin/bash

echo "🚀 Starting Local SaaS Application..."

# Detect backend type
if [ -f "backend/app.js" ]; then
  BACKEND_TYPE="express"
elif [ -f "backend/app.py" ]; then
  BACKEND_TYPE="flask"
else
  echo "❌ Error: No backend found"
  exit 1
fi

# Start backend
echo "📡 Starting backend server ($BACKEND_TYPE)..."
cd backend

if [ "$BACKEND_TYPE" == "express" ]; then
  npm run dev &
elif [ "$BACKEND_TYPE" == "flask" ]; then
  if [ ! -d "venv" ]; then
    echo "⚠️  Virtual environment not found. Run 'bash setup-venv.sh' first."
    exit 1
  fi
  source venv/bin/activate
  python app.py &
fi

BACKEND_PID=$!
cd ..

# Wait for backend to be ready
sleep 2

# Start frontend
echo "🎨 Starting frontend dev server..."
cd frontend
pnpm dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Application started!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"

# Cleanup function
cleanup() {
  echo ""
  echo "🛑 Stopping servers..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  exit 0
}

trap cleanup INT TERM

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
EOF

chmod +x scripts/start.sh

# Create build script
cat > scripts/build.sh << 'EOF'
#!/bin/bash

echo "📦 Building for production..."

# Build frontend
echo "🎨 Building frontend..."
cd frontend
pnpm run build
cd ..

# Copy frontend build to backend public folder
echo "📋 Copying frontend build to backend..."
mkdir -p backend/public
cp -r frontend/dist/* backend/public/

echo ""
echo "✅ Build complete!"
echo "   Static files: backend/public/"
echo ""
echo "To run production build:"
if [ -f "backend/app.js" ]; then
  echo "   cd backend"
  echo "   NODE_ENV=production node app.js"
elif [ -f "backend/app.py" ]; then
  echo "   cd backend"
  echo "   source venv/bin/activate"
  echo "   FLASK_ENV=production python app.py"
fi
EOF

chmod +x scripts/build.sh

# =====================
# ROOT README
# =====================

cat > README.md << EOF
# $PROJECT_NAME

Full-stack local SaaS application built with React and ${BACKEND_TYPE^}.

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Axios

**Backend:**
$(if [ "$BACKEND_TYPE" == "express" ]; then
  echo "- Node.js + Express"
  echo "- better-sqlite3"
else
  echo "- Python + Flask"
  echo "- SQLAlchemy + SQLite"
fi)

## Quick Start

### Development

Start both frontend and backend servers:

\`\`\`bash
bash scripts/start.sh
\`\`\`

This will start:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Manual Start

**Frontend:**
\`\`\`bash
cd frontend
pnpm install
pnpm dev
\`\`\`

**Backend:**
$(if [ "$BACKEND_TYPE" == "express" ]; then
  echo "\`\`\`bash"
  echo "cd backend"
  echo "npm install"
  echo "npm run dev"
  echo "\`\`\`"
else
  echo "\`\`\`bash"
  echo "cd backend"
  echo "bash setup-venv.sh"
  echo "source venv/bin/activate"
  echo "python app.py"
  echo "\`\`\`"
fi)

## Production Build

\`\`\`bash
bash scripts/build.sh
\`\`\`

## Project Structure

\`\`\`
$PROJECT_NAME/
├── frontend/           # React frontend
│   ├── src/
│   │   ├── services/   # API layer
│   │   ├── App.tsx     # Main component
│   │   └── ...
│   └── package.json
│
├── backend/            # Backend server
│   ├── db/             # SQLite database
│   ├── app.${if [ "$BACKEND_TYPE" == "express" ]; then echo "js"; else echo "py"; fi}
│   └── ...
│
└── scripts/            # Automation scripts
    ├── start.sh        # Start dev servers
    └── build.sh        # Build for production
\`\`\`

## API Endpoints

- \`GET /api/items\` - Get all items
- \`GET /api/items/:id\` - Get single item
- \`POST /api/items\` - Create item
- \`PUT /api/items/:id\` - Update item
- \`DELETE /api/items/:id\` - Delete item

## License

MIT
EOF

# =====================
# COMPLETION
# =====================

echo ""
echo -e "${GREEN}✅ Project initialized successfully!${NC}"
echo ""
echo -e "${BLUE}📁 Project: $PROJECT_NAME${NC}"
echo -e "${BLUE}   Frontend: React + Vite + Tailwind CSS${NC}"
echo -e "${BLUE}   Backend: ${BACKEND_TYPE^} + SQLite${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. cd $PROJECT_NAME"
echo "  2. bash scripts/start.sh"
echo ""
echo -e "${YELLOW}Or start manually:${NC}"
echo "  Frontend: cd frontend && pnpm dev"
if [ "$BACKEND_TYPE" == "express" ]; then
  echo "  Backend:  cd backend && npm run dev"
else
  echo "  Backend:  cd backend && bash setup-venv.sh && source venv/bin/activate && python app.py"
fi
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
