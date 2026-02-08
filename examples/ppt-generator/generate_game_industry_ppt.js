const PptxGenJS = require("pptxgenjs");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

// --- 配置 ---
const COLORS = {
  bg: "1E2761",        // 深蓝背景
  text: "FFFFFF",      // 白色文字
  accent: "F96167",    // 珊瑚红强调
  secondary: "CADCFC", // 冰蓝辅助
  chartBg: "rgba(0,0,0,0)",
  chartColors: ['#F96167', '#CADCFC', '#F9E795', '#2F3C7E', '#97BC62']
};

const CHART_SIZE = { w: 8, h: 4.5 }; // 图表尺寸（英寸）

// --- 图表生成函数 ---
async function createChartImage(chartOption, outputPath, widthInches, heightInches) {
  const density = 100;
  const widthPx = Math.round(widthInches * density);
  const heightPx = Math.round(heightInches * density);

  // ECharts 模板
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

  const tempHtml = `temp_chart_${Date.now()}_${Math.random().toString(36).substring(7)}.html`;
  fs.writeFileSync(tempHtml, htmlContent);

  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  
  await page.setViewport({ width: widthPx, height: heightPx, deviceScaleFactor: 3 });
  await page.goto('file://' + path.resolve(tempHtml));
  await new Promise(r => setTimeout(r, 1000)); // 等待渲染
  
  await page.screenshot({ path: outputPath, omitBackground: true });
  await browser.close();
  
  if (fs.existsSync(tempHtml)) fs.unlinkSync(tempHtml);
}

// --- 主程序 ---
(async () => {
  console.log("正在初始化 PPT...");
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_16x9";
  
  // 设置默认属性
  pres.defineSlideMaster({
    title: "MASTER_SLIDE",
    background: { color: COLORS.bg },
    objects: [
      { rect: { x: 0, y: 0, w: "100%", h: 0.1, fill: { color: COLORS.accent } } }, // 顶部装饰条
      { text: { text: "2025 游戏行业研究", options: { x: 0.5, y: 5.2, w: 4, h: 0.3, fontSize: 10, color: COLORS.secondary } } },
      { slideNumber: { x: 9, y: 5.2, fontSize: 10, color: COLORS.secondary } }
    ]
  });

  // --- 封面 ---
  console.log("生成封面...");
  let slide1 = pres.addSlide();
  slide1.background = { color: COLORS.bg };
  slide1.addText("2025年游戏行业研究报告", {
    x: 0.5, y: 2.2, w: 9, h: 1.5,
    fontSize: 44, bold: true, color: COLORS.text, align: "center", fontFace: "Arial Black"
  });
  slide1.addText("趋势、技术与全球市场展望", {
    x: 0.5, y: 3.8, w: 9, h: 0.8,
    fontSize: 24, color: COLORS.secondary, align: "center"
  });

  // --- 目录 ---
  console.log("生成目录...");
  let slideIdx = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideIdx.addText("目录", { x: 0.5, y: 0.5, fontSize: 32, bold: true, color: COLORS.text });
  slideIdx.addText([
    { text: "01 市场概况", options: { breakLine: true } },
    { text: "02 区域分析", options: { breakLine: true } },
    { text: "03 关键趋势", options: { breakLine: true } },
    { text: "04 技术创新", options: { breakLine: true } },
    { text: "05 中国出海", options: { breakLine: true } },
    { text: "06 展望未来", options: { breakLine: true } }
  ], { x: 1, y: 1.5, w: 8, h: 3.5, fontSize: 24, color: COLORS.text, lineSpacing: 40 });

  // --- 1. 市场概况 ---
  console.log("生成市场概况...");
  let slideMarket = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideMarket.addText("01 全球游戏市场规模", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });
  
  // 文本内容
  slideMarket.addText([
    { text: "2025年全球市场规模预计达 1890 亿美元", options: { fontSize: 20, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "同比增长稳定，移动端仍占据近半壁江山", options: { fontSize: 16, breakLine: true, indentLevel: 1 } },
    { text: "主机市场受新世代硬件推动保持增长", options: { fontSize: 16, breakLine: true, indentLevel: 1 } }
  ], { x: 0.5, y: 1.2, w: 4, h: 4, color: COLORS.text });

  // 图表: 市场规模柱状图
  const marketOption = {
    title: { text: '全球游戏市场规模 (亿美元)', textStyle: { color: '#fff' } },
    textStyle: { fontFamily: 'Arial' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['2021', '2022', '2023', '2024E', '2025F'], axisLabel: { color: '#fff' } },
    yAxis: { type: 'value', axisLabel: { color: '#fff' }, splitLine: { lineStyle: { color: '#333' } } },
    series: [{
      data: [1927, 1844, 1840, 1877, 1890],
      type: 'bar',
      itemStyle: { color: COLORS.chartColors[0] },
      label: { show: true, position: 'top', color: '#fff' }
    }]
  };
  await createChartImage(marketOption, 'chart_market.png', 5, 3.5);
  slideMarket.addImage({ path: 'chart_market.png', x: 4.8, y: 1.5, w: 5, h: 3.5 });

  // --- 2. 区域分析 ---
  console.log("生成区域分析...");
  let slideRegion = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideRegion.addText("02 区域市场分布", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });

  slideRegion.addText([
    { text: "亚太地区", options: { fontSize: 20, bold: true, breakLine: true, color: COLORS.chartColors[0] } },
    { text: "占据全球46%份额，中国与日韩是核心驱动力", options: { fontSize: 16, breakLine: true, indentLevel: 1 } },
    { text: "新兴市场", options: { fontSize: 20, bold: true, breakLine: true, color: COLORS.chartColors[2] } },
    { text: "中东、非州及拉美地区增速最快", options: { fontSize: 16, breakLine: true, indentLevel: 1 } }
  ], { x: 0.5, y: 1.2, w: 4, h: 4, color: COLORS.text });

  // 图表: 区域饼图
  const regionOption = {
    title: { text: '2025 全球游戏收入区域占比', left: 'center', textStyle: { color: '#fff' } },
    tooltip: { trigger: 'item' },
    legend: { bottom: '5%', left: 'center', textStyle: { color: '#fff' } },
    series: [{
      type: 'pie', radius: ['40%', '70%'],
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, color: '#fff', formatter: '{b}: {d}%' },
      data: [
        { value: 46, name: '亚太', itemStyle: { color: COLORS.chartColors[0] } },
        { value: 27, name: '北美', itemStyle: { color: COLORS.chartColors[1] } },
        { value: 18, name: '欧洲', itemStyle: { color: COLORS.chartColors[3] } },
        { value: 5, name: '拉美', itemStyle: { color: COLORS.chartColors[2] } },
        { value: 4, name: '中东非', itemStyle: { color: COLORS.chartColors[4] } }
      ]
    }]
  };
  await createChartImage(regionOption, 'chart_region.png', 5, 3.5);
  slideRegion.addImage({ path: 'chart_region.png', x: 4.8, y: 1.5, w: 5, h: 3.5 });

  // --- 3. 关键趋势 ---
  console.log("生成关键趋势...");
  let slideTrends = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideTrends.addText("03 行业关键趋势", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });

  // 卡片布局
  const trends = [
    { title: "跨平台互通", content: "PC、主机与移动端界限模糊，'一次开发，多端运行'成为主流。" },
    { title: "订阅制常态化", content: "XGP、PS Plus 等订阅服务重塑消费习惯，长线运营游戏价值凸显。" },
    { title: "IP 跨媒体", content: "游戏IP改编影视剧（如《最后生还者》《辐射》）反哺游戏销量。" }
  ];
  
  trends.forEach((item, idx) => {
    let xPos = 0.5 + (idx * 3.1);
    slideTrends.addShape(pres.shapes.RECTANGLE, {
      x: xPos, y: 1.5, w: 2.8, h: 3.5,
      fill: { color: "2C3E50" }, line: { color: COLORS.accent, width: 2 }
    });
    slideTrends.addText(item.title, {
      x: xPos + 0.1, y: 1.6, w: 2.6, h: 0.5,
      fontSize: 20, bold: true, color: COLORS.accent, align: "center"
    });
    slideTrends.addText(item.content, {
      x: xPos + 0.1, y: 2.2, w: 2.6, h: 2.5,
      fontSize: 16, color: COLORS.text, align: "left"
    });
  });

  // --- 4. 技术创新 ---
  console.log("生成技术创新...");
  let slideTech = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideTech.addText("04 技术驱动创新", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });
  
  slideTech.addText([
    { text: "AI 生成内容 (AIGC)", options: { fontSize: 22, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "• 自动化生成美术资产、剧情文本", options: { fontSize: 18, breakLine: true, indentLevel: 1 } },
    { text: "• 智能 NPC 提供动态交互体验", options: { fontSize: 18, breakLine: true, indentLevel: 1 } },
    
    { text: "云游戏体验提升", options: { fontSize: 22, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "• 5G/6G 普及降低延迟，无需昂贵硬件即可畅玩3A大作", options: { fontSize: 18, breakLine: true, indentLevel: 1 } },
    
    { text: "XR 混合现实", options: { fontSize: 22, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "• 新一代硬件推动 VR/AR 游戏从小众走向大众", options: { fontSize: 18, breakLine: true, indentLevel: 1 } }
  ], { x: 1, y: 1.2, w: 8, h: 4, color: COLORS.text, lineSpacing: 35 });

  // --- 5. 中国出海 ---
  console.log("生成中国出海...");
  let slideChina = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideChina.addText("05 中国游戏出海", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });

  slideChina.addText([
    { text: "出海收入重回增长", options: { fontSize: 20, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "在经历了短暂调整后，中国自研游戏海外收入预计突破 180 亿美元。", options: { fontSize: 16, breakLine: true, indentLevel: 1 } },
    { text: "策略与挑战", options: { fontSize: 20, bold: true, breakLine: true, color: COLORS.accent } },
    { text: "从'买量'转向'品牌化'，注重本地化运营与合规。", options: { fontSize: 16, breakLine: true, indentLevel: 1 } }
  ], { x: 0.5, y: 1.2, w: 4, h: 4, color: COLORS.text });

  // 图表: 出海收入折线图
  const chinaOption = {
    title: { text: '中国自研游戏海外收入 (亿美元)', textStyle: { color: '#fff' } },
    textStyle: { fontFamily: 'Arial' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['2021', '2022', '2023', '2024E', '2025F'], axisLabel: { color: '#fff' } },
    yAxis: { type: 'value', min: 150, axisLabel: { color: '#fff' }, splitLine: { lineStyle: { color: '#333' } } },
    series: [{
      data: [180.1, 173.5, 163.7, 175.0, 185.0],
      type: 'line', smooth: true,
      lineStyle: { color: COLORS.accent, width: 4 },
      itemStyle: { color: COLORS.accent },
      label: { show: true, position: 'top', color: '#fff' }
    }]
  };
  await createChartImage(chinaOption, 'chart_china.png', 5, 3.5);
  slideChina.addImage({ path: 'chart_china.png', x: 4.8, y: 1.5, w: 5, h: 3.5 });

  // --- 6. 展望 ---
  console.log("生成展望...");
  let slideEnd = pres.addSlide({ masterName: "MASTER_SLIDE" });
  slideEnd.addText("06 总结与展望", { x: 0.5, y: 0.5, fontSize: 28, bold: true, color: COLORS.text });
  
  slideEnd.addShape(pres.shapes.RECTANGLE, { x: 1, y: 1.5, w: 8, h: 3, fill: { color: "2C3E50" }, line: { color: COLORS.secondary } });
  slideEnd.addText([
    { text: "未来已来", options: { fontSize: 24, bold: true, align: "center", breakLine: true, color: COLORS.accent } },
    { text: " ", options: { breakLine: true } },
    { text: "游戏行业正处于技术变革的前夜，AI与新硬件将重塑交互方式。", options: { fontSize: 18, align: "center", breakLine: true } },
    { text: "对于开发者而言，坚持精品化、拥抱新技术、深耕全球化是破局关键。", options: { fontSize: 18, align: "center", breakLine: true } }
  ], { x: 1.5, y: 1.8, w: 7, h: 2.5, color: COLORS.text });

  // --- 保存 ---
  console.log("保存文件...");
  const fileName = "game_industry_research_2025.pptx";
  await pres.writeFile({ fileName });
  console.log(`✅ PPT 生成成功: ${fileName}`);

  // 清理图片
  ['chart_market.png', 'chart_region.png', 'chart_china.png'].forEach(f => {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
})();
