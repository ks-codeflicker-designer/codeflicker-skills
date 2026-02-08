---
name: ppt-generator
description: "A comprehensive toolkit for creating, editing, and analyzing PowerPoint presentations. Supports both reading existing .pptx files and generating new presentations from scratch using modern design principles and open-source libraries."
license: MIT
author: wangyihan
version: 1.0.0
---

# PPT Generator Skill

一个完全开源的 PowerPoint 演示文稿生成器，支持创建、编辑和分析 .pptx 文件。

## 快速参考

| 任务 | 工具/方法 |
|------|-----------|
| 阅读PPT内容 | `python -m markitdown file.pptx` |
| 生成新PPT | 参考 [pptxgenjs-guide.md](pptxgenjs-guide.md) |
| 编辑现有PPT | 参考 [editing-guide.md](editing-guide.md) |
| 预览PPT | `python scripts/convert_to_images.py file.pptx` |

---

## 核心功能

### 1. 读取和分析PPT

使用 `markitdown` 提取文本内容：

```bash
python -m markitdown presentation.pptx
```

使用辅助脚本生成缩略图预览：

```bash
python scripts/convert_to_images.py presentation.pptx output_dir/
```

### 2. 创建新PPT

**推荐使用 PptxGenJS (Node.js)**

详见 [pptxgenjs-guide.md](pptxgenjs-guide.md)

核心优势：
- 支持复杂布局和图表
- 使用 ECharts + Puppeteer 生成高质量图表
- 完全可编程的设计控制

### 3. 编辑现有PPT

详见 [editing-guide.md](editing-guide.md)

---

## 设计原则

### 避免 AI 生成的"痕迹"

❌ **不要使用的元素：**
- 标题下方的装饰线（Accent lines under titles）
- 低对比度的文本（Light gray text on white background）
- 千篇一律的布局（Same layout on every slide）
- 居中对齐的正文（Centered body text）

✅ **推荐做法：**
- 使用留白而非装饰线
- 选择与主题相关的独特配色
- 每页使用不同布局（双栏、网格、卡片等）
- 正文左对齐，仅标题居中

### 配色方案

选择与主题匹配的配色，不要使用通用蓝色。

| 主题 | 主色 | 辅助色 | 强调色 |
|------|------|--------|--------|
| **午夜行政** | `1E2761` (海军蓝) | `CADCFC` (冰蓝) | `FFFFFF` (白色) |
| **森林苔藓** | `2C5F2D` (森林绿) | `97BC62` (苔绿) | `F5F5F5` (米白) |
| **珊瑚活力** | `F96167` (珊瑚) | `F9E795` (金色) | `2F3C7E` (海军蓝) |
| **海洋渐变** | `065A82` (深蓝) | `1C7293` (青色) | `21295C` (午夜蓝) |
| **木炭极简** | `36454F` (木炭) | `F2F2F2` (浅灰) | `212121` (黑色) |

### 字体搭配

| 标题字体 | 正文字体 |
|----------|----------|
| Georgia | Calibri |
| Arial Black | Arial |
| Cambria | Calibri |
| Trebuchet MS | Calibri |

### 字体大小规范

| 元素 | 大小 |
|------|------|
| 幻灯片标题 | 36-44pt 加粗 |
| 章节标题 | 20-24pt 加粗 |
| 正文 | 14-16pt |
| 注释 | 10-12pt 淡色 |

---

## 质量检查流程

**假设存在问题，你的任务是找到它们。**

### 内容检查

```bash
python -m markitdown output.pptx
```

检查：
- 内容缺失
- 拼写错误
- 顺序错误

### 视觉检查

**⚠️ 必须使用子代理进行检查** — 即使只有 2-3 页。

转换为图片后检查：

```bash
python scripts/convert_to_images.py output.pptx images/
```

检查清单：
- **元素超出边界**（内容触及或超出幻灯片边缘）
- 元素重叠（文本穿过形状、线条穿过文字）
- 文本溢出或被截断
- 间距不均（某处拥挤，某处空旷）
- 页边距不足（< 0.5"）
- 低对比度文本
- 图表模糊或失真
- 遗留的占位符内容

### 验证循环

1. 生成幻灯片 → 转换为图片 → 检查
2. **列出发现的问题**（如果未发现，更仔细地检查）
3. 修复问题
4. **重新验证受影响的幻灯片**
5. 重复直到完整检查未发现新问题

**在至少完成一次修复和验证循环之前，不要声称成功。**

---

## 依赖项

### Python 依赖
```bash
pip install "markitdown[pptx]"  # 文本提取
pip install Pillow              # 图像处理
pip install python-pptx         # PPT 编辑（可选）
```

### Node.js 依赖
```bash
npm install -g pptxgenjs        # PPT 生成
npm install puppeteer           # 图表截图
npm install echarts             # 数据可视化（可选，通过CDN也可）
```

### 系统依赖
- LibreOffice (`soffice`) - PDF 转换
- Poppler (`pdftoppm`) - PDF 转图片

---

## 目录结构

```
ppt-generator/
├── SKILL.md                    # 本文件
├── LICENSE                     # MIT 许可证
├── pptxgenjs-guide.md          # PptxGenJS 详细指南
├── editing-guide.md            # 编辑现有PPT指南
├── scripts/
│   ├── convert_to_images.py    # PPT 转图片
│   └── extract_text.py         # 提取文本工具
├── examples/
│   ├── basic_presentation.js   # 基础示例
│   ├── chart_example.js        # 图表示例
│   └── advanced_layout.js      # 高级布局示例
└── templates/
    └── corporate_template.json # 企业模板配置

```

---

## 最佳实践

1. **图表生成必须使用 Puppeteer**
   - 不要使用原生 `slide.addChart()` API
   - 使用 ECharts + Puppeteer 截图方案
   - 确保图表分辨率与PPT预留尺寸匹配
   - **使用 `deviceScaleFactor: 3` 确保超高清晰度**（推荐）

2. **颜色格式规范**
   - PPTXGenJS: 不要使用 `#` 前缀（如 `"FF0000"`）
   - HTML/CSS: 必须使用 `#` 前缀（如 `"#FF0000"`）
   - 不要使用 8 字符十六进制颜色（会损坏文件）

3. **文本布局**
   - 使用 `breakLine: true` 在文本数组项之间换行
   - 使用 `bullet: true` 创建项目符号（不要用 unicode "•"）
   - 对齐形状时设置 `margin: 0`

4. **形状选项**
   - 为每个形状创建新的选项对象（避免对象重用）
   - 阴影 `offset` 必须非负（向上阴影使用 `angle: 270`）

5. **布局边界检查与对称性**（⚠️ 关键）
   - 16:9 幻灯片尺寸：10" x 5.625"
   - **左右 padding 必须相等**（推荐各 0.5"）
   - 可用宽度 = 10 - leftPadding - rightPadding
   - 多卡片布局计算公式：
     ```
     cardW = (availableWidth - (cardCount-1) × cardGap) / cardCount
     ```
   - 验证公式：
     ```
     leftPadding + (cardCount × cardW) + ((cardCount-1) × cardGap) + rightPadding = 10
     ```
   - 生成前计算并验证左右边距是否对称

---

## 许可证

MIT License - 完全开源，可自由使用、修改和分发。

详见 [LICENSE](LICENSE) 文件。
