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
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    video_url TEXT,
    thumbnail_url TEXT,
    duration REAL DEFAULT 0,
    settings TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS clips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    video_url TEXT NOT NULL,
    start_time REAL NOT NULL,
    end_time REAL NOT NULL,
    order_index INTEGER NOT NULL,
    effects TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_clips_project_id ON clips(project_id);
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

// Projects
app.get('/api/projects', (req, res) => {
  try {
    const projects = db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all();
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

app.get('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Get clips for this project
    const clips = db.prepare('SELECT * FROM clips WHERE project_id = ? ORDER BY order_index').all(id);
    project.clips = clips;
    
    res.json(project);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

app.post('/api/projects', (req, res) => {
  try {
    const { name, description, video_url, thumbnail_url, duration, settings } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Project name is required' });
    }
    
    const result = db.prepare(`
      INSERT INTO projects (name, description, video_url, thumbnail_url, duration, settings)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      description?.trim() || null,
      video_url || null,
      thumbnail_url || null,
      duration || 0,
      settings ? JSON.stringify(settings) : null
    );
    
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

app.put('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, video_url, thumbnail_url, duration, settings } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Project name is required' });
    }
    
    const result = db.prepare(`
      UPDATE projects 
      SET name = ?, description = ?, video_url = ?, thumbnail_url = ?, duration = ?, 
          settings = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name.trim(),
      description?.trim() || null,
      video_url || null,
      thumbnail_url || null,
      duration || 0,
      settings ? JSON.stringify(settings) : null,
      id
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    res.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Clips
app.get('/api/projects/:projectId/clips', (req, res) => {
  try {
    const { projectId } = req.params;
    const clips = db.prepare('SELECT * FROM clips WHERE project_id = ? ORDER BY order_index').all(projectId);
    res.json(clips);
  } catch (error) {
    console.error('Error fetching clips:', error);
    res.status(500).json({ error: 'Failed to fetch clips' });
  }
});

app.post('/api/projects/:projectId/clips', (req, res) => {
  try {
    const { projectId } = req.params;
    const { video_url, start_time, end_time, order_index, effects } = req.body;
    
    if (!video_url) {
      return res.status(400).json({ error: 'Video URL is required' });
    }
    
    const result = db.prepare(`
      INSERT INTO clips (project_id, video_url, start_time, end_time, order_index, effects)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      projectId,
      video_url,
      start_time || 0,
      end_time || 0,
      order_index || 0,
      effects ? JSON.stringify(effects) : null
    );
    
    const clip = db.prepare('SELECT * FROM clips WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(clip);
  } catch (error) {
    console.error('Error creating clip:', error);
    res.status(500).json({ error: 'Failed to create clip' });
  }
});

app.delete('/api/clips/:id', (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM clips WHERE id = ?').run(id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Clip not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting clip:', error);
    res.status(500).json({ error: 'Failed to delete clip' });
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
