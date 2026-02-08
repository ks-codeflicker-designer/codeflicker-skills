// ============================================
// 8-bit 音乐系统 - 框架模板
// Web Audio API 合成器 + 数据驱动BGM + 音效
// ============================================

class Audio8bit {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterVolume = 0.25;
        this.bgmPlaying = false;
        this.sectionLoops = 0;
        this.currentBGM = 0;
    }

    // ============================================
    // 核心：音调生成器（所有音乐和音效的基础）
    // frequency: 频率(Hz), duration: 时长(秒)
    // type: 'square'|'triangle'|'sawtooth'|'sine'
    // volume: 音量(0-1), detune: 微调(cents), delay: 延迟效果
    // ============================================
    createTone(frequency, duration, type = 'square', volume = 1.0, detune = 0, delay = 0) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        oscillator.detune.value = detune;
        const now = this.audioContext.currentTime;
        // ADSR 包络
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * volume, now + 0.008);
        gainNode.gain.setValueAtTime(this.masterVolume * volume * 0.75, now + 0.028);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
        oscillator.connect(gainNode);
        if (delay > 0) {
            const dn = this.audioContext.createDelay(1.0);
            dn.delayTime.value = delay;
            const fb = this.audioContext.createGain();
            fb.gain.value = 0.2;
            gainNode.connect(dn); dn.connect(fb); fb.connect(dn); dn.connect(this.audioContext.destination);
        }
        gainNode.connect(this.audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + duration + (delay > 0 ? 0.3 : 0));
        return oscillator;
    }

    // 失真吉他音色（叠加波形）
    playDistortedGuitar(frequency, duration, volume = 0.3) {
        this.createTone(frequency, duration, 'sawtooth', volume);
        this.createTone(frequency, duration, 'square', volume * 0.35, 7);
        this.createTone(frequency * 1.005, duration * 0.85, 'sawtooth', volume * 0.25, -5);
    }

    // 强力和弦（根音+五度+八度）
    playPowerChord(root, duration, volume = 0.2) {
        this.playDistortedGuitar(root, duration, volume);
        this.playDistortedGuitar(root * 1.5, duration, volume * 0.7);
        this.playDistortedGuitar(root * 2, duration * 0.7, volume * 0.4);
    }

    // ============================================
    // 音效合成
    // ============================================

    playShoot() {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'square';
        const now = this.audioContext.currentTime;
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
        gain.gain.setValueAtTime(this.masterVolume * 0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain); gain.connect(this.audioContext.destination);
        osc.start(now); osc.stop(now + 0.1);
    }

    playHit() {
        const now = this.audioContext.currentTime;
        // 主体：锯齿波下扫
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
        gain.gain.setValueAtTime(this.masterVolume * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain); gain.connect(this.audioContext.destination);
        osc.start(now); osc.stop(now + 0.25);
        // 低频撞击
        const sub = this.audioContext.createOscillator();
        const subG = this.audioContext.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(100, now);
        sub.frequency.exponentialRampToValueAtTime(30, now + 0.15);
        subG.gain.setValueAtTime(this.masterVolume * 0.5, now);
        subG.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        sub.connect(subG); subG.connect(this.audioContext.destination);
        sub.start(now); sub.stop(now + 0.15);
    }

    playExplosion() {
        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.35);
        gain.gain.setValueAtTime(this.masterVolume * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain); gain.connect(this.audioContext.destination);
        osc.start(now); osc.stop(now + 0.35);
        const sub = this.audioContext.createOscillator();
        const subG = this.audioContext.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(80, now);
        sub.frequency.exponentialRampToValueAtTime(20, now + 0.3);
        subG.gain.setValueAtTime(this.masterVolume * 0.4, now);
        subG.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        sub.connect(subG); subG.connect(this.audioContext.destination);
        sub.start(now); sub.stop(now + 0.3);
    }

    playPowerUp() {
        [330, 440, 523, 659, 784].forEach((f, i) => {
            setTimeout(() => this.createTone(f, 0.12, 'square', 0.35), i * 45);
        });
    }

    playHeartPickup() {
        [523, 659, 784, 1047].forEach((f, i) => {
            setTimeout(() => {
                this.createTone(f, 0.15, 'sine', 0.3);
                this.createTone(f, 0.1, 'triangle', 0.15);
            }, i * 60);
        });
    }

    // ============================================
    // Boss 登场 - 8-bit 琶音和弦闪烁
    // C-E-G 三音在三个八度间快速循环（~22ms/音）
    // ============================================
    playBossAppear() {
        const arpNotes = [
            261.63, 329.63, 392.00,   // C4-E4-G4
            523.25, 659.25, 783.99,   // C5-E5-G5
            1046.50, 1318.51, 1567.98 // C6-E6-G6
        ];
        for (let i = 0; i < 24; i++) {
            setTimeout(() => {
                const freq = arpNotes[i % arpNotes.length];
                const vol = 0.25 + (i / 24) * 0.15;
                this.createTone(freq, 0.07, 'square', vol);
                this.createTone(freq, 0.05, 'triangle', vol * 0.4);
            }, i * 22);
        }
        // 低音冲击
        setTimeout(() => {
            this.createTone(65.41, 1.0, 'sawtooth', 0.45);
            this.createTone(130.81, 0.8, 'square', 0.35);
            this.createTone(261.63, 0.6, 'square', 0.25);
            this.createTone(329.63, 0.6, 'square', 0.2);
            this.createTone(392.00, 0.6, 'square', 0.2);
        }, 550);
        setTimeout(() => this.createTone(32.70, 0.5, 'sine', 0.5), 900);
    }

    // ============================================
    // 鼓组合成
    // ============================================

    playKick() {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sine';
        const now = this.audioContext.currentTime;
        osc.frequency.setValueAtTime(185, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.07);
        gain.gain.setValueAtTime(this.masterVolume * 1.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain); gain.connect(this.audioContext.destination);
        osc.start(now); osc.stop(now + 0.2);
    }

    playSnare() {
        const now = this.audioContext.currentTime;
        // 白噪声
        const noise = this.audioContext.createBufferSource();
        const gain = this.audioContext.createGain();
        const bufSz = this.audioContext.sampleRate * 0.1;
        const buf = this.audioContext.createBuffer(1, bufSz, this.audioContext.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufSz; i++) d[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        gain.gain.setValueAtTime(this.masterVolume * 0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        // 音调体
        const osc = this.audioContext.createOscillator();
        const oscG = this.audioContext.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.03);
        oscG.gain.setValueAtTime(this.masterVolume * 0.45, now);
        oscG.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
        noise.connect(gain); gain.connect(this.audioContext.destination);
        osc.connect(oscG); oscG.connect(this.audioContext.destination);
        noise.start(now); noise.stop(now + 0.1);
        osc.start(now); osc.stop(now + 0.06);
    }

    playHiHat(closed = true) {
        const dur = closed ? 0.02 : 0.06;
        const noise = this.audioContext.createBufferSource();
        const gain = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        const bufSz = this.audioContext.sampleRate * dur;
        const buf = this.audioContext.createBuffer(1, bufSz, this.audioContext.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufSz; i++) d[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        filter.type = 'highpass'; filter.frequency.value = 8000;
        const now = this.audioContext.currentTime;
        gain.gain.setValueAtTime(this.masterVolume * (closed ? 0.2 : 0.35), now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
        noise.connect(filter); filter.connect(gain); gain.connect(this.audioContext.destination);
        noise.start(now); noise.stop(now + dur);
    }

    // ============================================
    // [自定义] BGM 数据定义
    //
    // 节奏记号:
    //   Q  = 四分音符, E  = 八分音符, S  = 十六分音符
    //   T  = 三连八分 (Q/3), DQ = 附点四分 (Q*1.5)
    //   H  = 二分音符
    //
    // 每段旋律 = 4小节 = 16拍(Q)
    // 每段贝斯 = 2小节 = 8拍
    //
    // 建议：
    // - 不同曲目使用不同 BPM、调式、音色
    // - 混合使用三连音(T)、切分(DQ+E)、16分跑动(S)制造节奏变化
    // - drumStyle 对应不同鼓组模式
    //
    // ═══ 8-bit 音乐核心技术 ═══
    //
    // 技术1：和弦模拟（Arpeggio Chord）
    // 由于通道限制，8-bit音乐无法同时播放多个音符形成和弦。
    // 解决方案：将和弦的三个音（如 C-E-G）在极短时间内（通常是 1/64 拍，约 10-20ms）
    // 快速循环播放，人耳会将其感知为一个"闪烁"的和弦效果。
    //
    // 示例实现：
    //   const chordNotes = [261.63, 329.63, 392.00]; // C4-E4-G4
    //   const arpInterval = 15; // ms，1/64拍在160BPM下约15ms
    //   for (let i = 0; i < 16; i++) {
    //       setTimeout(() => {
    //           const freq = chordNotes[i % chordNotes.length];
    //           this.createTone(freq, 0.01, 'square', 0.3);
    //       }, i * arpInterval);
    //   }
    //
    // 技术2：占空比调制 (Duty Cycle Modulation)
    // 方波的音色取决于占空比：12.5%（尖锐）、25%（中等）、50%（厚实）。
    // 在播放过程中动态切换占空比，可以让音色从"尖锐"变得"厚实"，
    // 产生类似合成器 Filter 的动态效果。
    //
    // 注意：Web Audio API 的 oscillator.type = 'square' 默认是 50% 占空比。
    // 要实现占空比调制，需要使用 PeriodicWave 自定义波形：
    //   const real = new Float32Array([0, 0, 1, 0, 1, 0, 1, ...]); // 12.5%占空比
    //   const imag = new Float32Array(real.length).fill(0);
    //   const wave = this.audioContext.createPeriodicWave(real, imag);
    //   oscillator.setPeriodicWave(wave);
    //
    // 或者通过叠加多个方波并调整相位来模拟不同占空比。
    // ============================================
    getBGMData(style) {
        // [自定义] 在这里定义你的BGM数据
        // 返回格式：
        // {
        //     BPM: 160,
        //     Q: 375, E: 187, S: 93, T: 125, DQ: 562, H: 750,  // 时值（毫秒）
        //     drumStyle: 1,  // 1=jazz, 2=half-time, 3=prog
        //     melodyA: [[频率, 时值], ...],  // 旋律A段
        //     melodyB: [[频率, 时值], ...],  // 旋律B段
        //     bassA: [[频率, 时值], ...],    // 贝斯A段
        //     bassB: [[频率, 时值], ...],    // 贝斯B段
        //     chordsA: [[[频率1, 频率2, ...], 时值], ...],  // 和弦A段（使用arpeggio技术）
        //     chordsB: [[[频率1, 频率2, ...], 时值], ...],  // 和弦B段
        //     melodyWave: 'square' | 'triangle' | 'sawtooth' | 'sine',
        //     melodyVol: 0.3,
        // }
        
        // 音符频率表（参考）
        const n = {
            C2: 65.41, Cs2: 69.30, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
            C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
            C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
            C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
            C6: 1046.50, Cs6: 1108.73, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, Fs6: 1479.98, G6: 1567.98
        };

        // 弓箭手主题音乐 - 中世纪冒险风格
        const BPM = style === 0 ? 150 : (style === 1 ? 165 : 140);
        const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
        const S = Math.round(Q / 4), T = Math.round(Q / 3);
        const DQ = Math.round(Q * 1.5), H = Q * 2;
        
        if (style === 0) {
            // 第1关 - 森林之战（轻快、探险）
            return {
                BPM, Q, E, S, T, DQ, H,
                drumStyle: 1,
                melodyA: [
                    [n.E5, E], [n.D5, E], [n.C5, E], [n.D5, E],  
                    [n.E5, E], [n.G5, E], [n.E5, Q],  
                    [n.D5, E], [n.C5, E], [n.A4, E], [n.C5, E],  
                    [n.D5, DQ], [n.C5, E],  
                    
                    [n.E5, E], [n.D5, E], [n.C5, E], [n.D5, E],  
                    [n.E5, E], [n.G5, E], [n.A5, Q],  
                    [n.G5, E], [n.E5, E], [n.D5, E], [n.C5, E],  
                    [n.C5, H],
                ],
                melodyB: [
                    [n.C5, T], [n.D5, T], [n.E5, T], [n.G5, E], [n.A5, E],  
                    [n.G5, E], [n.E5, E], [n.D5, Q],  
                    [n.E5, E], [n.D5, E], [n.C5, E], [n.A4, E],  
                    [n.C5, DQ], [n.D5, E],  
                    
                    [n.E5, S], [n.D5, S], [n.E5, S], [n.G5, S], [n.A5, E], [n.G5, E],  
                    [n.E5, E], [n.D5, E], [n.C5, Q],  
                    [n.A4, E], [n.C5, E], [n.D5, E], [n.E5, E],  
                    [n.C5, H],
                ],
                bassA: [
                    [n.C3, Q], [n.C3, Q], [n.G2, Q], [n.G2, Q],
                    [n.A2, Q], [n.A2, Q], [n.E2, Q], [n.E2, Q],
                ],
                bassB: [
                    [n.C3, Q], [n.E3, Q], [n.G2, Q], [n.D3, Q],
                    [n.A2, Q], [n.C3, Q], [n.C3, Q], [n.C3, Q],
                ],
                chordsA: [
                    [[n.C4, n.E4, n.G4], H], [[n.C4, n.E4, n.G4], H],
                    [[n.A3, n.C4, n.E4], H], [[n.A3, n.C4, n.E4], H],
                ],
                chordsB: [
                    [[n.C4, n.E4, n.G4], Q], [[n.E4, n.G4, n.C5], Q], [[n.G3, n.B3, n.D4], H],
                    [[n.A3, n.C4, n.E4], Q], [[n.C4, n.E4, n.A4], Q], [[n.C4, n.E4, n.G4], H],
                ],
                melodyWave: 'square',
                melodyVol: 0.3,
            };
        } else if (style === 1) {
            // 第2关 - 城堡围攻（紧张、战斗）
            return {
                BPM, Q, E, S, T, DQ, H,
                drumStyle: 2,
                melodyA: [
                    [n.A4, E], [n.A4, E], [n.C5, E], [n.D5, E],  
                    [n.E5, E], [n.D5, E], [n.C5, E], [n.A4, E],  
                    [n.G4, E], [n.A4, E], [n.C5, E], [n.E5, E],  
                    [n.D5, DQ], [n.C5, E],  
                    
                    [n.A4, E], [n.C5, E], [n.E5, E], [n.A5, E],  
                    [n.G5, E], [n.E5, E], [n.D5, E], [n.C5, E],  
                    [n.D5, E], [n.C5, E], [n.A4, E], [n.G4, E],  
                    [n.A4, H],
                ],
                melodyB: [
                    [n.E5, S], [n.D5, S], [n.C5, S], [n.D5, S], [n.E5, E], [n.G5, E],  
                    [n.A5, E], [n.G5, E], [n.E5, Q],  
                    [n.D5, S], [n.E5, S], [n.D5, S], [n.C5, S], [n.A4, E], [n.C5, E],  
                    [n.D5, DQ], [n.E5, E],  
                    
                    [n.A5, T], [n.G5, T], [n.E5, T], [n.D5, E], [n.C5, E],  
                    [n.A4, E], [n.C5, E], [n.E5, Q],  
                    [n.G5, E], [n.E5, E], [n.D5, E], [n.C5, E],  
                    [n.A4, H],
                ],
                bassA: [
                    [n.A2, Q], [n.A2, E], [n.A2, E], [n.E2, Q], [n.E2, Q],
                    [n.A2, Q], [n.C3, Q], [n.D3, Q], [n.E3, Q],
                ],
                bassB: [
                    [n.A2, E], [n.A2, E], [n.C3, Q], [n.E2, E], [n.G2, E], [n.A2, Q],
                    [n.D3, Q], [n.C3, Q], [n.A2, Q], [n.A2, Q],
                ],
                chordsA: [
                    [[n.A3, n.C4, n.E4], H], [[n.E3, n.G3, n.B3], H],
                    [[n.A3, n.C4, n.E4], H], [[n.D3, n.A3, n.D4], H],
                ],
                chordsB: [
                    [[n.A3, n.C4, n.E4], Q], [[n.C4, n.E4, n.A4], Q], [[n.E3, n.G3, n.B3], H],
                    [[n.D3, n.A3, n.D4], Q], [[n.A3, n.D4, n.E4], Q], [[n.A3, n.C4, n.E4], H],
                ],
                melodyWave: 'square',
                melodyVol: 0.32,
            };
        } else {
            // 第3关 - 暗影深渊（神秘、危险）
            return {
                BPM, Q, E, S, T, DQ, H,
                drumStyle: 3,
                melodyA: [
                    [n.D5, E], [n.F5, E], [n.A5, E], [n.G5, E],  
                    [n.F5, E], [n.D5, E], [n.C5, E], [n.D5, E],  
                    [n.F5, E], [n.A5, E], [n.C6, E], [n.A5, E],  
                    [n.G5, DQ], [n.F5, E],  
                    
                    [n.D5, E], [n.F5, E], [n.A5, E], [n.D6, E],  
                    [n.C6, E], [n.A5, E], [n.G5, E], [n.F5, E],  
                    [n.G5, E], [n.F5, E], [n.D5, E], [n.C5, E],  
                    [n.D5, H],
                ],
                melodyB: [
                    [n.A5, T], [n.G5, T], [n.F5, T], [n.D5, E], [n.F5, E],  
                    [n.A5, E], [n.C6, E], [n.A5, Q],  
                    [n.G5, S], [n.F5, S], [n.G5, S], [n.A5, S], [n.G5, E], [n.F5, E],  
                    [n.D5, DQ], [n.F5, E],  
                    
                    [n.A5, E], [n.G5, E], [n.F5, E], [n.D5, E],  
                    [n.C5, E], [n.D5, E], [n.F5, Q],  
                    [n.A5, E], [n.G5, E], [n.F5, E], [n.D5, E],  
                    [n.D5, H],
                ],
                bassA: [
                    [n.D2, Q], [n.D2, Q], [n.A2, Q], [n.A2, Q],
                    [n.F2, Q], [n.F2, Q], [n.C3, Q], [n.C3, Q],
                ],
                bassB: [
                    [n.D2, Q], [n.F2, Q], [n.A2, Q], [n.G2, Q],
                    [n.F2, Q], [n.D2, Q], [n.D2, Q], [n.D2, Q],
                ],
                chordsA: [
                    [[n.D3, n.F3, n.A3], H], [[n.D3, n.F3, n.A3], H],
                    [[n.F3, n.A3, n.C4], H], [[n.F3, n.A3, n.C4], H],
                ],
                chordsB: [
                    [[n.D3, n.F3, n.A3], Q], [[n.F3, n.A3, n.D4], Q], [[n.A2, n.E3, n.G3], H],
                    [[n.F3, n.A3, n.C4], Q], [[n.A3, n.C4, n.F4], Q], [[n.D3, n.F3, n.A3], H],
                ],
                melodyWave: 'triangle',
                melodyVol: 0.28,
            };
        }
    }

    // ============================================
    // BGM 播放引擎（通用）
    // 旋律/贝斯/和弦/鼓 四轨同时播放
    // A/B 段交替循环
    // ============================================
    startBGM(stageNum = 1) {
        if (this.bgmPlaying) return;
        this.bgmPlaying = true;
        this.currentBGM = stageNum;

        const style = (stageNum - 1) % 3; // [自定义] 曲目按关卡循环
        const data = this.getBGMData(style);
        const { S } = data;

        let melodyIdx = 0, bassIdx = 0, chordIdx = 0, drumBeat = 0;
        let curMelody = data.melodyA, curBass = data.bassA, curChords = data.chordsA;

        // 旋律轨
        const playMelody = () => {
            if (!this.bgmPlaying) return;
            const [freq, durMs] = curMelody[melodyIdx];
            this.createTone(freq, durMs / 1000 * 0.85, data.melodyWave, data.melodyVol, 0, 0.04);
            this.createTone(freq * 2, durMs / 1000 * 0.3, 'sine', 0.05, 3);
            melodyIdx++;
            if (melodyIdx >= curMelody.length) {
                melodyIdx = 0;
                this.sectionLoops++;
                if (this.sectionLoops % 2 === 0) {
                    curMelody = data.melodyA; curBass = data.bassA; curChords = data.chordsA;
                } else {
                    curMelody = data.melodyB; curBass = data.bassB; curChords = data.chordsB;
                }
            }
            setTimeout(playMelody, durMs);
        };

        // 贝斯轨
        const playBass = () => {
            if (!this.bgmPlaying) return;
            const [freq, durMs] = curBass[bassIdx];
            this.createTone(freq, durMs / 1000 * 0.75, 'sawtooth', 0.38);
            this.createTone(freq / 2, durMs / 1000 * 0.4, 'sine', 0.18);
            bassIdx = (bassIdx + 1) % curBass.length;
            setTimeout(playBass, durMs);
        };

        // 和弦轨 - 使用 8-bit Arpeggio 技术模拟和弦
        const playChords = () => {
            if (!this.bgmPlaying) return;
            const [notes, durMs] = curChords[chordIdx];
            // [自定义] 8-bit Arpeggio 和弦模拟
            // 将和弦的三个音在极短时间内（约15-20ms）快速循环，产生"闪烁"效果
            const arpInterval = Math.max(15, Math.floor(durMs / notes.length / 2)); // 每个音约15-20ms
            const arpCount = Math.floor(durMs / arpInterval);
            for (let i = 0; i < arpCount; i++) {
                setTimeout(() => {
                    if (!this.bgmPlaying) return;
                    const freq = notes[i % notes.length];
                    // 使用方波，音量稍低以模拟通道限制
                    this.createTone(freq, arpInterval / 1000 * 0.9, 'square', 0.12);
                    // 可选：添加八度音增强厚度
                    this.createTone(freq * 2, arpInterval / 1000 * 0.4, 'square', 0.05);
                }, i * arpInterval);
            }
            chordIdx = (chordIdx + 1) % curChords.length;
            setTimeout(playChords, durMs);
        };

        // [自定义] 鼓组轨 - 3种风格切换
        const playDrums = () => {
            if (!this.bgmPlaying) return;
            const pos = drumBeat % 16;
            if (data.drumStyle === 1) {
                // Jazz swing
                if (pos === 0 || pos === 6 || pos === 10) this.playKick();
                if (pos === 4 || pos === 12) this.playSnare();
                if (pos % 2 === 0) this.playHiHat(true);
                if (pos === 5 || pos === 13) this.playHiHat(false);
            } else if (data.drumStyle === 2) {
                // Half-time 切分
                if (pos === 0 || pos === 3 || pos === 8 || pos === 11) this.playKick();
                if (pos === 8) this.playSnare();
                if (pos % 2 === 0) this.playHiHat(true);
                if (pos === 6 || pos === 14) this.playHiHat(false);
            } else {
                // Prog 密集
                if (pos === 0 || pos === 2 || pos === 5 || pos === 8 || pos === 11 || pos === 14) this.playKick();
                if (pos === 4 || pos === 12) this.playSnare();
                if (pos === 9) this.playSnare();
                this.playHiHat(pos % 2 === 0);
            }
            drumBeat++;
            setTimeout(playDrums, S);
        };

        playDrums();
        setTimeout(playMelody, S);
        setTimeout(playBass, S * 2);
        setTimeout(playChords, S * 3);
    }

    // ============================================
    // Boss 专属战斗 BGM - 史诗战斗音乐
    // 快速节奏，强烈紧张感，适合Boss战
    // ============================================
    startBossBGM() {
        if (this.bgmPlaying) return;
        this.bgmPlaying = true;
        this.currentBGM = -1;
        
        // Boss战BGM - 快速紧张的战斗音乐
        const BPM = 190;
        const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
        const S = Math.round(Q / 4), T = Math.round(Q / 3);
        const DQ = Math.round(Q * 1.5), H = Q * 2;
        
        const n = {
            C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
            C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
            C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
            C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
            C6: 1046.50, D6: 1174.66, E6: 1318.51, F6: 1396.91, G6: 1567.98,
        };
        
        const data = {
            melodyA: [
                [n.E5, S], [n.E5, S], [n.F5, S], [n.G5, S], [n.A5, E], [n.G5, E],
                [n.F5, E], [n.E5, E], [n.D5, Q],
                [n.E5, S], [n.D5, S], [n.C5, S], [n.D5, S], [n.E5, E], [n.G5, E],
                [n.A5, DQ], [n.G5, E],
                
                [n.E5, S], [n.F5, S], [n.G5, S], [n.A5, S], [n.B5, E], [n.A5, E],
                [n.G5, E], [n.F5, E], [n.E5, Q],
                [n.G5, T], [n.F5, T], [n.E5, T], [n.D5, E], [n.C5, E],
                [n.E5, H],
            ],
            melodyB: [
                [n.A5, S], [n.G5, S], [n.F5, S], [n.E5, S], [n.D5, E], [n.E5, E],
                [n.G5, E], [n.A5, E], [n.G5, Q],
                [n.F5, S], [n.G5, S], [n.F5, S], [n.E5, S], [n.D5, E], [n.C5, E],
                [n.E5, DQ], [n.F5, E],
                
                [n.A5, E], [n.G5, E], [n.F5, E], [n.E5, E],
                [n.D5, E], [n.E5, E], [n.G5, Q],
                [n.A5, T], [n.B5, T], [n.A5, T], [n.G5, E], [n.E5, E],
                [n.E5, H],
            ],
            bassA: [
                [n.E2, E], [n.E2, E], [n.E2, Q], [n.A2, E], [n.E2, E], [n.E2, Q],
                [n.C3, E], [n.C3, E], [n.C3, Q], [n.E2, E], [n.E2, E], [n.E2, Q],
            ],
            bassB: [
                [n.A2, S], [n.A2, S], [n.A2, E], [n.E2, E], [n.A2, E], [n.C3, Q],
                [n.D3, E], [n.C3, E], [n.A2, Q], [n.E2, E], [n.E2, E], [n.E2, Q],
            ],
            chordsA: [
                [[n.E3, n.G3, n.B3], Q], [[n.E3, n.G3, n.B3], Q], [[n.A3, n.C4, n.E4], H],
                [[n.C3, n.E3, n.G3], Q], [[n.E3, n.G3, n.C4], Q], [[n.E3, n.G3, n.B3], H],
            ],
            chordsB: [
                [[n.A3, n.C4, n.E4], Q], [[n.C4, n.E4, n.A4], Q], [[n.E3, n.G3, n.B3], Q], [[n.G3, n.B3, n.E4], Q],
                [[n.D3, n.A3, n.D4], Q], [[n.A3, n.D4, n.F4], Q], [[n.E3, n.G3, n.B3], H],
            ],
        };
        
        let melodyIdx = 0, bassIdx = 0, chordIdx = 0, drumBeat = 0;
        let curMelody = data.melodyA, curBass = data.bassA, curChords = data.chordsA;
        let loopCount = 0;
        
        // 旋律轨
        const playMelody = () => {
            if (!this.bgmPlaying) return;
            const [freq, durMs] = curMelody[melodyIdx];
            this.createTone(freq, durMs / 1000 * 0.85, 'square', 0.35, 0, 0.04);
            this.createTone(freq * 2, durMs / 1000 * 0.3, 'sine', 0.06, 3);
            melodyIdx++;
            if (melodyIdx >= curMelody.length) {
                melodyIdx = 0;
                loopCount++;
                if (loopCount % 2 === 0) {
                    curMelody = data.melodyA; curBass = data.bassA; curChords = data.chordsA;
                } else {
                    curMelody = data.melodyB; curBass = data.bassB; curChords = data.chordsB;
                }
            }
            setTimeout(playMelody, durMs);
        };
        
        // 贝斯轨
        const playBass = () => {
            if (!this.bgmPlaying) return;
            const [freq, durMs] = curBass[bassIdx];
            this.createTone(freq, durMs / 1000 * 0.75, 'sawtooth', 0.42);
            this.createTone(freq / 2, durMs / 1000 * 0.4, 'sine', 0.2);
            bassIdx = (bassIdx + 1) % curBass.length;
            setTimeout(playBass, durMs);
        };
        
        // 和弦轨 - 使用 Arpeggio 技术
        const playChords = () => {
            if (!this.bgmPlaying) return;
            const [notes, durMs] = curChords[chordIdx];
            const arpInterval = Math.max(12, Math.floor(durMs / notes.length / 2));
            const arpCount = Math.floor(durMs / arpInterval);
            for (let i = 0; i < arpCount; i++) {
                setTimeout(() => {
                    if (!this.bgmPlaying) return;
                    const freq = notes[i % notes.length];
                    this.createTone(freq, arpInterval / 1000 * 0.9, 'square', 0.15);
                    this.createTone(freq * 2, arpInterval / 1000 * 0.4, 'square', 0.06);
                }, i * arpInterval);
            }
            chordIdx = (chordIdx + 1) % curChords.length;
            setTimeout(playChords, durMs);
        };
        
        // 鼓组轨 - 密集战斗节奏
        const playDrums = () => {
            if (!this.bgmPlaying) return;
            const pos = drumBeat % 16;
            // 密集战斗鼓点
            if (pos === 0 || pos === 2 || pos === 4 || pos === 6 || pos === 8 || pos === 10 || pos === 12 || pos === 14) this.playKick();
            if (pos === 4 || pos === 12) this.playSnare();
            if (pos === 7 || pos === 15) this.playSnare();
            this.playHiHat(pos % 2 === 0);
            drumBeat++;
            setTimeout(playDrums, S);
        };
        
        playDrums();
        setTimeout(playMelody, S);
        setTimeout(playBass, S * 2);
        setTimeout(playChords, S * 3);
    }

    stopBGM() {
        this.bgmPlaying = false;
        this.sectionLoops = 0;
    }

    resume() {
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

const audioSystem = new Audio8bit();
