# CodeFlicker Skill 使用指南

## 什么是 Skill？

**Skill** 是 CodeFlicker AI 编程助手的**领域知识扩展模块**，它为 AI 提供特定任务的专业指导和最佳实践。

## 已有的 Skills

### 1. **ppt-generator** - PPT 演示文稿生成器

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

**详见：** [ppt-generator/SKILL.md](ppt-generator/SKILL.md)

---

### 2. **pixel-action-game** - 像素风格动作游戏制作器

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

**详见：** [pixel-action-game/SKILL.md](pixel-action-game/SKILL.md)

---

## 如何使用？

当你向 CodeFlicker 发起请求时，AI 会自动：
1. 识别任务类型
2. 选择合适的 Skill
3. 按照 Skill 的指导完成任务

你也可以明确要求使用某个 Skill：
```
"使用 ppt-generator skill 帮我创建一个产品介绍 PPT"
"使用 pixel-action-game skill 创建一个太空射击游戏"
```

## 更多信息

- 查看 [README.md](README.md) 了解项目结构
- 查看各 Skill 目录下的文档了解详细用法和示例
