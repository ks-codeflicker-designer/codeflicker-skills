# Examples Directory

This directory contains example projects built with the local-saas-app-expert skill.

## Available Examples

### 1. Todo List App (Full-Stack)

A simple todo list application demonstrating the complete frontend + backend architecture.

**Features:**
- Create, read, update, delete todos
- SQLite database persistence
- RESTful API
- Minimalist UI with Tailwind CSS

**To create:**
```bash
cd .codeflicker/skills/local-saas-app-expert
bash scripts/init-project.sh todo-app express
```

### 2. Note Taking App

A markdown-based note taking application with rich text editing.

**Features:**
- Markdown editor
- Tag system
- Search functionality
- Dark mode support

**To create:**
```bash
cd .codeflicker/skills/local-saas-app-expert
bash scripts/init-project.sh notes-app flask
```

### 3. Task Manager

A kanban-style task management board.

**Features:**
- Drag-and-drop columns
- Task prioritization
- Due dates
- Status tracking

**To create:**
```bash
cd .codeflicker/skills/local-saas-app-expert
bash scripts/init-project.sh task-manager express
```

## Example Structure

Each example follows the same structure:

```
example-app/
├── frontend/          # React frontend
├── backend/           # Express/Flask backend
├── scripts/           # Start/build scripts
└── README.md          # Example documentation
```

## Using Examples as Templates

You can use any example as a starting point:

1. Initialize a new project with `init-project.sh`
2. Customize the frontend components
3. Modify backend API endpoints
4. Update database schema

## Contributing Examples

To add a new example:

1. Create the example using `init-project.sh`
2. Implement unique features
3. Document in this README
4. Test full workflow (dev → build → production)
