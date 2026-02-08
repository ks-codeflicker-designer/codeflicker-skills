# Video Editor

一个极简主义风格的本地视频编辑器，支持实时滤镜效果和视频处理。

## 功能特性

### 核心功能
- ✅ 视频加载和播放
- ✅ 时间轴控制和精确定位
- ✅ 实时视频滤镜效果
- ✅ 音量控制
- ✅ 项目保存 (数据库存储)

### 视频效果
- **亮度** (Brightness): 0-200%
- **对比度** (Contrast): 0-200%
- **饱和度** (Saturation): 0-200%
- **灰度** (Grayscale): 0-100%
- **怀旧** (Sepia): 0-100%
- **模糊** (Blur): 0-20px

### 快速预设
- **Vibrant**: 提升亮度、对比度和饱和度
- **Black & White**: 完全灰度效果
- **Vintage**: 怀旧色调效果

## 技术栈

**前端:**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- HTML5 Canvas (视频处理)

**后端:**
- Node.js + Express
- SQLite (项目数据存储)
- better-sqlite3

## 快速开始

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
pnpm install
```

### 启动开发服务器

**方式 1: 使用启动脚本 (推荐)**
```bash
bash scripts/start.sh
```

**方式 2: 手动启动**

终端 1 - 后端:
```bash
cd backend
npm run dev
```

终端 2 - 前端:
```bash
cd frontend
pnpm dev
```

应用将在以下地址运行:
- 前端: http://localhost:5173
- 后端: http://localhost:3000

## 使用说明

### 1. 加载视频
点击顶部的 "Load Video" 按钮，选择本地视频文件（支持 mp4, webm, mov 等格式）

### 2. 播放控制
- **播放/暂停**: 点击播放按钮
- **时间轴**: 点击时间轴任意位置跳转
- **音量**: 使用音量滑块调整

### 3. 应用效果
在右侧效果面板调整各项参数:
- 拖动滑块实时预览效果
- 使用快速预设一键应用
- 点击 "Reset All" 重置所有效果

### 4. 导出视频
点击 "Export" 按钮导出应用效果后的视频

> 注意: 当前导出功能为占位符，完整实现需要使用 MediaRecorder API

## 项目结构

```
video-editor/
├── frontend/                 # React 前端
│   ├── src/
│   │   ├── components/       # 视频编辑器组件
│   │   │   ├── VideoPlayer.tsx    # 视频播放器 (Canvas)
│   │   │   ├── Timeline.tsx       # 时间轴控件
│   │   │   └── EffectsPanel.tsx   # 效果面板
│   │   ├── services/
│   │   │   └── api.ts        # API 服务层
│   │   ├── App.tsx           # 主应用组件
│   │   └── main.tsx
│   └── package.json
│
├── backend/                  # Express 后端
│   ├── app.js                # 主服务器文件
│   ├── db/                   # SQLite 数据库
│   │   └── app.db
│   └── package.json
│
└── scripts/                  # 自动化脚本
    ├── start.sh              # 启动开发服务器
    └── build.sh              # 生产构建
```

## 数据库结构

### Projects 表
```sql
CREATE TABLE projects (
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
```

### Clips 表
```sql
CREATE TABLE clips (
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
```

## API 端点

### Projects
- `GET /api/projects` - 获取所有项目
- `GET /api/projects/:id` - 获取单个项目（包含 clips）
- `POST /api/projects` - 创建新项目
- `PUT /api/projects/:id` - 更新项目
- `DELETE /api/projects/:id` - 删除项目

### Clips
- `GET /api/projects/:projectId/clips` - 获取项目的所有片段
- `POST /api/projects/:projectId/clips` - 创建新片段
- `DELETE /api/clips/:id` - 删除片段

## 视频处理原理

### Canvas 实时渲染
视频通过 HTML5 Canvas 实时渲染，使用 CSS filter 属性应用效果:

```typescript
ctx.filter = `brightness(110%) contrast(110%) saturate(120%)`;
ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
```

### 效果叠加
多个效果可以叠加应用，按照以下顺序处理:
1. Brightness (亮度)
2. Contrast (对比度)
3. Saturation (饱和度)
4. Grayscale (灰度)
5. Sepia (怀旧)
6. Blur (模糊)

## 设计理念

遵循极简主义设计原则:
- ❌ 避免: 过度居中、紫色渐变、统一圆角、Inter 字体
- ✅ 采用: 清晰布局、合理间距、视觉层次
- ✅ 采用: 极简配色、无边框/细边框
- ✅ 采用: 系统字体

## 未来改进

- [ ] 完整的视频导出功能 (MediaRecorder API)
- [ ] 多片段时间轴编辑
- [ ] 音频轨道控制
- [ ] 更多视频转场效果
- [ ] 文字和贴纸叠加
- [ ] 视频裁剪和旋转
- [ ] 关键帧动画

## 浏览器兼容性

- Chrome/Edge: 完全支持
- Firefox: 完全支持
- Safari: 部分支持（某些效果可能有差异）

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request!
