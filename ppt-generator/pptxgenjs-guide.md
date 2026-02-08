# PptxGenJS 完整指南

使用 PptxGenJS 库从零创建专业的 PowerPoint 演示文稿。

---

## 目录
1. [快速开始](#快速开始)
2. [基础结构](#基础结构)
3. [图表生成（必读）](#图表生成)
4. [布局和设计](#布局和设计)
5. [常见陷阱](#常见陷阱)
6. [完整示例](#完整示例)

---

## 快速开始

### 安装依赖

```bash
npm install pptxgenjs puppeteer
```

### 最简示例

```javascript
const PptxGenJS = require("pptxgenjs");

const pres = new PptxGenJS();
pres.layout = "LAYOUT_16x9";

let slide = pres.addSlide();
slide.addText("Hello World", {
  x: 1, y: 1, w: 8, h: 1,
  fontSize: 44, bold: true
});

await pres.writeFile({ fileName: "demo.pptx" });
```

---

## 基础结构

### 初始化演示文稿

```javascript
const pres = new PptxGenJS();
pres.layout = "LAYOUT_16x9";  // 或 "LAYOUT_4x3"
pres.title = "My Presentation";
pres.author = "Your Name";
```

### 添加幻灯片

```javascript
let slide = pres.addSlide();

// 设置背景
slide.background = { color: "1E2761" };

// 或使用图片背景
slide.background = { path: "path/to/image.png" };
```

### 添加文本

```javascript
slide.addText("标题文本", {
  x: 1,           // 水平位置（英寸）
  y: 0.5,         // 垂直位置（英寸）
  w: 8,           // 宽度（英寸）
  h: 1,           // 高度（英寸）
  fontSize: 36,
  bold: true,
  color: "FFFFFF",
  align: "center",
  fontFace: "Arial"
});
```

### 添加形状

```javascript
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0.5, y: 2, w: 4, h: 3,
  fill: { color: "065A82" },
  line: { color: "1C7293", width: 2 }
});
```

---

## 图表生成

**⚠️ 关键规则：不要使用 `slide.addChart()` API**

原生图表 API 存在以下问题：
- 样式控制有限
- 容易产生失真
- 难以自定义

### 推荐方案：ECharts + Puppeteer

#### 完整流程

```javascript
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

async function createChartImage(chartOption, outputPath, widthInches, heightInches) {
  // 计算像素尺寸（防止失真）
  const density = 100;  // DPI
  const widthPx = Math.round(widthInches * density);
  const heightPx = Math.round(heightInches * density);

  // 创建 HTML 页面
  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
      <meta charset="utf-8">
      <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
      <style>
          body, html { margin: 0; padding: 0; overflow: hidden; background: transparent; }
          #main { width: ${widthPx}px; height: ${heightPx}px; }
      </style>
  </head>
  <body>
      <div id="main"></div>
      <script>
          var myChart = echarts.init(document.getElementById('main'));
          var option = ${JSON.stringify(chartOption)};
          option.animation = false;
          option.backgroundColor = 'rgba(0,0,0,0)'; // 透明背景
          myChart.setOption(option);
      </script>
  </body>
  </html>`;

  // 写入临时 HTML 文件
  const tempHtml = `temp_chart_${Date.now()}.html`;
  fs.writeFileSync(tempHtml, htmlContent);

  // 使用 Puppeteer 截图
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  
  await page.setViewport({ 
    width: widthPx, 
    height: heightPx, 
    deviceScaleFactor: 3  // 3x 超高清截图（推荐）
  });
  
  await page.goto('file://' + path.resolve(tempHtml));
  await new Promise(r => setTimeout(r, 800));  // 等待渲染
  
  await page.screenshot({ 
    path: outputPath, 
    omitBackground: true  // 透明背景
  });
  
  await browser.close();
  
  // 清理临时文件
  if (fs.existsSync(tempHtml)) fs.unlinkSync(tempHtml);
}
```

#### 使用示例

```javascript
(async () => {
  const pres = new PptxGenJS();
  let slide = pres.addSlide();

  // 1. 定义 ECharts 配置
  const chartOption = {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],  // 环形图
      data: [
        { value: 335, name: 'Category A' },
        { value: 234, name: 'Category B' },
        { value: 154, name: 'Category C' }
      ],
      itemStyle: {
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        fontSize: 14,
        fontWeight: 'bold'
      }
    }]
  };

  // 2. 生成图表图片
  await createChartImage(
    chartOption, 
    'chart.png', 
    6,    // 宽度（英寸）
    4     // 高度（英寸）
  );

  // 3. 插入到幻灯片
  slide.addImage({
    path: 'chart.png',
    x: 2, y: 1.5, w: 6, h: 4
  });

  await pres.writeFile({ fileName: 'output.pptx' });
  
  // 4. 清理图片文件
  if (fs.existsSync('chart.png')) fs.unlinkSync('chart.png');
})();
```

### 防失真关键点

1. **尺寸匹配**：HTML canvas 尺寸必须与 PPT 插入尺寸成比例
   ```javascript
   // 如果 PPT 中图表是 6" x 4"
   // HTML 应该是 600px x 400px（density=100）
   ```

2. **超高分辨率**：使用 `deviceScaleFactor: 3` 生成 3x 分辨率图片（推荐）
   - 2x 分辨率适用于一般场景
   - **3x 分辨率可显著提升清晰度**，特别适合包含文字或细节的图表
   - Puppeteer 会自动按比例缩放，插入 PPT 时保持原始尺寸

3. **透明背景**：确保图表与幻灯片背景融合

4. **布局安全边界与对称性**（关键）
   - 16:9 幻灯片：总宽度 10 英寸，高度 5.625 英寸
   - **左右边距必须相等**（推荐各 0.5 英寸）
   - 可用宽度 = 10 - leftPadding - rightPadding = 9"
   - 卡片宽度计算：`cardW = (availableWidth - (cardCount-1) × cardGap) / cardCount`
   - 验证公式：`leftPadding + (cardCount × cardW) + ((cardCount-1) × cardGap) + rightPadding = 10`

---

## 布局和设计

### 文本数组（项目符号列表）

```javascript
slide.addText([
  { text: "第一点", options: { fontSize: 18, bold: true, breakLine: true } },
  { text: "详细说明", options: { fontSize: 14, indentLevel: 1, breakLine: true } },
  { text: "第二点", options: { fontSize: 18, bold: true, breakLine: true } }
], {
  x: 1, y: 2, w: 8, h: 4,
  bullet: true
});
```

**⚠️ 重要：** 必须使用 `breakLine: true` 换行，否则文本会连在一起。

### 双栏布局

```javascript
// 左栏
slide.addText("左侧内容", {
  x: 0.5, y: 1.5, w: 4.5, h: 4,
  fontSize: 14
});

// 右栏
slide.addImage({
  path: "image.png",
  x: 5.5, y: 1.5, w: 4, h: 4
});
```

### 卡片式布局

**⚠️ 重要：确保左右对称 padding**

```javascript
// 16:9 幻灯片尺寸：10" x 5.625"
// 左右对称布局：leftPadding = rightPadding = 0.5"
// 可用宽度 = 10 - 0.5 - 0.5 = 9"

const cardCount = 3;
const leftPadding = 0.5;  // 左边距
const rightPadding = 0.5; // 右边距（必须与左边距相等）
const availableWidth = 10 - leftPadding - rightPadding;  // 9"

// 计算卡片参数
const cardGap = 0.3;      // 卡片间距
// 公式: cardCount × cardW + (cardCount-1) × cardGap = availableWidth
// 求解: cardW = (availableWidth - (cardCount-1) × cardGap) / cardCount
const cardW = (availableWidth - (cardCount - 1) * cardGap) / cardCount;
// 结果: cardW = (9 - 2 × 0.3) / 3 = 2.8

const cardH = 2;
const startX = leftPadding;

// 验证右侧边距（应该等于 rightPadding）
const totalContentWidth = (cardCount * cardW) + ((cardCount - 1) * cardGap);
const actualRightPadding = 10 - startX - totalContentWidth;
console.log(`右侧边距验证: ${actualRightPadding}" (预期: ${rightPadding}")`);

if (Math.abs(actualRightPadding - rightPadding) > 0.01) {
  throw new Error("左右边距不对称！");
}

const cardY = 1.5;

for (let i = 0; i < cardCount; i++) {
  const cardX = startX + i * (cardW + cardGap);
  
  // 卡片背景
  slide.addShape(pres.shapes.RECTANGLE, {
    x: cardX, y: cardY, w: cardW, h: cardH,
    fill: { color: "F0F4F8" },
    line: { color: "065A82", width: 3, side: "t" }
  });
  
  // 卡片标题
  slide.addText(`卡片 ${i+1}`, {
    x: cardX + 0.2, y: cardY + 0.2, w: cardW - 0.4, h: 0.5,
    fontSize: 20, bold: true, color: "065A82"
  });
  
  // 卡片内容
  slide.addText("这里是卡片内容...", {
    x: cardX + 0.2, y: cardY + 0.8, w: cardW - 0.4, h: 1,
    fontSize: 14
  });
}
```

### 动态垂直布局（光标模式）

避免元素重叠的最佳实践：

```javascript
let yPos = 1.5;  // 初始垂直位置
const spacing = 0.3;  // 间距

// 标题
slide.addText("Section 1", {
  x: 1, y: yPos, w: 8, h: 0.6,
  fontSize: 24, bold: true
});
yPos += 0.6 + spacing;

// 内容
slide.addText("内容段落...", {
  x: 1, y: yPos, w: 8, h: 1,
  fontSize: 14
});
yPos += 1 + spacing;

// 图表
slide.addImage({
  path: "chart.png",
  x: 2, y: yPos, w: 6, h: 3
});
yPos += 3 + spacing;
```

---

## 常见陷阱

### ❌ 颜色格式错误

```javascript
// 错误 - 不要使用 # 前缀
slide.background = { color: "#1E2761" };

// 正确
slide.background = { color: "1E2761" };

// 错误 - 8 字符颜色会损坏文件
fill: { color: "00000020" }

// 正确 - 使用 opacity 属性
fill: { color: "000000", transparency: 80 }
```

### ❌ 文本布局错误

```javascript
// 错误 - 文本会连在一起
slide.addText([
  { text: "Line 1" },
  { text: "Line 2" }
]);

// 正确 - 使用 breakLine
slide.addText([
  { text: "Line 1", options: { breakLine: true } },
  { text: "Line 2", options: { breakLine: true } }
]);
```

### ❌ 对象重用

```javascript
// 错误 - 选项对象会被修改
const shapeOpts = { x: 1, y: 1, w: 2, h: 2, fill: { color: "FF0000" } };
slide.addShape(pres.shapes.RECTANGLE, shapeOpts);
slide.addShape(pres.shapes.RECTANGLE, shapeOpts);  // 可能出错

// 正确 - 每次创建新对象
slide.addShape(pres.shapes.RECTANGLE, { x: 1, y: 1, w: 2, h: 2, fill: { color: "FF0000" } });
slide.addShape(pres.shapes.RECTANGLE, { x: 4, y: 1, w: 2, h: 2, fill: { color: "00FF00" } });
```

### ❌ 异步处理错误

```javascript
// 错误 - 未等待图表生成完成
createChartImage(chartOpt, 'chart.png', 6, 4);
slide.addImage({ path: 'chart.png', x: 2, y: 1.5, w: 6, h: 4 });

// 正确 - 使用 await
await createChartImage(chartOpt, 'chart.png', 6, 4);
slide.addImage({ path: 'chart.png', x: 2, y: 1.5, w: 6, h: 4 });
```

---

## 完整示例

### 基础企业报告

```javascript
const PptxGenJS = require("pptxgenjs");

(async () => {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_16x9";
  
  const COLORS = {
    primary: "1E2761",
    secondary: "CADCFC",
    accent: "7A9E9F",
    bgLight: "F5F7FA",
    textDark: "1E2761",
    textLight: "FFFFFF"
  };

  // 封面
  let slide1 = pres.addSlide();
  slide1.background = { color: COLORS.primary };
  
  slide1.addText("2025 年度报告", {
    x: 0.5, y: 2.5, w: 9, h: 1.5,
    fontSize: 48, bold: true, color: COLORS.textLight,
    align: "center", fontFace: "Arial"
  });
  
  slide1.addText("Business Intelligence Division", {
    x: 0.5, y: 4, w: 9, h: 0.8,
    fontSize: 24, color: COLORS.secondary,
    align: "center"
  });

  // 内容页
  let slide2 = pres.addSlide();
  slide2.background = { color: COLORS.bgLight };
  
  // 标题栏
  slide2.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: "100%", h: 1,
    fill: { color: COLORS.primary }
  });
  
  slide2.addText("关键发现", {
    x: 0.5, y: 0.2, w: 9, h: 0.6,
    fontSize: 28, bold: true, color: COLORS.textLight
  });
  
  // 内容
  slide2.addText([
    { text: "收入增长 25%", options: { fontSize: 18, bold: true, breakLine: true } },
    { text: "同比上升，超出预期目标", options: { fontSize: 14, indentLevel: 1, breakLine: true } },
    { text: "用户增长 40%", options: { fontSize: 18, bold: true, breakLine: true } },
    { text: "主要来自亚太市场", options: { fontSize: 14, indentLevel: 1, breakLine: true } }
  ], {
    x: 1, y: 1.5, w: 8, h: 4,
    bullet: true, color: COLORS.textDark
  });

  await pres.writeFile({ fileName: "annual_report.pptx" });
  console.log("✅ PPT 已生成: annual_report.pptx");
})();
```

### 带图表的报告

完整示例见 [examples/chart_example.js](examples/chart_example.js)

---

## 参考资源

- [PptxGenJS 官方文档](https://gitbrent.github.io/PptxGenJS/)
- [ECharts 配置项手册](https://echarts.apache.org/zh/option.html)
- [Puppeteer API](https://pptr.dev/)

---

## 下一步

- 查看 [editing-guide.md](editing-guide.md) 学习如何编辑现有 PPT
- 浏览 [examples/](examples/) 目录获取更多示例
- 阅读 [SKILL.md](SKILL.md) 了解设计最佳实践
