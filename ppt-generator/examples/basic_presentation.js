/**
 * 基础 PPT 示例
 * 演示如何创建简单的演示文稿
 */

const PptxGenJS = require("pptxgenjs");

(async () => {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_16x9";
  pres.author = "Your Name";
  pres.title = "Basic Presentation";

  // 配色方案
  const COLORS = {
    primary: "065A82",
    secondary: "1C7293",
    accent: "48CAE4",
    bgLight: "F0F4F8",
    textDark: "21295C",
    textLight: "FFFFFF"
  };

  // === 幻灯片 1: 封面 ===
  let slide1 = pres.addSlide();
  slide1.background = { color: COLORS.primary };

  slide1.addText("欢迎使用 PPT Generator", {
    x: 0.5,
    y: 2.5,
    w: 9,
    h: 1.5,
    fontSize: 44,
    bold: true,
    color: COLORS.textLight,
    align: "center",
    fontFace: "Arial"
  });

  slide1.addText("开源 | 灵活 | 强大", {
    x: 0.5,
    y: 4,
    w: 9,
    h: 0.8,
    fontSize: 24,
    color: COLORS.accent,
    align: "center"
  });

  // === 幻灯片 2: 内容页 ===
  let slide2 = pres.addSlide();
  slide2.background = { color: COLORS.bgLight };

  // 标题栏
  slide2.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: "100%",
    h: 1,
    fill: { color: COLORS.primary }
  });

  slide2.addText("主要功能", {
    x: 0.5,
    y: 0.2,
    w: 9,
    h: 0.6,
    fontSize: 28,
    bold: true,
    color: COLORS.textLight
  });

  // 项目符号列表
  slide2.addText(
    [
      {
        text: "创建专业的 PPT",
        options: { fontSize: 18, bold: true, breakLine: true }
      },
      {
        text: "支持复杂布局和图表",
        options: { fontSize: 14, indentLevel: 1, breakLine: true }
      },
      {
        text: "编辑现有文件",
        options: { fontSize: 18, bold: true, breakLine: true }
      },
      {
        text: "使用 Python 或 Node.js",
        options: { fontSize: 14, indentLevel: 1, breakLine: true }
      },
      {
        text: "完全开源",
        options: { fontSize: 18, bold: true, breakLine: true }
      },
      {
        text: "MIT 许可证，可自由使用",
        options: { fontSize: 14, indentLevel: 1, breakLine: true }
      }
    ],
    {
      x: 1,
      y: 1.5,
      w: 8,
      h: 4,
      bullet: true,
      color: COLORS.textDark
    }
  );

  // === 幻灯片 3: 双栏布局 ===
  let slide3 = pres.addSlide();
  slide3.background = { color: COLORS.bgLight };

  // 标题
  slide3.addText("双栏布局示例", {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 0.8,
    fontSize: 32,
    bold: true,
    color: COLORS.primary
  });

  // 左栏
  slide3.addText("左侧内容", {
    x: 0.5,
    y: 1.5,
    w: 4.5,
    h: 0.6,
    fontSize: 20,
    bold: true,
    color: COLORS.primary
  });

  slide3.addText(
    "这里可以放置文字说明、列表或其他内容。双栏布局使页面更加丰富和专业。",
    {
      x: 0.5,
      y: 2.2,
      w: 4.5,
      h: 3,
      fontSize: 14,
      color: COLORS.textDark
    }
  );

  // 右栏 - 卡片
  slide3.addShape(pres.shapes.RECTANGLE, {
    x: 5.5,
    y: 1.5,
    w: 4,
    h: 4,
    fill: { color: COLORS.primary },
    line: { color: COLORS.accent, width: 3 }
  });

  slide3.addText("关键数据", {
    x: 5.7,
    y: 1.8,
    w: 3.6,
    h: 0.6,
    fontSize: 20,
    bold: true,
    color: COLORS.textLight
  });

  slide3.addText("85%", {
    x: 5.7,
    y: 2.8,
    w: 3.6,
    h: 1.2,
    fontSize: 60,
    bold: true,
    color: COLORS.accent,
    align: "center"
  });

  slide3.addText("用户满意度", {
    x: 5.7,
    y: 4.2,
    w: 3.6,
    h: 0.5,
    fontSize: 16,
    color: COLORS.textLight,
    align: "center"
  });

  // === 幻灯片 4: 结束页 ===
  let slide4 = pres.addSlide();
  slide4.background = { color: COLORS.primary };

  slide4.addText("感谢观看", {
    x: 0.5,
    y: 2.5,
    w: 9,
    h: 1.5,
    fontSize: 48,
    bold: true,
    color: COLORS.textLight,
    align: "center"
  });

  slide4.addText("开始创建你的第一个 PPT 吧！", {
    x: 0.5,
    y: 4,
    w: 9,
    h: 0.8,
    fontSize: 20,
    color: COLORS.accent,
    align: "center"
  });

  // 保存文件
  await pres.writeFile({ fileName: "basic_presentation.pptx" });
  console.log("✅ PPT 已生成: basic_presentation.pptx");
})();
