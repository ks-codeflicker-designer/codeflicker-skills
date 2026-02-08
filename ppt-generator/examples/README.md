# PPT Generator Skill - 示例代码

本目录包含各种 PPT 生成和编辑的示例代码。

## 文件列表

### JavaScript (PptxGenJS)

- **`basic_presentation.js`** - 基础演示文稿示例
  - 封面、内容页、双栏布局
  - 展示文本、形状、颜色使用
  - 适合快速入门

- **`chart_example.js`** - 图表生成示例
  - 环形图、柱状图、折线图
  - 使用 ECharts + Puppeteer
  - 展示数据可视化最佳实践

### Python (python-pptx)

- **`edit_ppt_example.py`** - 编辑现有 PPT 示例
  - 模板变量替换
  - 添加新幻灯片
  - 提取文本内容

## 运行示例

### 前置条件

#### JavaScript 示例

```bash
npm install pptxgenjs puppeteer
```

#### Python 示例

```bash
pip install python-pptx
```

### 运行方法

#### JavaScript

```bash
# 基础示例
node basic_presentation.js

# 图表示例（需要 Puppeteer）
node chart_example.js
```

#### Python

```bash
python edit_ppt_example.py
```

## 输出文件

运行示例后会生成以下文件：

- `basic_presentation.pptx` - 基础演示文稿
- `chart_examples.pptx` - 带图表的演示文稿
- `template.pptx` - Python 生成的模板
- `edited_presentation.pptx` - 编辑后的文件
- `new_content.pptx` - 新添加内容的文件

## 学习路径

1. **初学者**: 先运行 `basic_presentation.js` 了解基础结构
2. **进阶**: 学习 `chart_example.js` 掌握图表生成
3. **编辑**: 使用 `edit_ppt_example.py` 学习编辑现有文件

## 自定义建议

基于这些示例，你可以：

- 修改配色方案（参考 SKILL.md 中的配色表）
- 调整布局和间距
- 添加更多数据源
- 集成自己的业务逻辑

## 常见问题

### Q: 图表生成失败？

确保已安装 Puppeteer 并且可以启动浏览器：

```bash
npm install puppeteer
# 如果遇到问题，尝试
PUPPETEER_SKIP_DOWNLOAD=true npm install puppeteer
```

### Q: 字体不显示？

确保使用系统已安装的字体，或替换为：
- macOS: `"Arial"`, `"Helvetica"`, `"Times"`
- Windows: `"Arial"`, `"Calibri"`, `"Times New Roman"`

### Q: 文件损坏？

检查：
1. 颜色格式（不要用 `#` 前缀）
2. 异步操作（使用 `await`）
3. 文件路径正确

## 更多资源

- 查看 [../pptxgenjs-guide.md](../pptxgenjs-guide.md) 了解详细 API
- 查看 [../editing-guide.md](../editing-guide.md) 了解编辑技巧
- 访问 [../SKILL.md](../SKILL.md) 了解设计最佳实践
