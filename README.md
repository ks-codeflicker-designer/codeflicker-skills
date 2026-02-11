# CodeFlicker Skills Repository

English | [中文](README.zh.md)

This repository contains a collection of CodeFlicker skills for various tasks.

## What is a Skill?

**Skill** is a **domain knowledge extension module** for the CodeFlicker AI programming assistant. It provides AI with professional guidance and best practices for specific tasks.

## Available Skills

### 1. **local-saas-app-expert** - Local SaaS Full-Stack Application Development Expert

A professional full-stack web application development toolkit with front-end and back-end separation architecture, supporting the creation of high-performance, modern local web applications.

**Core Features:**
- 🚀 **One-Click Initialization**: Automated scripts generate complete project structure (frontend + backend)
- ⚛️ **Modern Frontend Stack**: React 18 + TypeScript + Vite + Tailwind CSS v4
- 🔌 **Flexible Backend Options**: Node.js (Express) or Python (Flask)
- 🗄️ **Database Support**: SQLite / PostgreSQL / MySQL with initialization scripts
- 🎨 **Design System**: Avoid "AI cookie-cutter" styles with minimalist aesthetic guidelines
- 🔧 **Developer Experience**: Concurrent dev servers, CORS configuration, hot reload

**Tech Stack:**
- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui
- **Backend**: Express (Node.js) or Flask (Python) + RESTful API
- **Database**: SQLite (default) / PostgreSQL / MySQL
- **Icons**: Remix Icon

**Design Advantages:**
- Avoid over-centered layouts, purple gradients, and other AI fingerprints
- Minimalist color scheme (primarily black, white, gray)
- Borderless or micro-border design
- System font priority

**Project Structure:**
```
your-project/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── services/  # API call encapsulation
│   │   └── index.css  # Tailwind v4 @theme config
│   └── package.json
├── backend/           # Express/Flask backend
│   ├── server.js (or app.py)
│   ├── database.db    # SQLite database
│   └── package.json (or requirements.txt)
└── README.md
```

**Use Cases:**
- Local utility web apps (e.g., task management, note-taking systems)
- Data visualization dashboards
- Small-scale CRM/ERP systems
- Prototype demo projects

**Road Map:**
1. Support better UI styles, component libraries, icon libraries to improve aesthetics
2. Improve single-generation success rate
3. Develop version management and iteration documentation

**Benchmark:** [https://aistudio.google.com/](https://aistudio.google.com/)

**Details:** [src/local-saas-app-expert/SKILL.md](src/local-saas-app-expert/SKILL.md)

---

### 2. **ppt-generator** - PowerPoint Presentation Generator

A fully open-source PowerPoint presentation toolkit that supports creating, editing, and analyzing .pptx files.

**Core Features:**
- 📖 **Read PPT**: Extract text content using markitdown
- ✨ **Generate New PPT**: Based on PptxGenJS (Node.js), supports complex layouts and charts
- ✏️ **Edit Existing PPT**: Modify existing files using python-pptx
- 🖼️ **Preview PPT**: Convert to image thumbnails

**Design Advantages:**
- Avoid "cookie-cutter" AI-generated traces
- Provides 5 professional color schemes (Midnight Executive, Forest Moss, Coral Energy, etc.)
- Built-in font pairing and size specifications
- Uses ECharts + Puppeteer to generate high-quality charts (3x resolution)

**Use Cases:**
- Product introduction presentations
- Data analysis reports
- Teaching materials
- Business proposals

**Road Map:**
1. Improve aesthetics
2. Resolve chart editability
3. Support more layout styles and themes
4. Support more analytical models

**Benchmark:** [https://tosea.ai/](https://tosea.ai/)

**Details:** [src/ppt-generator/SKILL.md](src/ppt-generator/SKILL.md)

---

### 3. **pixel-action-game** - Pixel-Style Action Game Creator

Zero-dependency pure frontend pixel game development tool, supporting shooting, bullet-hell, side-scrolling, and other action games.

**Core Features:**
- 🎮 **Complete Game Framework**: Stage system, 4 boss types, special weapons, collision detection
- 🎵 **8-bit Music System**: 3 BGMs, Boss BGM, sound effects, drum synthesis (Web Audio API)
- 🖼️ **Pixel Rendering Engine**: Canvas pixel drawing, sprite animation
- 📺 **CRT Retro Effects**: WebGL post-processing (scanlines, barrel distortion, chromatic aberration)
- 🆎 **Built-in Pixel Font**: Ark Pixel open-source font (Chinese + English)

**Technical Features:**
- Pure HTML + CSS + JavaScript, no build tools required
- Can run directly from local `file://`
- Complete template code and resource files
- All customization points marked with `[Custom]` comments

**Use Cases:**
- Retro arcade-style games
- Bullet-hell shooting games
- Side-scrolling action games
- Browser mini-game prototypes

**Road Map:**
1. Support more game modes
2. Better game asset production pipeline (music/art)

**Benchmark:** [https://maker.taptap.cn/](https://maker.taptap.cn/)

**Details:** [src/pixel-action-game/SKILL.md](src/pixel-action-game/SKILL.md)

---

## How to Use?

When you make a request to CodeFlicker, the AI will automatically:
1. Identify the task type
2. Select the appropriate Skill
3. Complete the task according to the Skill's guidance

You can also explicitly request to use a specific Skill:
```
"Use local-saas-app-expert skill to help me create a task management application"
"Use ppt-generator skill to help me create a product introduction PPT"
"Use pixel-action-game skill to create a space shooting game"
```

## Contributing

When adding new skills:
1. Create a new directory for your skill under `src/`
2. Include a SKILL.md file as the entry point
3. Add comprehensive documentation and examples
4. Update this README with your skill description

## License

Each skill may have its own license. Please refer to the LICENSE file in each skill directory.
