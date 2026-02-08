/**
 * 图表示例
 * 演示如何使用 ECharts + Puppeteer 生成高质量图表
 */

const PptxGenJS = require("pptxgenjs");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

// 图表生成辅助函数
async function createChartImage(chartOption, outputPath, widthInches, heightInches) {
  const density = 100;
  const widthPx = Math.round(widthInches * density);
  const heightPx = Math.round(heightInches * density);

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
          option.backgroundColor = 'rgba(0,0,0,0)';
          myChart.setOption(option);
      </script>
  </body>
  </html>`;

  const tempHtml = `temp_chart_${Date.now()}.html`;
  fs.writeFileSync(tempHtml, htmlContent);

  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();

  await page.setViewport({
    width: widthPx,
    height: heightPx,
    deviceScaleFactor: 2
  });

  await page.goto("file://" + path.resolve(tempHtml));
  await new Promise((r) => setTimeout(r, 800));

  await page.screenshot({ path: outputPath, omitBackground: true });
  await browser.close();

  if (fs.existsSync(tempHtml)) fs.unlinkSync(tempHtml);
}

(async () => {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_16x9";
  pres.title = "Chart Examples";

  const COLORS = {
    primary: "065A82",
    secondary: "1C7293",
    accent: "48CAE4",
    bgLight: "F0F4F8",
    textDark: "21295C",
    textLight: "FFFFFF",
    // 图表颜色（需要 # 前缀）
    chart1: "#065A82",
    chart2: "#1C7293",
    chart3: "#48CAE4",
    chart4: "#90E0EF",
    chart5: "#CAF0F8"
  };

  // === 幻灯片 1: 封面 ===
  let slide1 = pres.addSlide();
  slide1.background = { color: COLORS.primary };

  slide1.addText("数据可视化示例", {
    x: 0.5,
    y: 2.5,
    w: 9,
    h: 1.5,
    fontSize: 44,
    bold: true,
    color: COLORS.textLight,
    align: "center"
  });

  // === 幻灯片 2: 环形图 ===
  let slide2 = pres.addSlide();
  slide2.background = { color: COLORS.bgLight };

  slide2.addText("市场份额分布", {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 0.8,
    fontSize: 32,
    bold: true,
    color: COLORS.primary
  });

  // 环形图配置
  const doughnutOption = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}% ({d}%)"
    },
    series: [
      {
        type: "pie",
        radius: ["40%", "70%"],
        data: [
          { value: 35, name: "产品 A" },
          { value: 28, name: "产品 B" },
          { value: 22, name: "产品 C" },
          { value: 15, name: "其他" }
        ],
        itemStyle: {
          borderColor: "#fff",
          borderWidth: 2
        },
        label: {
          fontSize: 16,
          fontWeight: "bold",
          color: COLORS.textDark
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)"
          }
        },
        color: [COLORS.chart1, COLORS.chart2, COLORS.chart3, COLORS.chart4]
      }
    ]
  };

  await createChartImage(doughnutOption, "doughnut_chart.png", 6, 4);

  slide2.addImage({
    path: "doughnut_chart.png",
    x: 2,
    y: 1.8,
    w: 6,
    h: 4
  });

  // === 幻灯片 3: 柱状图 ===
  let slide3 = pres.addSlide();
  slide3.background = { color: COLORS.bgLight };

  slide3.addText("季度收入对比", {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 0.8,
    fontSize: 32,
    bold: true,
    color: COLORS.primary
  });

  // 柱状图配置
  const barOption = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" }
    },
    grid: {
      left: "10%",
      right: "10%",
      bottom: "15%",
      top: "10%"
    },
    xAxis: {
      type: "category",
      data: ["Q1", "Q2", "Q3", "Q4"],
      axisLine: { lineStyle: { color: COLORS.textDark } },
      axisLabel: { fontSize: 14, fontWeight: "bold" }
    },
    yAxis: {
      type: "value",
      name: "收入 (百万)",
      nameTextStyle: { fontSize: 14, fontWeight: "bold" },
      axisLine: { lineStyle: { color: COLORS.textDark } },
      splitLine: { lineStyle: { type: "dashed", color: "#ccc" } }
    },
    series: [
      {
        name: "2024",
        type: "bar",
        data: [120, 200, 150, 220],
        itemStyle: { color: COLORS.chart1 },
        barWidth: "30%"
      },
      {
        name: "2025",
        type: "bar",
        data: [150, 250, 190, 280],
        itemStyle: { color: COLORS.chart3 },
        barWidth: "30%"
      }
    ],
    legend: {
      data: ["2024", "2025"],
      top: "5%",
      textStyle: { fontSize: 14, fontWeight: "bold" }
    }
  };

  await createChartImage(barOption, "bar_chart.png", 8, 4);

  slide3.addImage({
    path: "bar_chart.png",
    x: 1,
    y: 1.8,
    w: 8,
    h: 4
  });

  // === 幻灯片 4: 折线图 ===
  let slide4 = pres.addSlide();
  slide4.background = { color: COLORS.bgLight };

  slide4.addText("用户增长趋势", {
    x: 0.5,
    y: 0.5,
    w: 9,
    h: 0.8,
    fontSize: 32,
    bold: true,
    color: COLORS.primary
  });

  // 折线图配置
  const lineOption = {
    tooltip: {
      trigger: "axis"
    },
    grid: {
      left: "10%",
      right: "10%",
      bottom: "15%",
      top: "10%"
    },
    xAxis: {
      type: "category",
      data: ["1月", "2月", "3月", "4月", "5月", "6月"],
      axisLine: { lineStyle: { color: COLORS.textDark } },
      axisLabel: { fontSize: 14 }
    },
    yAxis: {
      type: "value",
      name: "用户数 (千)",
      nameTextStyle: { fontSize: 14, fontWeight: "bold" },
      axisLine: { lineStyle: { color: COLORS.textDark } },
      splitLine: { lineStyle: { type: "dashed", color: "#ccc" } }
    },
    series: [
      {
        name: "活跃用户",
        type: "line",
        data: [120, 132, 145, 158, 175, 195],
        smooth: true,
        lineStyle: { width: 3, color: COLORS.chart1 },
        itemStyle: { color: COLORS.chart1 },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(6, 90, 130, 0.3)" },
              { offset: 1, color: "rgba(6, 90, 130, 0.05)" }
            ]
          }
        }
      }
    ]
  };

  await createChartImage(lineOption, "line_chart.png", 8, 4);

  slide4.addImage({
    path: "line_chart.png",
    x: 1,
    y: 1.8,
    w: 8,
    h: 4
  });

  // 保存文件
  await pres.writeFile({ fileName: "chart_examples.pptx" });
  console.log("✅ PPT 已生成: chart_examples.pptx");

  // 清理临时图片
  ["doughnut_chart.png", "bar_chart.png", "line_chart.png"].forEach((file) => {
    if (fs.existsSync(file)) fs.unlinkSync(file);
  });
  console.log("🧹 已清理临时文件");
})();
