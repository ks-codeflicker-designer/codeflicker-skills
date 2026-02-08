// ============================================
// 像素动作游戏 - 框架模板
// 包含：关卡系统、多Boss架构、特殊武器、像素渲染
// ============================================

// ============================================
// DOM 元素引用
// ============================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const scoreDisplay = document.getElementById('score');
const livesDisplay = document.getElementById('lives');
const finalScoreDisplay = document.getElementById('final-score');
const stageDisplay = document.getElementById('stage');
const weaponDisplay = document.getElementById('weapon');
const stageProgressBar = document.getElementById('stage-progress');
const finalStageDisplay = document.getElementById('final-stage');
const killProgressDisplay = document.getElementById('kill-progress');

// ============================================
// 像素心形血量渲染
// ============================================
function updateLivesDisplay(currentLives) {
    const maxLives = 5;
    let html = '';
    for (let i = 0; i < maxLives; i++) {
        html += '<span class="' + (i < currentLives ? 'pixel-heart' : 'pixel-heart-empty') + '"></span>';
    }
    livesDisplay.innerHTML = html;
}

let crtFilter = null;

// ============================================
// [自定义] 游戏配置 - 所有可调数值集中管理
// ============================================
const CONFIG = {
    WIDTH: 320,             // Canvas 宽度（像素）
    HEIGHT: 400,            // Canvas 高度（像素）
    PIXEL_SIZE: 2,          // 精灵像素放大倍数
    FPS: 60,
    PLAYER_SPEED: 2.5,      // 玩家移动速度
    BULLET_SPEED: 5,        // 玩家子弹速度
    ENEMY_SPEED: 1,         // 敌人基础下落速度
    ENEMY_SPAWN_INTERVAL: 800,  // 敌人刷新间隔（ms）
    SHOOT_COOLDOWN: 130,    // 射击冷却（ms）
    BOSS_KILL_REQUIREMENT: 30,  // 击杀多少敌人后出Boss
};

// ============================================
// 游戏状态
// ============================================
let gameState = 'start';    // 'start' | 'playing' | 'gameover'
let godMode = false;        // 无敌调试模式
let score = 0, lives = 3, stage = 1, killCount = 0;
let specialType = 0;        // 0=无, 1=散射弹, 2=强化弹 [自定义武器类型]
let specialLevel = 0;       // 1-3 级
let enemies = [], bullets = [], enemyBullets = [], pickups = [];
let boss = null, keys = {};
let lastEnemySpawn = 0, lastShoot = 0, stageStartTime = 0;
let bossSpawned = false, playerHitTime = 0;
let bossNameTimer = 0, bossNameText = '';

// [自定义] Boss 名称映射
const BOSS_NAMES = {
    standard: '弹幕指挥官',
    twin: '双子星',
    magician: '幻影魔术师',
    swordsman: '铁壁剑客',
};
const INVINCIBLE_DURATION = 1500; // 受伤无敌时间（ms）

// ============================================
// [自定义] 精灵数据
// 使用字符串数组定义，'#' = 像素点，' ' = 空
// 每个字符串 = 一行像素
// ============================================
const SPRITES = {
    // 弓箭手玩家 - 手持弓箭的射手
    player: [
        '   ##   ','  #  #  ',' #    # ','########',
        '##-##-##','#  ##  #','   ##   ','  #  #  ',
    ],
    // 小怪 - 哥布林
    enemy1: [
        '  #  #  ','   ##   ',' ###### ','# #### #',
        '########','  #  #  ',' #    # ','#      #',
    ],
    // 大怪 - 兽人
    enemy2: [
        ' #    # ','  ####  ',' ###### ','## ## ##',
        '########',' # ## # ','#  ##  #','   ##   ',
    ],
    // 精英怪 - 黑暗骑士
    miniBoss: [
        ' ##  ## ','########','# #### #','########',
        '########','##    ##',' ###### ','  #  #  ',
    ],
    // Boss - 龙
    boss: [
        '  ##  ##  ',' #### ### ','##########','##########',
        '# ###### #','##########',' ###  ### ','  #    #  ',
    ],
    // 双子Boss - 双头龙
    twinBoss: [
        ' ## ## ','#######','# ### #','#######',
        ' ##### ','  # #  ',
    ],
    // 魔法Boss - 邪恶巫师
    magician: [
        '  ####  ',' # ## # ','########','# #### #',
        '########',' ###### ','  #  #  ',' ##  ## ',
    ],
    // 剑士Boss - 死亡骑士
    swordsman: [
        '########','# #### #','########','########',
        ' ###### ','  ####  ','  #  #  ','  ####  ',
    ],
    // 盾牌
    shield: [
        '##########','##########','##########',' ######## ',
    ],
    // 剑
    sword: [
        '  ##  ','  ##  ',' #### ','  ##  ','  ##  ','  ##  ',
    ],
    // 火球
    fireball: [
        ' ## ','####','####',' ## ',
    ],
    // 箭矢 - 简单尖头
    bullet: ['  ##  ','  ##  ','  ##  '],
    // 敌人子弹 - 魔法弹
    enemyBullet: [' ## ',' ## '],
    // 爱心拾取
    heart: [' # # ','#####','#####',' ### ','  #  '],
    // 散弹拾取 - 多重箭
    spreadPickup: [' # # ','## ##','  #  ','## ##',' # # '],
    // 力量拾取 - 强化箭
    powerPickup: ['  #  ',' ### ','#####',' ### ','  #  '],
};

// ============================================
// 像素渲染引擎
// ============================================

/**
 * 解析精灵字符串数组为像素坐标列表
 */
function parseSpriteData(spriteLines) {
    const pixels = [];
    for (let y = 0; y < spriteLines.length; y++)
        for (let x = 0; x < spriteLines[y].length; x++)
            if (spriteLines[y][x] === '#') pixels.push({ x, y });
    return pixels;
}

/**
 * 绘制像素精灵 - 带 RGB 色差（CRT 效果）
 * @param {string[]} sprite - 精灵数据
 * @param {number} x - 绘制 X 坐标
 * @param {number} y - 绘制 Y 坐标
 * @param {string} color - 主色 (CSS color)
 */
function drawSprite(sprite, x, y, color = '#0f0') {
    const pixels = parseSpriteData(sprite);
    const size = CONFIG.PIXEL_SIZE;
    pixels.forEach(p => {
        const px = Math.floor(x + p.x * size), py = Math.floor(y + p.y * size);
        // RGB 色差偏移 - 模拟CRT显示器的RGB像素分离
        ctx.fillStyle = 'rgba(255,0,0,0.3)'; ctx.fillRect(px - 0.5, py, size, size);
        ctx.fillStyle = 'rgba(0,255,0,0.3)'; ctx.fillRect(px, py, size, size);
        ctx.fillStyle = 'rgba(0,0,255,0.3)'; ctx.fillRect(px + 0.5, py, size, size);
        // 主色叠加
        ctx.fillStyle = color; ctx.fillRect(px, py, size, size);
    });
}

// ============================================
// 玩家
// ============================================
const player = {
    x: CONFIG.WIDTH / 2 - 8, y: CONFIG.HEIGHT - 60, width: 16, height: 16,
    // [自定义] 玩家移动范围设置
    // 'full' = 全屏移动（如横版卷轴、俯视角）
    // 'bottom' = 仅底部区域（如纵版射击）
    // 'center' = 中心区域（如某些固定视角游戏）
    moveArea: 'bottom', // 根据游戏类型设置
    draw() {
        // 受伤无敌闪烁效果（80ms间隔）
        if (playerHitTime > 0 && Date.now() - playerHitTime < INVINCIBLE_DURATION) {
            if (Math.floor(Date.now() / 80) % 2 === 0) return;
        }
        drawSprite(SPRITES.player, this.x, this.y, '#0ff');
    },
    update() {
        // [自定义] 根据移动范围限制玩家位置
        if (keys['ArrowLeft']) {
            this.x -= CONFIG.PLAYER_SPEED;
            if (this.x < 0) this.x = 0;
        }
        if (keys['ArrowRight']) {
            this.x += CONFIG.PLAYER_SPEED;
            if (this.x > CONFIG.WIDTH - this.width) this.x = CONFIG.WIDTH - this.width;
        }
        
        if (this.moveArea === 'full') {
            // 全屏移动
            if (keys['ArrowUp']) {
                this.y -= CONFIG.PLAYER_SPEED;
                if (this.y < 0) this.y = 0;
            }
            if (keys['ArrowDown']) {
                this.y += CONFIG.PLAYER_SPEED;
                if (this.y > CONFIG.HEIGHT - this.height) this.y = CONFIG.HEIGHT - this.height;
            }
        } else if (this.moveArea === 'bottom') {
            // 仅底部区域（纵版射击游戏）
            if (keys['ArrowUp']) {
                this.y -= CONFIG.PLAYER_SPEED;
                if (this.y < CONFIG.HEIGHT / 2) this.y = CONFIG.HEIGHT / 2;
            }
            if (keys['ArrowDown']) {
                this.y += CONFIG.PLAYER_SPEED;
                if (this.y > CONFIG.HEIGHT - this.height) this.y = CONFIG.HEIGHT - this.height;
            }
        } else if (this.moveArea === 'center') {
            // 中心区域移动
            const centerY = CONFIG.HEIGHT / 2;
            const range = CONFIG.HEIGHT / 4;
            if (keys['ArrowUp']) {
                this.y -= CONFIG.PLAYER_SPEED;
                if (this.y < centerY - range) this.y = centerY - range;
            }
            if (keys['ArrowDown']) {
                this.y += CONFIG.PLAYER_SPEED;
                if (this.y > centerY + range) this.y = centerY + range;
            }
        }
        
        if (keys[' '] && Date.now() - lastShoot > CONFIG.SHOOT_COOLDOWN) {
            shoot(); lastShoot = Date.now();
        }
    }
};

// ============================================
// 子弹类（支持角度射击 - 用于散射武器）
// ============================================
class Bullet {
    constructor(x, y, offsetX = 0, angle = 0) {
        this.x = x + offsetX; this.y = y;
        this.width = 10; this.height = 8;
        this.speed = CONFIG.BULLET_SPEED;
        this.angle = angle;
    }
    draw() {
        const c = specialType === 1 ? '#0ff' : specialType === 2 ? '#0f0' : '#ff0';
        drawSprite(SPRITES.bullet, this.x, this.y, c);
    }
    update() {
        this.x += Math.sin(this.angle) * this.speed;
        this.y -= Math.cos(this.angle) * this.speed;
    }
    isOffScreen() {
        return this.y < -10 || this.y > CONFIG.HEIGHT + 10 || this.x < -20 || this.x > CONFIG.WIDTH + 20;
    }
}

// ============================================
// 敌人子弹（支持速度向量 + 大型火球）
// ============================================
class EnemyBullet {
    constructor(x, y, vx = 0, vy = 1.2, large = false) {
        this.x = x; this.y = y;
        this.large = large;
        this.width = large ? 14 : 6;
        this.height = large ? 14 : 6;
        this.vx = vx; this.vy = vy;
    }
    draw() {
        if (this.large) drawSprite(SPRITES.fireball, this.x, this.y, '#f80');
        else drawSprite(SPRITES.enemyBullet, this.x, this.y, '#f0f');
    }
    update() { this.x += this.vx; this.y += this.vy; }
    isOffScreen() {
        return this.y > CONFIG.HEIGHT + 10 || this.y < -10 || this.x < -10 || this.x > CONFIG.WIDTH + 10;
    }
}

// ============================================
// 敌人 (type 1/2=普通, 3=小Boss)
// [自定义] 可以扩展更多敌人类型和移动模式
// ============================================
class Enemy {
    constructor(x, y, type = 1) {
        this.x = x; this.y = y; this.type = type;
        this.lastShot = Date.now();
        // [自定义] 移动模式：'down'=下落, 'horizontal'=横向, 'zigzag'=之字形, 'circle'=圆形等
        this.movePattern = 'down'; // 默认下落，可根据游戏需求修改
        this.movePhase = 0; // 用于复杂移动模式的相位
        if (type === 3) { // 小Boss - 更耐打，会掉落道具
            this.width = 20; this.height = 16;
            this.speed = CONFIG.ENEMY_SPEED * 0.5 + (stage - 1) * 0.08;
            this.sprite = SPRITES.miniBoss;
            this.hp = 8 + stage * 2; this.maxHp = this.hp;
            this.shootTimer = Math.random() * 800 + 500;
        } else { // 普通敌人
            this.width = 16; this.height = 16;
            this.speed = CONFIG.ENEMY_SPEED + (stage - 1) * 0.15;
            this.sprite = type === 1 ? SPRITES.enemy1 : SPRITES.enemy2;
            this.hp = 1; this.maxHp = 1;
            this.shootTimer = Math.random() * 1500 + 600;
            // [自定义] 可以随机分配不同的移动模式
            // const patterns = ['down', 'horizontal', 'zigzag'];
            // this.movePattern = patterns[Math.floor(Math.random() * patterns.length)];
        }
    }
    draw() {
        drawSprite(this.sprite, this.x, this.y, this.type === 3 ? '#fa0' : '#f00');
        if (this.type === 3) { // 小Boss显示血条
            ctx.fillStyle = '#f00'; ctx.fillRect(this.x - 2, this.y - 5, 24, 2);
            ctx.fillStyle = '#fa0'; ctx.fillRect(this.x - 2, this.y - 5, (this.hp / this.maxHp) * 24, 2);
        }
    }
    update() {
        // [自定义] 根据移动模式更新位置
        switch (this.movePattern) {
            case 'down':
                this.y += this.speed;
                break;
            case 'horizontal':
                this.x += this.speed * (this.movePhase % 2 === 0 ? 1 : -1);
                this.y += this.speed * 0.3;
                if (this.x <= 0 || this.x >= CONFIG.WIDTH - this.width) this.movePhase++;
                break;
            case 'zigzag':
                this.y += this.speed;
                this.x += Math.sin(this.movePhase * 0.1) * this.speed * 0.8;
                this.movePhase += 0.1;
                break;
            // [自定义] 可以添加更多移动模式
            // case 'circle':
            //     this.x += Math.cos(this.movePhase) * this.speed;
            //     this.y += Math.sin(this.movePhase) * this.speed + this.speed * 0.5;
            //     this.movePhase += 0.05;
            //     break;
            default:
                this.y += this.speed;
        }
        
        if (Date.now() - this.lastShot > this.shootTimer) {
            const dx = player.x - this.x, dy = player.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const spd = 1.0 + stage * 0.05;
            enemyBullets.push(new EnemyBullet(this.x + 5, this.y + this.height, (dx / dist) * spd, (dy / dist) * spd));
            if (this.type === 3) { // 小Boss额外两发侧射
                enemyBullets.push(new EnemyBullet(this.x, this.y + this.height, -0.5, 1.0));
                enemyBullets.push(new EnemyBullet(this.x + this.width, this.y + this.height, 0.5, 1.0));
            }
            this.lastShot = Date.now();
            this.shootTimer = this.type === 3 ? Math.random() * 800 + 500 : Math.random() * 1500 + 600;
        }
    }
    isOffScreen() {
        // [自定义] 根据游戏类型判断是否出屏
        // 下落式：检查底部
        // 横向卷轴：检查左右边界
        // 全屏移动：检查所有边界
        return this.y > CONFIG.HEIGHT || this.x < -20 || this.x > CONFIG.WIDTH + 20;
    }
}

// ============================================
// Boss 接口规范
// 所有 Boss 必须实现以下方法：
//   draw()              - 渲染 Boss + 血条
//   update()            - AI逻辑 + 发射弹幕
//   hitTest(bullet)     - 碰撞检测，返回 'hit' | 'blocked' | false
//   isDead()            - 是否击败
//   getPlayerBoxes()    - 返回碰撞盒数组 [{x,y,width,height}]
// ============================================

// ---- Boss 1: 经典弹幕Boss ----
// 5种弹幕模式循环切换
class Boss {
    constructor() {
        this.bossType = 'standard';
        this.width = 40; this.height = 32;
        this.x = CONFIG.WIDTH / 2 - this.width / 2; this.y = -50;
        this.speed = 0.5; this.moveDirection = 1;
        this.hp = 80 + stage * 30; this.maxHp = this.hp;
        this.lastShot = Date.now(); this.spawnTime = Date.now();
        this.spiralAngle = 0;
    }
    draw() {
        drawSprite(SPRITES.boss, this.x, this.y, '#f0f');
        const bw = 80, bx = this.x + this.width / 2 - bw / 2, by = this.y - 10;
        ctx.fillStyle = '#f00'; ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = '#0f0'; ctx.fillRect(bx, by, (this.hp / this.maxHp) * bw, 4);
    }
    update() {
        if (this.y < 40) { this.y += this.speed; }
        else {
            this.x += this.moveDirection * (1.5 + stage * 0.2);
            if (this.x <= 10 || this.x >= CONFIG.WIDTH - this.width - 10) this.moveDirection *= -1;
        }
        this.spiralAngle += 0.02;
        const now = Date.now(), cx = this.x + this.width / 2, cy = this.y + this.height;
        const bSpd = 0.6 + stage * 0.05;
        // [自定义] 弹幕模式 - 每4秒切换一种模式
        const phase = Math.floor((now - this.spawnTime) / 4000) % 5;
        switch (phase) {
            case 0: // 旋转放射弹
                if (now - this.lastShot > 600) {
                    const c = 5 + Math.min(stage, 3);
                    for (let i = 0; i < c; i++) {
                        const a = this.spiralAngle + (Math.PI * 2 / c) * i;
                        enemyBullets.push(new EnemyBullet(cx, cy, Math.cos(a) * bSpd, Math.sin(a) * bSpd));
                    }
                    this.lastShot = now;
                }
                break;
            case 1: // 扇形弹幕
                if (now - this.lastShot > 550) {
                    const s = 2 + Math.min(stage, 3);
                    for (let i = -s; i <= s; i++) {
                        const a = Math.PI / 2 + i * 0.18;
                        enemyBullets.push(new EnemyBullet(cx, cy, Math.cos(a) * (bSpd + 0.1), Math.sin(a) * (bSpd + 0.1)));
                    }
                    this.lastShot = now;
                }
                break;
            case 2: // 螺旋弹
                if (now - this.lastShot > 250) {
                    for (let s = 0; s < 2; s++) {
                        const a = this.spiralAngle * 3 + s * Math.PI;
                        enemyBullets.push(new EnemyBullet(cx, cy, Math.cos(a) * bSpd, Math.sin(a) * bSpd));
                    }
                    this.lastShot = now;
                }
                break;
            case 3: // 瞄准弹（追踪玩家位置）
                if (now - this.lastShot > 600) {
                    const dx = player.x - cx, dy = player.y - cy, aim = Math.atan2(dy, dx);
                    for (let i = -1; i <= 1; i++) {
                        const a = aim + i * 0.2;
                        enemyBullets.push(new EnemyBullet(cx, cy, Math.cos(a) * (bSpd + 0.2), Math.sin(a) * (bSpd + 0.2)));
                    }
                    this.lastShot = now;
                }
                break;
            case 4: // 环形弹（带缺口可躲避）
                if (now - this.lastShot > 800) {
                    const c = 10 + Math.min(stage, 4), g = Math.floor(Math.random() * c);
                    for (let i = 0; i < c; i++) {
                        if (i >= g && i < g + 5) continue; // 缺口
                        const a = (Math.PI * 2 / c) * i + this.spiralAngle;
                        enemyBullets.push(new EnemyBullet(cx, cy, Math.cos(a) * bSpd * 0.7, Math.sin(a) * bSpd * 0.7));
                    }
                    this.lastShot = now;
                }
                break;
        }
    }
    hitTest(bullet) {
        if (checkCollision(bullet, this)) { this.hp--; return 'hit'; }
        return false;
    }
    isDead() { return this.hp <= 0; }
    getPlayerBoxes() { return [{ x: this.x, y: this.y, width: this.width, height: this.height }]; }
}

// ---- Boss 2: 双子Boss（必须同时击杀） ----
// 机制：杀一只后1秒另一只开始回血，需要1.5秒内同时击杀
class TwinBoss {
    constructor() {
        this.bossType = 'twin';
        const hp = 40 + stage * 15;
        this.twins = [
            { x: CONFIG.WIDTH / 3 - 10, y: -50, hp: hp, maxHp: hp, alive: true, deadTime: 0, dir: 1 },
            { x: 2 * CONFIG.WIDTH / 3 - 10, y: -50, hp: hp, maxHp: hp, alive: true, deadTime: 0, dir: -1 },
        ];
        this.width = CONFIG.WIDTH; this.height = 32;
        this.x = 0; this.y = -50;
        this.hp = hp * 2; this.maxHp = hp * 2;
        this.lastShot = Date.now(); this.spawnTime = Date.now();
    }
    draw() {
        this.twins.forEach(t => {
            if (!t.alive) return;
            drawSprite(SPRITES.twinBoss, t.x, t.y, '#f0f');
            const bw = 30, bx = t.x + 7 - bw / 2, by = t.y - 8;
            ctx.fillStyle = '#f00'; ctx.fillRect(bx, by, bw, 3);
            ctx.fillStyle = '#f0f'; ctx.fillRect(bx, by, (t.hp / t.maxHp) * bw, 3);
        });
    }
    update() {
        const now = Date.now();
        this.twins.forEach((t, idx) => {
            if (!t.alive) {
                // 死亡后1秒开始复活（30%血量）
                if (t.deadTime > 0 && this.twins.some(o => o !== t && o.alive)) {
                    if (now - t.deadTime > 1000) {
                        t.alive = true; t.hp = Math.floor(t.maxHp * 0.3); t.deadTime = 0;
                    }
                }
                return;
            }
            if (t.y < 40) { t.y += 0.5; return; }
            const minX = idx === 0 ? 10 : CONFIG.WIDTH / 2 + 10;
            const maxX = idx === 0 ? CONFIG.WIDTH / 2 - 24 : CONFIG.WIDTH - 24;
            t.x += t.dir * 0.8;
            if (t.x <= minX || t.x >= maxX) t.dir *= -1;
        });
        // 只向前直射
        if (now - this.lastShot > 700) {
            this.twins.forEach(t => {
                if (!t.alive || t.y < 40) return;
                const cx = t.x + 7;
                enemyBullets.push(new EnemyBullet(cx - 4, t.y + 12, 0, 1.2));
                enemyBullets.push(new EnemyBullet(cx + 4, t.y + 12, 0, 1.2));
            });
            this.lastShot = now;
        }
        this.hp = this.twins.reduce((s, t) => s + (t.alive ? t.hp : 0), 0);
    }
    hitTest(bullet) {
        for (const t of this.twins) {
            if (!t.alive) continue;
            if (checkCollision(bullet, { x: t.x, y: t.y, width: 14, height: 12 })) {
                t.hp--;
                if (t.hp <= 0) { t.alive = false; t.deadTime = Date.now(); }
                return 'hit';
            }
        }
        return false;
    }
    isDead() {
        if (this.twins.some(t => t.alive)) return false;
        const t0 = this.twins[0].deadTime, t1 = this.twins[1].deadTime;
        return t0 > 0 && t1 > 0 && Math.abs(t0 - t1) <= 1500;
    }
    getPlayerBoxes() {
        return this.twins.filter(t => t.alive).map(t => ({ x: t.x, y: t.y, width: 14, height: 12 }));
    }
}

// ---- Boss 3: 魔术师Boss（闪烁传送+大型火焰弹） ----
// 机制：四阶段循环 可见→淡出→隐身→淡入，只有可见时可受伤
class MagicianBoss {
    constructor() {
        this.bossType = 'magician';
        this.width = 16; this.height = 16;
        this.x = CONFIG.WIDTH / 2 - 8; this.y = -50;
        this.hp = 60 + stage * 20; this.maxHp = this.hp;
        this.lastShot = Date.now(); this.spawnTime = Date.now();
        this.phase = 0; // 0=可见, 1=淡出, 2=不可见, 3=淡入
        this.phaseTimer = Date.now();
        this.teleportCD = 2500;
        this.moveDir = 1;
    }
    draw() {
        if (this.phase === 2) return;
        const flicker = (this.phase === 1 || this.phase === 3) && Math.floor(Date.now() / 60) % 2 === 0;
        if (!flicker) drawSprite(SPRITES.magician, this.x, this.y, '#a0f');
        if (this.phase === 0 || this.phase === 3) {
            const bw = 40, bx = this.x - 12, by = this.y - 8;
            ctx.fillStyle = '#f00'; ctx.fillRect(bx, by, bw, 3);
            ctx.fillStyle = '#a0f'; ctx.fillRect(bx, by, (this.hp / this.maxHp) * bw, 3);
        }
    }
    update() {
        const now = Date.now(), elapsed = now - this.phaseTimer;
        if (this.y < 40 && this.phase === 0) { this.y += 0.5; return; }
        if (this.phase === 0) {
            this.x += this.moveDir * 0.6;
            if (this.x <= 10 || this.x >= CONFIG.WIDTH - this.width - 10) this.moveDir *= -1;
            if (now - this.lastShot > 1200) {
                const cx = this.x + 8, cy = this.y + this.height;
                const dx = player.x - cx, dy = player.y - cy;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                enemyBullets.push(new EnemyBullet(cx, cy, (dx / dist) * 0.5, (dy / dist) * 0.5, true));
                enemyBullets.push(new EnemyBullet(cx, cy, -0.8, 0.6));
                enemyBullets.push(new EnemyBullet(cx, cy, 0.8, 0.6));
                this.lastShot = now;
            }
            if (elapsed > this.teleportCD) { this.phase = 1; this.phaseTimer = now; }
        } else if (this.phase === 1) {
            if (elapsed > 250) { this.phase = 2; this.phaseTimer = now; this.x = Math.random() * (CONFIG.WIDTH - 30) + 10; this.y = 15 + Math.random() * 50; }
        } else if (this.phase === 2) {
            if (elapsed > 350) { this.phase = 3; this.phaseTimer = now; }
        } else if (this.phase === 3) {
            if (elapsed > 250) { this.phase = 0; this.phaseTimer = now; }
        }
    }
    hitTest(bullet) {
        if (this.phase !== 0) return false;
        if (checkCollision(bullet, this)) { this.hp--; return 'hit'; }
        return false;
    }
    isDead() { return this.hp <= 0; }
    getPlayerBoxes() {
        if (this.phase !== 0) return [];
        return [{ x: this.x, y: this.y, width: this.width, height: this.height }];
    }
}

// ---- Boss 4: 剑客Boss（盾牌格挡+剑攻击窗口） ----
// 机制：盾牌挡前方伤害，只有攻击时伸出的剑可以被命中
class SwordsmanBoss {
    constructor() {
        this.bossType = 'swordsman';
        this.width = 20; this.height = 16;
        this.x = CONFIG.WIDTH / 2 - 10; this.y = -50;
        this.hp = 70 + stage * 25; this.maxHp = this.hp;
        this.moveDir = 1;
        this.lastShot = Date.now(); this.spawnTime = Date.now();
        this.attacking = false; this.attackStart = 0;
        this.attackCD = 2200; this.attackDur = 900;
        this.swordExt = 0;
        this.lastAttack = Date.now();
    }
    draw() {
        drawSprite(SPRITES.swordsman, this.x, this.y, '#ff8');
        drawSprite(SPRITES.shield, this.x - 1, this.y + this.height, '#88f');
        if (this.attacking && this.swordExt > 2) {
            drawSprite(SPRITES.sword, this.x + 5, this.y + this.height + 8 + Math.floor(this.swordExt) - 12, '#ff0');
        }
        const bw = 40, bx = this.x - 10, by = this.y - 8;
        ctx.fillStyle = '#f00'; ctx.fillRect(bx, by, bw, 3);
        ctx.fillStyle = '#ff8'; ctx.fillRect(bx, by, (this.hp / this.maxHp) * bw, 3);
    }
    update() {
        const now = Date.now();
        if (this.y < 40) { this.y += 0.5; return; }
        this.x += this.moveDir * (1.0 + stage * 0.12);
        if (this.x <= 10 || this.x >= CONFIG.WIDTH - this.width - 10) this.moveDir *= -1;
        if (!this.attacking && now - this.lastAttack > this.attackCD) {
            this.attacking = true; this.attackStart = now; this.swordExt = 0;
        }
        if (this.attacking) {
            const e = now - this.attackStart;
            if (e < 200) this.swordExt = (e / 200) * 18;
            else if (e < this.attackDur - 200) {
                this.swordExt = 18;
                if (now - this.lastShot > 200) {
                    const cx = this.x + this.width / 2;
                    enemyBullets.push(new EnemyBullet(cx, this.y + this.height + 26, 0, 1.5));
                    this.lastShot = now;
                }
            } else if (e < this.attackDur) {
                this.swordExt = 18 * (1 - (e - (this.attackDur - 200)) / 200);
            } else {
                this.attacking = false; this.lastAttack = now; this.swordExt = 0;
            }
        }
    }
    hitTest(bullet) {
        const shieldBox = { x: this.x - 1, y: this.y + this.height, width: this.width + 2, height: 8 };
        if (this.attacking && this.swordExt > 5) {
            const swordBox = { x: this.x + 3, y: this.y + this.height + 8, width: 14, height: Math.floor(this.swordExt) };
            if (checkCollision(bullet, swordBox)) { this.hp--; return 'hit'; }
        }
        if (checkCollision(bullet, shieldBox)) { return 'blocked'; }
        if (checkCollision(bullet, this)) { this.hp--; return 'hit'; }
        return false;
    }
    isDead() { return this.hp <= 0; }
    getPlayerBoxes() {
        const boxes = [
            { x: this.x, y: this.y, width: this.width, height: this.height },
            { x: this.x - 1, y: this.y + this.height, width: this.width + 2, height: 8 },
        ];
        if (this.attacking && this.swordExt > 2) {
            boxes.push({ x: this.x + 3, y: this.y + this.height + 8, width: 14, height: Math.floor(this.swordExt) });
        }
        return boxes;
    }
}

// ============================================
// 拾取物（心/散射弹/强化弹）
// [自定义] 可以扩展更多道具类型
// ============================================
class Pickup {
    constructor(x, y, type) { // 'heart', 'spread', 'power'
        this.x = x; this.y = y; this.type = type;
        this.width = 10; this.height = 10;
        this.speed = 0.7; this.bobPhase = Math.random() * Math.PI * 2;
    }
    draw() {
        this.bobPhase += 0.1;
        const by = Math.sin(this.bobPhase) * 3;
        const sp = this.type === 'heart' ? SPRITES.heart : this.type === 'spread' ? SPRITES.spreadPickup : SPRITES.powerPickup;
        const c = this.type === 'heart' ? '#f33' : this.type === 'spread' ? '#3ff' : '#ff3';
        drawSprite(sp, this.x, this.y + by, c);
    }
    update() { this.y += this.speed; }
    isOffScreen() { return this.y > CONFIG.HEIGHT + 10; }
}

// ============================================
// [自定义] 特殊武器射击系统
// specialType: 0=基础, 1=散射, 2=强化
// specialLevel: 1-3 级
// ============================================
function shoot() {
    audioSystem.playShoot();
    const px = player.x, py = player.y;

    if (specialType === 1) {
        // 散射弹 - 多方向发射
        if (specialLevel === 1) {
            [-0.35, 0, 0.35].forEach(a => bullets.push(new Bullet(px + 3, py, 0, a)));
        } else if (specialLevel === 2) {
            [-0.45, -0.2, 0, 0.2, 0.45].forEach(a => bullets.push(new Bullet(px + 3, py, 0, a)));
        } else {
            [-0.55, -0.35, -0.17, 0, 0.17, 0.35, 0.55].forEach(a => bullets.push(new Bullet(px + 3, py, 0, a)));
        }
    } else if (specialType === 2) {
        // 强化弹 - 前方密集射击
        if (specialLevel === 1) {
            bullets.push(new Bullet(px, py, -3)); bullets.push(new Bullet(px, py, 9));
        } else if (specialLevel === 2) {
            bullets.push(new Bullet(px + 3, py)); bullets.push(new Bullet(px, py, -5)); bullets.push(new Bullet(px, py, 11));
        } else {
            bullets.push(new Bullet(px + 3, py)); bullets.push(new Bullet(px, py, -5));
            bullets.push(new Bullet(px, py, 11)); bullets.push(new Bullet(px, py, -8)); bullets.push(new Bullet(px, py, 14));
        }
    } else {
        bullets.push(new Bullet(px + 3, py)); // 基础单发
    }
}

function updateWeaponDisplay() {
    if (specialType === 0) weaponDisplay.textContent = 'BASE';
    else if (specialType === 1) weaponDisplay.textContent = 'SPD' + specialLevel;
    else weaponDisplay.textContent = 'PWR' + specialLevel;
}

// ============================================
// 伤害与关卡系统
// ============================================
function damagePlayer() {
    if (Date.now() - playerHitTime < INVINCIBLE_DURATION) return false;
    playerHitTime = Date.now();
    audioSystem.playHit();
    if (godMode) { lives = 3; updateLivesDisplay(lives); return false; }
    lives--;
    updateLivesDisplay(lives);
    return lives <= 0;
}

function updateStage() {
    const progress = Math.min((killCount / CONFIG.BOSS_KILL_REQUIREMENT) * 100, 100);
    stageProgressBar.style.width = progress + '%';
    killProgressDisplay.textContent = `${killCount}/${CONFIG.BOSS_KILL_REQUIREMENT}`;
    if (killCount >= CONFIG.BOSS_KILL_REQUIREMENT && !bossSpawned) spawnBoss();
}

function spawnBoss() {
    bossSpawned = true;
    // [自定义] 随机Boss类型 - 在这里添加新的Boss类
    const types = [Boss, TwinBoss, MagicianBoss, SwordsmanBoss];
    const BossClass = types[Math.floor(Math.random() * types.length)];
    boss = new BossClass();
    bossNameText = BOSS_NAMES[boss.bossType] || 'BOSS';
    bossNameTimer = Date.now();
    audioSystem.stopBGM();
    audioSystem.playBossAppear();
    setTimeout(() => audioSystem.startBossBGM(), 1100);
}

// [自定义] 关卡难度递增公式
function nextStage() {
    stage++; stageDisplay.textContent = stage;
    killCount = 0; bossSpawned = false; boss = null;
    CONFIG.ENEMY_SPAWN_INTERVAL = Math.max(400, 800 - stage * 50);
    CONFIG.BOSS_KILL_REQUIREMENT = 30 + stage * 8;
    CONFIG.ENEMY_SPEED = 1 + (stage - 1) * 0.15;
    audioSystem.stopBGM();
    setTimeout(() => audioSystem.startBGM(stage), 600);
}

// ============================================
// AABB 碰撞检测
// ============================================
function checkCollision(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

// ============================================
// 主循环
// ============================================
function spawnEnemy() {
    // [自定义] 敌人生成位置和方式
    // 不限制为下落式，可以根据游戏类型生成：
    // - 纵版射击：从顶部生成，y = -16
    // - 横版卷轴：从左右两侧生成，x = -16 或 CONFIG.WIDTH
    // - 俯视角：从四周生成
    // - 其他：根据实际需求设置
    
    // 示例：纵版射击（从顶部生成）
    const x = Math.random() * (CONFIG.WIDTH - 16);
    enemies.push(new Enemy(x, -16, Math.random() > 0.5 ? 1 : 2));
    
    // 示例：横版卷轴（从左侧生成）
    // const y = Math.random() * (CONFIG.HEIGHT - 16);
    // enemies.push(new Enemy(-16, y, Math.random() > 0.5 ? 1 : 2));
    
    // 概率双刷
    if (Math.random() < 0.3 + stage * 0.05) {
        enemies.push(new Enemy(Math.random() * (CONFIG.WIDTH - 16), -24, Math.random() > 0.5 ? 1 : 2));
    }
}

function updateGame() {
    player.update();
    bullets = bullets.filter(b => { b.update(); return !b.isOffScreen(); });
    enemyBullets = enemyBullets.filter(b => { b.update(); return !b.isOffScreen(); });
    enemies = enemies.filter(e => { e.update(); return !e.isOffScreen(); });

    // 拾取物碰撞
    pickups = pickups.filter(pk => {
        pk.update();
        if (checkCollision(player, pk)) {
            if (pk.type === 'heart') {
                if (lives < 5) { lives++; updateLivesDisplay(lives); audioSystem.playHeartPickup(); }
            } else if (pk.type === 'spread') {
                if (specialType === 1) specialLevel = Math.min(specialLevel + 1, 3);
                else { specialType = 1; specialLevel = 1; }
                updateWeaponDisplay(); audioSystem.playPowerUp();
            } else if (pk.type === 'power') {
                if (specialType === 2) specialLevel = Math.min(specialLevel + 1, 3);
                else { specialType = 2; specialLevel = 1; }
                updateWeaponDisplay(); audioSystem.playPowerUp();
            }
            return false;
        }
        return !pk.isOffScreen();
    });

    if (boss) boss.update();

    const spawnInterval = bossSpawned ? CONFIG.ENEMY_SPAWN_INTERVAL * 2 : CONFIG.ENEMY_SPAWN_INTERVAL;
    if (Date.now() - lastEnemySpawn > spawnInterval) { spawnEnemy(); lastEnemySpawn = Date.now(); }

    // 子弹 vs 敌人
    bullets.forEach((bullet, bi) => {
        enemies.forEach((enemy, ei) => {
            if (checkCollision(bullet, enemy)) {
                bullets.splice(bi, 1);
                enemy.hp--;
                if (enemy.hp <= 0) {
                    const wasMini = enemy.type === 3;
                    enemies.splice(ei, 1);
                    score += wasMini ? 500 : 100;
                    killCount++;
                    scoreDisplay.textContent = score;
                    audioSystem.playExplosion();
                    // [自定义] 小Boss随机掉落
                    if (wasMini) {
                        const r = Math.random();
                        if (r < 0.4) pickups.push(new Pickup(enemy.x + 5, enemy.y, 'heart'));
                        else if (r < 0.7) pickups.push(new Pickup(enemy.x + 5, enemy.y, 'spread'));
                        else pickups.push(new Pickup(enemy.x + 5, enemy.y, 'power'));
                    }
                    // 每N杀生成小Boss
                    if (killCount > 0 && killCount % 7 === 0 && !bossSpawned) {
                        enemies.push(new Enemy(Math.random() * (CONFIG.WIDTH - 20), -20, 3));
                    }
                }
            }
        });
        // 子弹 vs Boss
        if (boss) {
            const result = boss.hitTest(bullet);
            if (result) {
                bullets.splice(bi, 1);
                if (result === 'hit') { score += 10; scoreDisplay.textContent = score; }
                if (boss.isDead()) {
                    audioSystem.playExplosion();
                    score += 1000; scoreDisplay.textContent = score;
                    boss = null; nextStage();
                }
            }
        }
    });

    // 敌人撞玩家
    enemies.forEach((enemy, ei) => {
        if (checkCollision(player, enemy)) { enemies.splice(ei, 1); if (damagePlayer()) gameOver(); }
    });
    // Boss撞玩家
    if (boss) {
        const boxes = boss.getPlayerBoxes();
        for (const box of boxes) {
            if (checkCollision(player, box)) { if (damagePlayer()) gameOver(); break; }
        }
    }
    // 敌弹撞玩家
    enemyBullets.forEach((b, bi) => {
        if (checkCollision(player, b)) { enemyBullets.splice(bi, 1); if (damagePlayer()) gameOver(); }
    });

    updateStage();
}

// ============================================
// 渲染
// ============================================
function drawGame() {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    // 星空背景
    ctx.fillStyle = '#111';
    for (let i = 0; i < 80; i++) {
        ctx.fillRect((Date.now() * 0.02 + i * 37) % CONFIG.WIDTH, (Date.now() * 0.05 + i * 53) % CONFIG.HEIGHT, 1, 1);
    }
    pickups.forEach(p => p.draw());
    player.draw();
    bullets.forEach(b => b.draw());
    enemyBullets.forEach(b => b.draw());
    enemies.forEach(e => e.draw());
    if (boss) boss.draw();

    // Boss名称显示（3秒渐隐）
    if (bossNameTimer > 0) {
        const elapsed = Date.now() - bossNameTimer;
        if (elapsed < 3000) {
            const alpha = elapsed < 2000 ? 1.0 : 1.0 - (elapsed - 2000) / 1000;
            ctx.save();
            ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            ctx.font = '8px monospace';
            ctx.fillStyle = `rgba(255,50,50,${alpha * 0.8})`;
            ctx.fillText('⚠ WARNING ⚠', CONFIG.WIDTH / 2, 50);
            ctx.font = 'bold 12px monospace';
            ctx.fillStyle = `rgba(255,255,0,${alpha})`;
            ctx.fillText(bossNameText, CONFIG.WIDTH / 2, 62);
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                const tw = ctx.measureText(bossNameText).width;
                ctx.fillStyle = `rgba(255,255,0,${alpha * 0.6})`;
                ctx.fillRect(CONFIG.WIDTH / 2 - tw / 2, 76, tw, 1);
            }
            ctx.restore();
        } else { bossNameTimer = 0; }
    }
}

function gameLoop() {
    if (gameState === 'playing') { updateGame(); drawGame(); }
    else {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        ctx.fillStyle = '#111';
        for (let i = 0; i < 80; i++) {
            ctx.fillRect((Date.now() * 0.02 + i * 37) % CONFIG.WIDTH, (Date.now() * 0.05 + i * 53) % CONFIG.HEIGHT, 1, 1);
        }
    }
    requestAnimationFrame(gameLoop);
}

// ============================================
// 游戏生命周期
// ============================================
function startGame() {
    audioSystem.resume(); audioSystem.startBGM(1);
    gameState = 'playing';
    score = 0; lives = 3; stage = 1; killCount = 0;
    specialType = 0; specialLevel = 0;
    enemies = []; bullets = []; enemyBullets = []; pickups = [];
    boss = null; bossSpawned = false; playerHitTime = 0;
    lastEnemySpawn = Date.now();
    CONFIG.BOSS_KILL_REQUIREMENT = 30; CONFIG.ENEMY_SPEED = 1;
    player.x = CONFIG.WIDTH / 2 - 8; player.y = CONFIG.HEIGHT - 60;
    scoreDisplay.textContent = score;
    updateLivesDisplay(lives); stageDisplay.textContent = stage;
    updateWeaponDisplay();
    stageProgressBar.style.width = '0%';
    if (startScreen) startScreen.style.display = 'none';
    if (gameOverScreen) gameOverScreen.style.display = 'none';
}

function gameOver() {
    audioSystem.stopBGM();
    gameState = 'gameover';
    finalScoreDisplay.textContent = score;
    finalStageDisplay.textContent = stage;
    if (gameOverScreen) gameOverScreen.style.display = 'flex';
}

// ============================================
// 输入系统
// ============================================
let spacePressed = false;
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (!spacePressed) { spacePressed = true; if (gameState === 'start' || gameState === 'gameover') startGame(); }
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    if (e.key === ' ' || e.code === 'Space') spacePressed = false;
});

// ============================================
// CRT 滤镜初始化 & 调试面板
// ============================================
function initCRTFilter() {
    crtFilter = new CRTFilterWebGL(canvas, {
        barrelDistortion: 0.05, curvature: 0.27, chromaticAberration: 0.0032,
        staticNoise: 0.05, horizontalTearing: 0.0, glowBloom: 0.35,
        verticalJitter: 0.0001, retraceLines: true, scanlineIntensity: 0.35,
        dotMask: true, brightness: 1.1, contrast: 0.8, desaturation: 0.1,
        flicker: 0.04, signalLoss: 0.0
    });
    crtFilter.start(); setupCRTDebugPanel();
}

function setupCRTDebugPanel() {
    const panel = document.getElementById('crt-debug-panel');
    const toggleBtn = document.getElementById('toggle-crt-panel');
    toggleBtn.addEventListener('click', () => panel.classList.toggle('hidden'));
    const controls = {
        'curvature': v => crtFilter.config.curvature = parseFloat(v),
        'barrel': v => crtFilter.config.barrelDistortion = parseFloat(v),
        'aberration': v => crtFilter.config.chromaticAberration = parseFloat(v),
        'scanline': v => crtFilter.config.scanlineIntensity = parseFloat(v),
        'glow': v => crtFilter.config.glowBloom = parseFloat(v),
        'noise': v => crtFilter.config.staticNoise = parseFloat(v),
        'flicker': v => crtFilter.config.flicker = parseFloat(v),
        'brightness': v => crtFilter.config.brightness = parseFloat(v),
        'contrast': v => crtFilter.config.contrast = parseFloat(v),
    };
    Object.keys(controls).forEach(key => {
        const ctrl = document.getElementById(`ctrl-${key}`);
        const val = document.getElementById(`val-${key}`);
        if (ctrl && val) ctrl.addEventListener('input', e => { val.textContent = e.target.value; controls[key](e.target.value); });
    });
    const r = document.getElementById('ctrl-retrace'), d = document.getElementById('ctrl-dotmask');
    if (r) r.addEventListener('change', e => crtFilter.config.retraceLines = e.target.checked);
    if (d) d.addEventListener('change', e => crtFilter.config.dotMask = e.target.checked);
    const gm = document.getElementById('ctrl-godmode');
    if (gm) gm.addEventListener('change', e => { godMode = e.target.checked; });
}

window.addEventListener('DOMContentLoaded', () => setTimeout(initCRTFilter, 100));
updateLivesDisplay(3);
gameLoop();
