---
name: pixel-action-game
description: Create pixel-art action/shoot-em-up browser games with pure HTML/CSS/JS. Covers stage/boss design, progressive difficulty, 8-bit audio synthesis, pixel rendering, CRT effects, and bitmap font embedding. Use when the user wants to create a pixel game, retro game, shooting game, action game, bullet-hell, or arcade-style browser game.
---

# Pixel Action Game Maker

Create complete pixel-art action games (shoot-em-up, bullet-hell, side-scrollers) running in the browser with zero dependencies — pure HTML + CSS + Canvas + Web Audio API.

## Bundled Resources

This skill includes ready-to-use template code and assets:

```
pixel-action-game/
├── SKILL.md                # This file — instructions
├── templates/              # 可直接复制的框架代码
│   ├── index.html          # HTML布局、UI、CRT调试面板、像素心形CSS
│   ├── game.js             # 完整游戏框架（关卡系统、4种Boss、特殊武器、像素渲染）
│   ├── audio.js            # 8-bit音乐系统（3首BGM、Boss BGM、音效、鼓组合成）
│   └── CRTFilter.js        # WebGL CRT后处理滤镜（扫描线、桶形失真、色差等）
└── fonts/                  # Ark Pixel 像素字体（OFL开源许可）
    ├── ark-pixel-12px-proportional-zh_cn.otf.woff2
    ├── ark-pixel-12px-proportional-latin.otf.woff2
    └── OFL.txt
```

### How to Use Templates

1. Copy the entire `templates/` directory as your new game project
2. Copy `fonts/` directory into the new project
3. Search for `[自定义]` comments in code to find customization points
4. Open `index.html` directly in browser — no server needed

```bash
cp -r .cursor/skills/pixel-action-game/templates/ my-new-game/
cp -r .cursor/skills/pixel-action-game/fonts/ my-new-game/fonts/
```

### Template Customization Points

All customization points are marked with `[自定义]` in the source code:

| File | Section | What to customize |
|------|---------|-------------------|
| `index.html` | `<title>` | Game title |
| `index.html` | `#start-screen` | Game name and controls |
| `game.js` | `CONFIG` | Game parameters (speed, size, cooldowns) |
| `game.js` | `SPRITES` | Sprite pixel art data |
| `game.js` | `BOSS_NAMES` | Boss display names |
| `game.js` | `spawnBoss()` | Boss type pool |
| `game.js` | `shoot()` | Weapon behavior per type |
| `game.js` | `nextStage()` | Difficulty scaling formulas |
| `audio.js` | `getBGMData()` | Music tracks (melody, bass, chords) |

## Target Project Structure

```
game-name/
├── index.html          # Layout, UI overlay, CRT debug panel, styles
├── game.js             # Game loop, entities, collision, stage system
├── audio.js            # 8-bit music & SFX via Web Audio API
├── CRTFilter.js        # Optional WebGL CRT post-processing
└── fonts/              # Pixel fonts (.woff2)
```

Load order in `index.html` (no ES modules for local `file://` support):
```html
<script src="CRTFilter.js"></script>
<script src="audio.js"></script>
<script src="game.js"></script>
```

## 1. Game Architecture (game.js)

### CONFIG Object

Centralize all tunables — never hardcode magic numbers:

```javascript
const CONFIG = {
    WIDTH: 320, HEIGHT: 400,   // Canvas resolution (small = pixelated)
    PIXEL_SIZE: 2,             // Sprite pixel magnification
    PLAYER_SPEED: 2.5,
    BULLET_SPEED: 5,
    ENEMY_SPEED: 1,
    ENEMY_SPAWN_INTERVAL: 800, // ms
    SHOOT_COOLDOWN: 130,       // ms
    BOSS_KILL_REQUIREMENT: 30, // Kills before boss spawns
};
```

### Entity Pattern

All game objects follow the same interface:

```javascript
class Entity {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.width = W; this.height = H;
    }
    draw()   { /* render via drawSprite() */ }
    update() { /* movement + behavior per frame */ }
    isOffScreen() { 
        // [自定义] 根据游戏类型判断是否出屏
        // 下落式：检查底部
        // 横向卷轴：检查左右边界
        // 全屏移动：检查所有边界
        return this.y > CONFIG.HEIGHT + 10 || this.x < -20 || this.x > CONFIG.WIDTH + 20;
    }
}
```

### Enemy Movement Patterns

**不限制为下落式**。敌人可以有不同的移动模式：

```javascript
class Enemy {
    constructor(x, y, type = 1) {
        this.movePattern = 'down'; // 'down' | 'horizontal' | 'zigzag' | 'circle' | ...
        this.movePhase = 0;
    }
    update() {
        switch (this.movePattern) {
            case 'down': this.y += this.speed; break;
            case 'horizontal': 
                this.x += this.speed * (this.movePhase % 2 === 0 ? 1 : -1);
                this.y += this.speed * 0.3;
                break;
            case 'zigzag':
                this.y += this.speed;
                this.x += Math.sin(this.movePhase * 0.1) * this.speed * 0.8;
                this.movePhase += 0.1;
                break;
            // [自定义] 添加更多移动模式
        }
    }
}
```

### Player Movement Area

**根据实际情况判断移动范围**：

```javascript
const player = {
    moveArea: 'bottom', // 'full' | 'bottom' | 'center'
    update() {
        // 横向移动总是允许的
        if (keys['ArrowLeft']) this.x = Math.max(0, this.x - speed);
        if (keys['ArrowRight']) this.x = Math.min(CONFIG.WIDTH - width, this.x + speed);
        
        if (this.moveArea === 'full') {
            // 全屏移动（横版卷轴、俯视角）
            if (keys['ArrowUp']) this.y = Math.max(0, this.y - speed);
            if (keys['ArrowDown']) this.y = Math.min(CONFIG.HEIGHT - height, this.y + speed);
        } else if (this.moveArea === 'bottom') {
            // 仅底部区域（纵版射击）
            if (keys['ArrowUp']) this.y = Math.max(CONFIG.HEIGHT / 2, this.y - speed);
            if (keys['ArrowDown']) this.y = Math.min(CONFIG.HEIGHT - height, this.y + speed);
        } else if (this.moveArea === 'center') {
            // 中心区域移动
            const centerY = CONFIG.HEIGHT / 2;
            const range = CONFIG.HEIGHT / 4;
            if (keys['ArrowUp']) this.y = Math.max(centerY - range, this.y - speed);
            if (keys['ArrowDown']) this.y = Math.min(centerY + range, this.y + speed);
        }
    }
}
```

Player bullets support angles for spread weapons:
```javascript
class Bullet {
    constructor(x, y, offsetX = 0, angle = 0) { ... }
    update() {
        this.x += Math.sin(this.angle) * this.speed;
        this.y -= Math.cos(this.angle) * this.speed;
    }
}
```

Enemy bullets support velocity vectors + optional `large` flag for fireballs:
```javascript
class EnemyBullet {
    constructor(x, y, vx, vy, large = false) { ... }
}
```

### Game Loop

```javascript
function gameLoop() {
    if (gameState === 'playing') { updateGame(); drawGame(); }
    else { drawBackground(); } // Animated starfield on menus
    requestAnimationFrame(gameLoop);
}
```

### Collision Detection

Simple AABB — sufficient for pixel games:
```javascript
function checkCollision(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
           a.y < b.y + b.height && a.y + a.height > b.y;
}
```

### Player Hit Feedback

On damage: 1.5s invincibility + 80ms flicker toggle:
```javascript
if (playerHitTime > 0 && Date.now() - playerHitTime < 1500) {
    if (Math.floor(Date.now() / 80) % 2 === 0) return; // Skip draw
}
```

## 2. Stage & Boss Design

### Stage Progression System

Each stage = kill X enemies → boss fight → next stage.

```javascript
function nextStage() {
    stage++;
    killCount = 0; bossSpawned = false; boss = null;
    // Progressive difficulty
    CONFIG.ENEMY_SPAWN_INTERVAL = Math.max(400, 800 - stage * 50);
    CONFIG.BOSS_KILL_REQUIREMENT = 30 + stage * 8;
    CONFIG.ENEMY_SPEED = 1 + (stage - 1) * 0.15;
    // Switch BGM
    audioSystem.stopBGM();
    setTimeout(() => audioSystem.startBGM(stage), 600);
}
```

### Designing Multiple Boss Types

Each Boss class must implement a **common interface**:

```javascript
class SomeBoss {
    constructor() { this.bossType = 'name'; this.hp = ...; this.maxHp = ...; }
    draw()     { /* render + HP bar */ }
    update()   { /* AI + bullet patterns */ }
    hitTest(bullet)  { return 'hit' | 'blocked' | false; }
    isDead()         { return this.hp <= 0; }
    getPlayerBoxes() { return [{ x, y, width, height }, ...]; }
}
```

**Boss design templates** (mix & match):

| Type | Mechanic | Key Design |
|------|----------|------------|
| **Bullet Pattern** | Cycles through 4-5 attack phases on a timer | Each phase uses different geometry (radial, fan, spiral, aimed, ring-with-gap) |
| **Twin** | Two linked entities; if one dies, other revives it after 1s | Must kill both within time window |
| **Teleporter** | Phase state machine: visible → fade → invisible → appear | Only damageable when visible; fires slow large projectiles |
| **Shielded** | Front shield blocks damage; weapon extends past shield during attack | Vulnerability window only during attack animation |

**Random boss selection** at spawn time:
```javascript
function spawnBoss() {
    const types = [Boss, TwinBoss, MagicianBoss, SwordsmanBoss];
    boss = new types[Math.floor(Math.random() * types.length)]();
    // Show boss name for 3 seconds
    bossNameText = BOSS_NAMES[boss.bossType];
    bossNameTimer = Date.now();
}
```

### Mini-Boss + Pickup System

Spawn mini-boss every N kills. On death, randomly drop one of:
- Health (40%) — recovers 1 life
- Weapon A (30%) — e.g., spread shot
- Weapon B (30%) — e.g., power shot

Weapons are **mutually exclusive** and upgrade to level 3 if picking same type again.

## 3. Difficulty Scaling

Scale these per stage — cap maximums to prevent impossibility:

| Parameter | Formula | Cap |
|-----------|---------|-----|
| Enemy speed | `1 + (stage-1) * 0.15` | — |
| Enemy spawn interval | `max(400, 800 - stage * 50)` | 400ms |
| Boss HP | `80 + stage * 30` | — |
| Boss bullet speed | `0.6 + stage * 0.05` | — |
| Boss bullet count | `5 + min(stage, 3)` | 8 |
| Kill requirement | `30 + stage * 8` | — |

**Key rule**: boss bullet gaps must always be dodge-able. Use `Math.min(stage, N)` to cap density.

## 4. Pixel Rendering

### Sprite Data Format

Define sprites as string arrays — `#` = pixel, ` ` = empty:
```javascript
const SPRITES = {
    player: [
        '   ##   ','  ####  ',' ###### ','########',
        '## ## ##','#  ##  #','   ##   ','  #  #  ',
    ],
};
```

### Drawing with RGB Separation (CRT feel)

```javascript
function drawSprite(sprite, x, y, color) {
    parseSpriteData(sprite).forEach(p => {
        const px = Math.floor(x + p.x * PIXEL_SIZE);
        const py = Math.floor(y + p.y * PIXEL_SIZE);
        ctx.fillStyle = 'rgba(255,0,0,0.3)'; ctx.fillRect(px - 0.5, py, sz, sz);
        ctx.fillStyle = 'rgba(0,255,0,0.3)'; ctx.fillRect(px, py, sz, sz);
        ctx.fillStyle = 'rgba(0,0,255,0.3)'; ctx.fillRect(px + 0.5, py, sz, sz);
        ctx.fillStyle = color;               ctx.fillRect(px, py, sz, sz);
    });
}
```

### Pixel Heart UI (CSS box-shadow technique)

```css
.pixel-heart {
    display: inline-block; width: 2px; height: 2px;
    box-shadow: /* 7×6 pixel grid using box-shadow offsets */
        2px 0 #f33, 6px 0 #f33,
        0px 2px #f33, 2px 2px #f33, /* ... full heart shape */;
    transform: scale(1.5);
}
```

### CRT Container Transform

Apply to game container for CRT curvature:
```css
#game-container {
    transform: perspective(500px) rotateX(1.5deg) scale(1.4);
    image-rendering: pixelated;
    image-rendering: crisp-edges;
    overflow: hidden; border-radius: 6px;
}
```

## 5. 8-bit Music (Web Audio API)

### Tone Generator

Core function — all music and SFX built from this:
```javascript
createTone(frequency, durationSec, waveType, volume, detune, delay)
// waveType: 'square' | 'triangle' | 'sawtooth' | 'sine'
```

### ═══ 8-bit 音乐核心技术 ═══

#### 技术1：和弦模拟（Arpeggio Chord）— 8-bit 音乐的灵魂

**核心原理**：由于通道限制，8-bit音乐无法同时播放多个音符形成和弦。制作人会将和弦的三个音（如 C-E-G）在极短的时间内（通常是 1/64 拍，约 10-20ms）快速循环播放。

**效果**：人耳会将其感知为一个"闪烁"的电音感，这就是 8-bit 模拟和弦的精髓。

**实现示例**：
```javascript
// 在 playChords() 函数中使用 arpeggio 技术
const [notes, durMs] = curChords[chordIdx]; // notes = [261.63, 329.63, 392.00] (C-E-G)
const arpInterval = 15; // ms，1/64拍在160BPM下约15ms
const arpCount = Math.floor(durMs / arpInterval);

for (let i = 0; i < arpCount; i++) {
    setTimeout(() => {
        const freq = notes[i % notes.length];
        this.createTone(freq, arpInterval / 1000 * 0.9, 'square', 0.12);
    }, i * arpInterval);
}
```

#### 技术2：占空比调制 (Duty Cycle Modulation)

**核心原理**：方波的音色取决于它的占空比：
- **12.5%**：尖锐、明亮
- **25%**：中等、平衡
- **50%**：厚实、温暖（Web Audio API 默认）

**动态效果**：在播放过程中切换占空比，能让音色从"尖锐"变得"厚实"，产生类似合成器 Filter 的动态效果。

**实现方法**：使用 `PeriodicWave` 自定义波形：
```javascript
// 创建 12.5% 占空比的方波
const real = new Float32Array([0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]);
const imag = new Float32Array(real.length).fill(0);
const wave = this.audioContext.createPeriodicWave(real, imag);
oscillator.setPeriodicWave(wave);
```

或者通过叠加多个方波并调整相位来模拟不同占空比。

### BGM Structure (data-driven)

**注意**：模板不包含示范音乐，只提供制作方案。你需要根据游戏主题创作独特的音乐。

Define melody/bass/chords as `[frequency, durationMs]` arrays:
```javascript
getBGMData(style) {
    const BPM = 160;
    const Q = Math.round(60000 / BPM); // quarter note
    const E = Q / 2;  // eighth
    const S = Q / 4;  // sixteenth
    const T = Q / 3;  // triplet eighth
    const DQ = Q * 1.5; // dotted quarter
    return {
        melodyA: [[freq, Q], [freq, T], [freq, T], [freq, T], ...],
        bassA:   [...],
        chordsA: [[[f1, f2, f3], H], ...], // 使用 arpeggio 技术
        drumStyle: 1, // 1=jazz, 2=half-time, 3=prog
    };
}
```

### Rhythmic Variety

**Never use uniform note lengths.** Mix these for musical interest:
- **Triplets (T)**: 3 notes per beat — swing feel
- **Syncopation (DQ + E)**: dotted quarter + eighth — rhythmic tension
- **Bebop 16th runs (S×4)**: chromatic scalar passages — energy
- **Quarter/half notes**: resolution and breathing room

### Multiple BGM Tracks

Cycle by stage: `style = (stageNum - 1) % trackCount`

Each track uses different: key, BPM, melody wave type, drum pattern.

### Boss-Specific BGM

Stop normal BGM → play arpeggio entrance → start boss BGM:
```javascript
audioSystem.stopBGM();
audioSystem.playBossAppear(); // C-E-G rapid arpeggio
setTimeout(() => audioSystem.startBossBGM(), 1100);
```

### 8-bit Arpeggio Chord (signature sound)

Cycle C-E-G across octaves at ~22ms per note:
```javascript
for (let i = 0; i < 24; i++) {
    setTimeout(() => {
        const freq = arpNotes[i % 9]; // 3 notes × 3 octaves
        createTone(freq, 0.07, 'square', 0.3);
    }, i * 22);
}
```

### Drum Synthesis

| Sound | Technique |
|-------|-----------|
| Kick | Sine osc, freq sweep 185→30 Hz in 70ms |
| Snare | White noise buffer + triangle osc sweep |
| Hi-hat | Highpass-filtered (8kHz) noise, 20ms (closed) / 60ms (open) |

### Sound Effects

| Effect | Technique |
|--------|-----------|
| Shoot | Square 200→800 Hz sweep, 100ms |
| Hit | Sawtooth 250→40 Hz sweep + sine sub-bass |
| Explosion | Sawtooth 350→25 Hz + sine 80→20 Hz |
| Power-up | Ascending notes [330,440,523,659,784] at 45ms intervals |

## 6. Font Embedding

Use pixel-art bitmap fonts for authentic retro feel.

### Recommended: Ark Pixel

Download Ark Pixel font (supports CJK): [ark-pixel-font](https://github.com/TakWolf/ark-pixel-font)

```
fonts/
├── ark-pixel-12px-proportional-zh_cn.otf.woff2
└── ark-pixel-12px-proportional-latin.otf.woff2
```

### @font-face Setup

Split by unicode-range for efficient loading:
```css
@font-face {
    font-family: 'Ark Pixel 12px';
    src: url('fonts/ark-pixel-12px-proportional-zh_cn.otf.woff2') format('woff2');
    font-display: swap;
    unicode-range: U+4E00-9FFF, U+3000-303F; /* CJK */
}
@font-face {
    font-family: 'Ark Pixel 12px';
    src: url('fonts/ark-pixel-12px-proportional-latin.otf.woff2') format('woff2');
    font-display: swap;
    unicode-range: U+0000-00FF; /* Latin */
}
```

### Anti-aliasing Kill

Critical for pixel fonts — disable all smoothing:
```css
body {
    font-family: 'Ark Pixel 12px', 'Courier New', monospace;
    font-smooth: never;
    -webkit-font-smoothing: none;
}
```

## 7. Debug Tools

Add a debug panel (checkbox in CRT settings) for:
- **God mode**: damage triggers invincibility + heal instead of death
- Stage skip, weapon level override, boss type selector

```javascript
let godMode = false;
function damagePlayer() {
    if (godMode) { lives = 3; updateLivesDisplay(lives); return false; }
    lives--;
    return lives <= 0;
}
```

## Quick Start Checklist

1. Create `index.html` with canvas, UI overlay, start/gameover screens
2. Create `game.js`: CONFIG → sprites → player → bullet classes → enemy → boss(es) → game loop
3. Create `audio.js`: tone generator → SFX methods → BGM data + playback engine
4. Download pixel font into `fonts/`
5. Optional: add `CRTFilter.js` for WebGL post-processing
6. Open `index.html` directly in browser — no server needed

## Credits & Licenses

This skill bundles or references the following open source projects:

### Ark Pixel Font (方舟像素字体)

- **Author**: [TakWolf](https://github.com/TakWolf)
- **Repository**: https://github.com/TakWolf/ark-pixel-font
- **License**: [SIL Open Font License 1.1 (OFL-1.1)](https://github.com/TakWolf/ark-pixel-font/blob/master/LICENSE-OFL) (font files) + [MIT License](https://github.com/TakWolf/ark-pixel-font/blob/master/LICENSE-MIT) (build tools)
- **Reserved Font Name**: "方舟像素 / Ark Pixel"
- **Usage**: Bundled in `fonts/` directory. OFL license included as `fonts/OFL.txt`.

### CRTFilterWebGL

- **Author**: [Aka (Ichiaka)](https://github.com/Ichiaka)
- **Repository**: https://github.com/Ichiaka/CRTFilter
- **License**: [MIT License](https://github.com/Ichiaka/CRTFilter/blob/main/LICENSE)
- **Usage**: Bundled in `templates/CRTFilter.js`. Full MIT license header preserved in file.
