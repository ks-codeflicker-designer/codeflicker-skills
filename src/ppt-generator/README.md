# PPT Generator Skill

完全开源的 PowerPoint 演示文稿生成器，基于您的实践经验构建。

## 🎯 功能特性

- ✅ **创建新 PPT** - 使用 PptxGenJS 从零创建专业演示文稿
- ✅ **编辑现有 PPT** - 使用 python-pptx 修改和更新文件
- ✅ **高质量图表** - ECharts + Puppeteer 生成无失真数据可视化
- ✅ **模板支持** - 变量替换和批量生成
- ✅ **质量检查** - 内容和视觉检查工具
- ✅ **完全开源** - MIT 许可证

## 📁 目录结构

```
.codeflicker/skills/ppt-generator/
├── SKILL.md                    # 核心文档和设计指南
├── LICENSE                     # MIT 许可证
├── README.md                   # 本文件
├── pptxgenjs-guide.md          # PptxGenJS 完整指南
├── editing-guide.md            # 编辑现有 PPT 指南
├── scripts/
│   ├── convert_to_images.py    # PPT 转图片（用于视觉检查）
│   └── extract_text.py         # 提取文本内容
├── examples/
│   ├── basic_presentation.js   # 基础示例
│   ├── chart_example.js        # 图表示例
│   ├── edit_ppt_example.py     # 编辑示例
│   └── README.md               # 示例说明
└── templates/                  # 模板配置（待扩展）
```

## 🚀 快速开始

### 1. 安装依赖

#### JavaScript (PptxGenJS)

```bash
npm install -g pptxgenjs puppeteer
```

#### Python (编辑和工具)

```bash
pip install "markitdown[pptx]" python-pptx Pillow
```

#### 系统工具

- **LibreOffice**: PDF 转换
  - macOS: `brew install libreoffice`
  - Ubuntu: `apt-get install libreoffice`

- **Poppler**: PDF 转图片
  - macOS: `brew install poppler`
  - Ubuntu: `apt-get install poppler-utils`

### 2. 运行示例

```bash
# 创建基础 PPT
cd .codeflicker/skills/ppt-generator/examples
node basic_presentation.js

# 创建带图表的 PPT
node chart_example.js

# Python 编辑示例
python edit_ppt_example.py
```

### 3. 使用辅助工具

```bash
# 提取 PPT 文本
python scripts/extract_text.py your_file.pptx

# 转换为图片（用于视觉检查）
python scripts/convert_to_images.py your_file.pptx output_dir/
```

## 📖 文档导航

| 文档 | 用途 |
|------|------|
| [SKILL.md](SKILL.md) | 核心功能、设计原则、质量检查流程 |
| [pptxgenjs-guide.md](pptxgenjs-guide.md) | PptxGenJS 完整 API 和示例 |
| [editing-guide.md](editing-guide.md) | 使用 Python 编辑现有 PPT |
| [examples/README.md](examples/README.md) | 示例代码说明 |

## 🎨 核心设计原则

### 避免 AI 生成痕迹

❌ 不要使用：
- 标题下方的装饰线
- 低对比度文本
- 千篇一律的布局

✅ 推荐：
- 使用留白代替装饰线
- 选择主题相关的独特配色
- 每页使用不同布局

### 配色示例

```javascript
// 午夜行政主题
const COLORS = {
  primary: "1E2761",    // 海军蓝
  secondary: "CADCFC",  // 冰蓝
  accent: "FFFFFF"      // 白色
};

// 海洋渐变主题
const COLORS = {
  primary: "065A82",    // 深蓝
  secondary: "1C7293",  // 青色
  accent: "21295C"      // 午夜蓝
};
```

## ⚠️ 关键要点

### 图表生成

**必须使用 ECharts + Puppeteer**，不要使用原生 `slide.addChart()` API：

```javascript
// ✅ 正确方式
await createChartImage(chartOption, 'chart.png', 6, 4);
slide.addImage({ path: 'chart.png', x: 2, y: 1.5, w: 6, h: 4 });

// ❌ 错误方式
slide.addChart(pres.ChartType.pie, data, options);  // 样式控制差、易失真
```

### 颜色格式

```javascript
// ✅ PPTXGenJS - 不要用 # 前缀
slide.background = { color: "1E2761" };

// ❌ 错误
slide.background = { color: "#1E2761" };

// ✅ HTML/CSS - 必须用 # 前缀
const chartColors = ['#065A82', '#1C7293'];
```

### 文本布局

```javascript
// ✅ 使用 breakLine 换行
slide.addText([
  { text: "第一行", options: { breakLine: true } },
  { text: "第二行", options: { breakLine: true } }
]);

// ❌ 不换行会连在一起
slide.addText([
  { text: "第一行" },
  { text: "第二行" }
]);
```

## 🔍 质量检查

### 内容检查

```bash
python -m markitdown output.pptx
```

检查内容缺失、拼写错误、顺序问题。

### 视觉检查（必须）

```bash
python scripts/convert_to_images.py output.pptx images/
```

**使用子代理检查图片**，查找：
- 元素重叠
- 文本溢出
- 间距不均
- 低对比度

## 📦 基于您的实践

这个 Skill 整合了您在以下项目中的经验：

- ✅ **动态光标模式** (Cursor Pattern) - 避免元素重叠
- ✅ **防失真图表** - 尺寸匹配和高分辨率截图
- ✅ **配色方案** - Ocean Gradient、Midnight Executive 等
- ✅ **Pre-Generation Checklist** - 生成前的强制检查

## 📄 许可证

**MIT License** - 完全开源，可自由使用、修改和分发。

详见 [LICENSE](LICENSE) 文件。

## 🤝 贡献

这是您的个人 Skill，您可以：

- 添加新的配色方案到 `SKILL.md`
- 扩展示例代码
- 创建模板配置文件
- 改进辅助脚本

## 🔗 相关资源

- [PptxGenJS 官方文档](https://gitbrent.github.io/PptxGenJS/)
- [python-pptx 文档](https://python-pptx.readthedocs.io/)
- [ECharts 配置手册](https://echarts.apache.org/zh/option.html)
- [Puppeteer API](https://pptr.dev/)

---

**Happy Presenting! 🎉**
