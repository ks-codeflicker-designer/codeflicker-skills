# 弓箭手闯关游戏

一款使用纯 HTML/CSS/JavaScript 开发的像素风格弓箭手闯关游戏。

## 游戏特色

- 🎮 **纯前端实现**：无需后端，直接在浏览器中运行
- 🎨 **像素艺术风格**：复古8-bit图形和CRT滤镜效果
- 🎵 **8-bit音乐**：使用Web Audio API合成的复古游戏音乐
- 🏹 **弓箭手主题**：扮演弓箭手击败敌人，挑战Boss
- 🎯 **关卡系统**：无尽关卡，难度逐渐提升
- 👾 **多种Boss**：4种不同类型的Boss，各具特色
- 💎 **武器升级**：收集道具解锁多重箭和强化箭

## 游戏玩法

### 操作方式
- **方向键**：移动弓箭手
- **空格键**：射箭
- **任意键**：开始游戏

### 游戏目标
- 击败敌人，积累分数
- 击杀一定数量敌人后出现Boss
- 击败Boss进入下一关
- 收集掉落道具获得武器升级或恢复生命

### 武器系统
1. **普通弓箭**：基础武器
2. **多重箭**：同时射出3支箭（收集绿色道具）
3. **强化箭**：高伤害箭矢（收集红色道具）

### Boss类型
1. **龙之烈焰**：弹幕模式Boss，4种攻击模式循环
2. **双头龙之怒**：双子Boss，需同时击败两个头部
3. **邪恶巫师**：传送Boss，隐身/现身循环
4. **死亡骑士**：盾牌Boss，只有攻击时才能造成伤害

## 技术特性

### 游戏框架
- Canvas 2D渲染
- 像素级碰撞检测
- 实体对象系统（Entity Pattern）
- 关卡进度系统

### 音频系统
- 8-bit音乐合成（Web Audio API）
- 3种关卡BGM（森林、城堡、暗影）
- Boss战专属BGM
- 音效：射击、击中、爆炸、拾取道具

### 视觉效果
- CRT显示器后处理效果（扫描线、桶形失真、色差）
- RGB色彩分离渲染
- 像素字体（Ark Pixel 12px）
- 受伤闪烁效果

## 快速开始

1. 直接在浏览器中打开 `index.html`
2. 无需任何构建工具或服务器
3. 按任意键开始游戏

## 文件结构

```
pixel-action-game/
├── index.html          # 主HTML文件，包含UI和样式
├── game.js             # 游戏逻辑、实体系统、关卡管理
├── audio.js            # 8-bit音乐和音效系统
├── CRTFilter.js        # CRT后处理滤镜（WebGL）
├── fonts/              # 像素字体文件
│   ├── ark-pixel-12px-proportional-zh_cn.otf.woff2
│   ├── ark-pixel-12px-proportional-latin.otf.woff2
│   └── OFL.txt
└── README.md           # 本文件
```

## 自定义开发

如果你想基于此模板开发自己的游戏，可以在代码中搜索 `[自定义]` 注释，这些地方标记了可以自定义的内容：

- **游戏配置**（game.js CONFIG对象）：速度、间隔、难度等参数
- **精灵图形**（game.js SPRITES对象）：像素艺术数据
- **Boss名称**（game.js BOSS_NAMES对象）：Boss显示名称
- **音乐数据**（audio.js getBGMData函数）：旋律、贝斯、和弦
- **难度曲线**（game.js nextStage函数）：关卡难度递增公式

## 开源许可

本游戏使用了以下开源项目：

### Ark Pixel 字体
- 作者：[TakWolf](https://github.com/TakWolf)
- 仓库：https://github.com/TakWolf/ark-pixel-font
- 许可：SIL Open Font License 1.1 (OFL-1.1)

### CRT Filter
- 作者：[Ichiaka](https://github.com/Ichiaka)
- 仓库：https://github.com/Ichiaka/CRTFilter
- 许可：MIT License

## 游戏截图

游戏包含以下特色场景：
- 森林之战（第1关）- 轻快探险音乐
- 城堡围攻（第2关）- 紧张战斗音乐
- 暗影深渊（第3关）- 神秘危险音乐
- Boss战斗 - 史诗战斗音乐

祝你游戏愉快！🏹
