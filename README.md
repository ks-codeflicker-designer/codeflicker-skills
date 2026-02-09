# CodeFlicker Skills Repository

This repository contains a collection of CodeFlicker skills for various tasks.

[产品介绍](https://codeflicker.corp.kuaishou.com/flow/share/1PVHte_Gosevq-440XTFef)

## 什么是 Skill？

**Skill** 是 CodeFlicker AI 编程助手的**领域知识扩展模块**，它为 AI 提供特定任务的专业指导和最佳实践。

## Available Skills

### 1. **local-saas-app-expert** - 本地 SaaS 全栈应用开发专家

专业的全栈 Web 应用开发工具包，采用前后端分离架构，支持创建高性能、现代化的本地 Web 应用。

**核心功能：**
- 🚀 **一键初始化**：自动化脚本生成完整项目结构（前端+后端）
- ⚛️ **现代前端栈**：React 18 + TypeScript + Vite + Tailwind CSS v4
- 🔌 **灵活后端选项**：Node.js (Express) 或 Python (Flask)
- 🗄️ **数据库支持**：SQLite / PostgreSQL / MySQL，含初始化脚本
- 🎨 **设计系统**：避免"AI 千篇一律"风格，极简美学指南
- 🔧 **开发体验**：并发开发服务器、CORS 配置、热重载

**技术架构：**
- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui
- **Backend**: Express (Node.js) 或 Flask (Python) + RESTful API
- **Database**: SQLite (默认) / PostgreSQL / MySQL
- **Icons**: Remix Icon

**设计优势：**
- 避免过度居中布局、紫色渐变等 AI 痕迹
- 极简色彩方案（黑白灰为主）
- 无边框或微边框设计
- 系统字体优先

**项目结构：**
```
your-project/
├── frontend/          # React + Vite 前端
│   ├── src/
│   │   ├── components/
│   │   ├── services/  # API 调用封装
│   │   └── index.css  # Tailwind v4 @theme 配置
│   └── package.json
├── backend/           # Express/Flask 后端
│   ├── server.js (或 app.py)
│   ├── database.db    # SQLite 数据库
│   └── package.json (或 requirements.txt)
└── README.md
```

**适用场景：**
- 本地工具型 Web 应用（如任务管理、笔记系统）
- 数据可视化看板
- 小型 CRM/ERP 系统
- 原型演示项目

**Road Map：**
1. 支持更好的 UI 样式，组件库，图标库，提升美观度
2. 提升单次生成成功率
3. 开发版本管理和迭代文档

**对标：** [https://aistudio.google.com/](https://aistudio.google.com/)

**详见：** [src/local-saas-app-expert/SKILL.md](src/local-saas-app-expert/SKILL.md)

---

### 2. **ppt-generator** - PPT 演示文稿生成器

一个完全开源的 PowerPoint 演示文稿工具包，支持创建、编辑和分析 .pptx 文件。

**核心功能：**
- 📖 **读取 PPT**：使用 markitdown 提取文本内容
- ✨ **生成新 PPT**：基于 PptxGenJS (Node.js)，支持复杂布局和图表
- ✏️ **编辑现有 PPT**：使用 python-pptx 修改已有文件
- 🖼️ **预览 PPT**：转换为图片缩略图

**设计优势：**
- 避免 AI 生成的"千篇一律"痕迹
- 提供 5 种专业配色方案（午夜行政、森林苔藓、珊瑚活力等）
- 内置字体搭配和尺寸规范
- 使用 ECharts + Puppeteer 生成高质量图表（3x 分辨率）

**适用场景：**
- 产品介绍演示文稿
- 数据分析报告
- 教学课件
- 商业提案

**Road Map：**
1. 提升美观度
2. 解决图表可编辑性
3. 支持更多排版样式，主题
4. 支持更多分析模型

**对标：** [https://tosea.ai/](https://tosea.ai/)

**详见：** [src/ppt-generator/SKILL.md](src/ppt-generator/SKILL.md)

---

### 3. **pixel-action-game** - 像素风格动作游戏制作器

零依赖的纯前端像素游戏开发工具，支持创建射击、弹幕、横版等动作游戏。

**核心功能：**
- 🎮 **完整游戏框架**：关卡系统、4 种 Boss、特殊武器、碰撞检测
- 🎵 **8-bit 音乐系统**：3 首 BGM、Boss BGM、音效、鼓组合成（Web Audio API）
- 🖼️ **像素渲染引擎**：Canvas 像素绘制、精灵动画
- 📺 **CRT 复古效果**：WebGL 后处理（扫描线、桶形失真、色差）
- 🆎 **像素字体内置**：Ark Pixel 开源字体（中文+英文）

**技术特点：**
- 纯 HTML + CSS + JavaScript，无需构建工具
- 本地 `file://` 可直接运行
- 完整模板代码和资源文件
- 所有自定义点标注 `[自定义]` 注释

**适用场景：**
- 复古街机风格游戏
- 弹幕射击游戏
- 横版动作游戏
- 浏览器小游戏原型

**Road Map：**
1. 支持更多游戏模式
2. 更好的游戏物料生产链路（音乐/美术）

**对标：** [https://maker.taptap.cn/](https://maker.taptap.cn/)

**详见：** [src/pixel-action-game/SKILL.md](src/pixel-action-game/SKILL.md)

---

## 如何使用？

当你向 CodeFlicker 发起请求时，AI 会自动：
1. 识别任务类型
2. 选择合适的 Skill
3. 按照 Skill 的指导完成任务

你也可以明确要求使用某个 Skill：
```
"使用 local-saas-app-expert skill 帮我创建一个任务管理应用"
"使用 ppt-generator skill 帮我创建一个产品介绍 PPT"
"使用 pixel-action-game skill 创建一个太空射击游戏"
```

## Contributing

When adding new skills:
1. Create a new directory for your skill under `src/`
2. Include a SKILL.md file as the entry point
3. Add comprehensive documentation and examples
4. Update this README with your skill description

## License

Each skill may have its own license. Please refer to the LICENSE file in each skill directory.


[https://codeflicker.corp.kuaishou.com/flow/share/1PVHte_Gosevq-440XTFe]: https://codeflicker.corp.kuaishou.com/flow/share/1PVHte_Gosevq-440XTFe