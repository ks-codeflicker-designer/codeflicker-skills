// ============================================
// 8bit 音乐系统（太空爵士融合 · 多曲目版 · 丰富节奏）
// ============================================

class Audio8bit {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterVolume = 0.25;
        this.bgmPlaying = false;
        this.sectionLoops = 0;
        this.currentBGM = 0;
    }

    createTone(frequency, duration, type = 'square', volume = 1.0, detune = 0, delay = 0) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        oscillator.detune.value = detune;
        const now = this.audioContext.currentTime;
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

    playDistortedGuitar(frequency, duration, volume = 0.3) {
        this.createTone(frequency, duration, 'sawtooth', volume);
        this.createTone(frequency, duration, 'square', volume * 0.35, 7);
        this.createTone(frequency * 1.005, duration * 0.85, 'sawtooth', volume * 0.25, -5);
    }

    playPowerChord(root, duration, volume = 0.2) {
        this.playDistortedGuitar(root, duration, volume);
        this.playDistortedGuitar(root * 1.5, duration, volume * 0.7);
        this.playDistortedGuitar(root * 2, duration * 0.7, volume * 0.4);
    }

    // ============================================
    // 音效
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
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
        gain.gain.setValueAtTime(this.masterVolume * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain); gain.connect(this.audioContext.destination);
        osc.start(now); osc.stop(now + 0.25);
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
    // Boss登场 - 8-bit 琶音和弦闪烁
    // ============================================

    playBossAppear() {
        const arpNotes = [
            261.63, 329.63, 392.00,
            523.25, 659.25, 783.99,
            1046.50, 1318.51, 1567.98
        ];
        for (let i = 0; i < 24; i++) {
            setTimeout(() => {
                const freq = arpNotes[i % arpNotes.length];
                const vol = 0.25 + (i / 24) * 0.15;
                this.createTone(freq, 0.07, 'square', vol);
                this.createTone(freq, 0.05, 'triangle', vol * 0.4);
            }, i * 22);
        }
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
    // 鼓组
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
        const noise = this.audioContext.createBufferSource();
        const gain = this.audioContext.createGain();
        const bufSz = this.audioContext.sampleRate * 0.1;
        const buf = this.audioContext.createBuffer(1, bufSz, this.audioContext.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufSz; i++) d[i] = Math.random() * 2 - 1;
        noise.buffer = buf;
        gain.gain.setValueAtTime(this.masterVolume * 0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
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
    // 多曲目 BGM - 三连音 / 切分 / Bebop 16分跑动
    // ============================================
    //
    // 节奏记号:
    //   Q  = 四分音符, E  = 八分音符, S  = 十六分音符
    //   T  = 三连八分 (Q/3), DQ = 附点四分 (Q*1.5)
    //   H  = 二分音符
    //
    // 每段旋律 = 4小节 = 16拍(Q), 每段贝斯 = 2小节 = 8拍

    getBGMData(style) {
        const n = {
            E2: 82.41, Fs2: 92.50, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
            C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
            C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
            C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77
        };

        if (style === 0) {
            // ═══ BGM 1: 太空爵士融合 (E Dorian, 160BPM) ═══
            // 特色: 三连音 swing + 切分 + bebop 16分跑动
            const BPM = 160;
            const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
            const S = Math.round(Q / 4), T = Math.round(Q / 3);
            const DQ = Math.round(Q * 1.5), H = Q * 2;
            return { BPM, Q, E, S, T, DQ, H, drumStyle: 1,
                // ---- 旋律A: 三连音开场 → bebop跑动 → 切分收尾 ----
                melodyA: [
                    // bar1: 三连音(E-D-C#) + 切分(D.→Bb) + A
                    [n.E5, T], [n.D5, T], [n.Cs5, T],
                    [n.D5, DQ], [n.Bb4, E],
                    [n.A4, Q],
                    // bar2: bebop 16分跑动 + 半音经过
                    [n.Fs4, S], [n.A4, S], [n.B4, S], [n.Cs5, S],
                    [n.D5, S], [n.Cs5, S], [n.D5, S], [n.E5, S],
                    [n.Fs5, E], [n.E5, E],
                    [n.D5, Q],
                    // bar3: 切分大跳 + 三连音回旋
                    [n.Cs5, E], [n.D5, Q], [n.E5, E],
                    [n.Fs5, T], [n.E5, T], [n.D5, T],
                    [n.Cs5, Q],
                    // bar4: 16分半音上行冲刺 → 长音解决
                    [n.A4, S], [n.Bb4, S], [n.B4, S], [n.Cs5, S],
                    [n.D5, S], [n.Eb5, S], [n.E5, S], [n.Fs5, S],
                    [n.E5, H],
                ],
                // ---- 旋律B: 快速bebop开场 → 切分 → 三连音尾声 ----
                melodyB: [
                    // bar1: 16分音符bebop下行
                    [n.Bb5, S], [n.A5, S], [n.Ab5, S], [n.G5, S],
                    [n.Fs5, S], [n.E5, S], [n.Eb5, S], [n.D5, S],
                    [n.Cs5, E], [n.A4, E],
                    [n.B4, Q],
                    // bar2: 附点切分 + 三连音fill
                    [n.D5, DQ], [n.Fs5, E],
                    [n.A5, T], [n.G5, T], [n.Fs5, T],
                    [n.E5, Q],
                    // bar3: 八分切分律动
                    [n.Eb5, E], [n.E5, Q], [n.G5, E],
                    [n.Bb5, E], [n.A5, E],
                    [n.Fs5, Q],
                    // bar4: 双三连音 → 解决
                    [n.E5, T], [n.Cs5, T], [n.D5, T],
                    [n.Fs5, T], [n.E5, T], [n.D5, T],
                    [n.E5, H],
                ],
                // ---- 贝斯A: walking + 16分fill + 三连音 ----
                bassA: [
                    [n.E2, E], [n.G2, E],
                    [n.A2, S], [n.Bb2, S], [n.B2, S], [n.A2, S],
                    [n.G2, T], [n.Fs2, T], [n.G2, T],
                    [n.A2, E], [n.B2, E],
                    [n.Cs3, DQ], [n.B2, E],
                    [n.A2, E], [n.G2, E], [n.Fs2, E], [n.E2, E],
                ],
                // ---- 贝斯B: 16分半音上行 + 三连音 + 切分 ----
                bassB: [
                    [n.E2, S], [n.Fs2, S], [n.G2, S], [n.Ab2, S],
                    [n.A2, E], [n.Bb2, E],
                    [n.B2, T], [n.Cs3, T], [n.D3, T],
                    [n.Cs3, Q],
                    [n.B2, E], [n.A2, Q], [n.Ab2, E],
                    [n.G2, E], [n.Fs2, E], [n.E2, E], [n.Fs2, E],
                ],
                chordsA: [
                    [[n.E3, n.Fs3, n.B3, n.D4], H],
                    [[n.A3, n.D4, n.G4, n.B4], Q],
                    [[n.Cs3, n.E3, n.G3, n.B3], Q],
                ],
                chordsB: [
                    [[n.A3, n.Cs4, n.E4, n.G4], Q],
                    [[n.D3, n.Fs3, n.C4, n.B4], Q],
                    [[n.G3, n.B3, n.D4, n.Fs4], Q],
                    [[n.E3, n.B3, n.D4, n.Fs4], Q],
                ],
                melodyWave: 'triangle', melodyVol: 0.30,
            };
        } else if (style === 1) {
            // ═══ BGM 2: 暗黑合成波 (C minor, 172BPM) ═══
            // 特色: bebop 16分平铺 + 半拍切分鼓 + 三连音低音
            const BPM = 172;
            const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
            const S = Math.round(Q / 4), T = Math.round(Q / 3);
            const DQ = Math.round(Q * 1.5), H = Q * 2;
            return { BPM, Q, E, S, T, DQ, H, drumStyle: 2,
                // ---- 旋律A: 切分开头 → bebop 16分 → 三连音 ----
                melodyA: [
                    // bar1: 切分律动
                    [n.G5, E], [n.Eb5, Q], [n.D5, E],
                    [n.C5, Q], [n.Eb5, Q],
                    // bar2: bebop 16分跑动
                    [n.D5, S], [n.Eb5, S], [n.F5, S], [n.G5, S],
                    [n.Ab5, S], [n.G5, S], [n.F5, S], [n.Eb5, S],
                    [n.D5, Q], [n.C5, Q],
                    // bar3: 三连音对 + 附点切分
                    [n.Eb5, T], [n.F5, T], [n.G5, T],
                    [n.Ab5, T], [n.G5, T], [n.F5, T],
                    [n.Eb5, DQ], [n.D5, E],
                    // bar4: 16分冲刺 → 长音
                    [n.C5, E], [n.D5, E],
                    [n.Eb5, S], [n.D5, S], [n.C5, S], [n.Bb4, S],
                    [n.G5, H],
                ],
                // ---- 旋律B: 16分bebop开场 → 大跳切分 → 三连音结尾 ----
                melodyB: [
                    // bar1: bebop arpeggio
                    [n.C5, S], [n.Eb5, S], [n.G5, S], [n.Bb5, S],
                    [n.Ab5, T], [n.G5, T], [n.F5, T],
                    [n.Eb5, Q],
                    // bar2: 切分 + 大跳
                    [n.D5, DQ], [n.Ab5, E],
                    [n.G5, E], [n.F5, E],
                    [n.Eb5, Q],
                    // bar3: 16分半音下行
                    [n.D5, S], [n.Eb5, S], [n.F5, S], [n.Ab5, S],
                    [n.Bb5, S], [n.Ab5, S], [n.G5, S], [n.F5, S],
                    [n.Eb5, Q], [n.C5, Q],
                    // bar4: 三连音waves
                    [n.Eb5, T], [n.D5, T], [n.C5, T],
                    [n.D5, T], [n.Eb5, T], [n.F5, T],
                    [n.Eb5, H],
                ],
                // ---- 贝斯A: 附点切分 + 三连音琶音 + 16分 ----
                bassA: [
                    [n.C3, DQ], [n.Bb2, E],
                    [n.Ab2, E], [n.G2, E], [n.Ab2, E], [n.Bb2, E],
                    [n.C3, T], [n.Eb3, T], [n.G2, T],
                    [n.Ab2, S], [n.Bb2, S], [n.C3, S], [n.Bb2, S],
                    [n.G2, Q], [n.C3, Q],
                ],
                // ---- 贝斯B: 16分经过 + 三连音 + 切分 ----
                bassB: [
                    [n.C3, E], [n.D3, E],
                    [n.Eb3, S], [n.F3, S], [n.Eb3, S], [n.D3, S],
                    [n.C3, T], [n.Bb2, T], [n.Ab2, T],
                    [n.G2, DQ], [n.Ab2, E],
                    [n.Bb2, E], [n.C3, E], [n.D3, E], [n.Eb3, E],
                    [n.C3, Q],
                ],
                chordsA: [
                    [[n.C3, n.Eb3, n.G3, n.Bb3], H],
                    [[n.Ab3, n.C4, n.Eb4, n.G4], Q],
                    [[n.Bb3, n.D4, n.F4, n.Ab4], Q],
                ],
                chordsB: [
                    [[n.Eb3, n.G3, n.Bb3, n.D4], Q],
                    [[n.F3, n.Ab3, n.C4, n.Eb4], Q],
                    [[n.G3, n.Bb3, n.D4, n.F4], Q],
                    [[n.C3, n.Eb3, n.G3, n.Bb3], Q],
                ],
                melodyWave: 'square', melodyVol: 0.26,
            };
        } else {
            // ═══ BGM 3: 极速融合 (G Dorian, 184BPM) ═══
            // 特色: 三连+16分混搭, prog鼓, 密集节奏转换
            const BPM = 184;
            const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
            const S = Math.round(Q / 4), T = Math.round(Q / 3);
            const DQ = Math.round(Q * 1.5), H = Q * 2;
            return { BPM, Q, E, S, T, DQ, H, drumStyle: 3,
                // ---- 旋律A: 16分+三连音交替 + 切分 ----
                melodyA: [
                    // bar1: 16分开场 → 三连音
                    [n.G5, S], [n.Fs5, S], [n.E5, S], [n.D5, S],
                    [n.Bb4, T], [n.A4, T], [n.G4, T],
                    [n.A4, E], [n.Bb4, Q], [n.D5, E],
                    // bar2: bebop 16分双组 + 三连音turn
                    [n.E5, S], [n.Fs5, S], [n.G5, S], [n.A5, S],
                    [n.Bb5, S], [n.A5, S], [n.G5, S], [n.Fs5, S],
                    [n.E5, T], [n.D5, T], [n.E5, T],
                    [n.Fs5, Q],
                    // bar3: 大切分律动
                    [n.G5, E], [n.Bb5, Q], [n.A5, E],
                    [n.Fs5, E], [n.D5, E],
                    [n.E5, Q],
                    // bar4: 16分上行 + 三连音收尾
                    [n.D5, S], [n.E5, S], [n.Fs5, S], [n.G5, S],
                    [n.A5, T], [n.Bb5, T], [n.A5, T],
                    [n.G5, H],
                ],
                // ---- 旋律B: 三连音开场 → bebop → 切分结尾 ----
                melodyB: [
                    // bar1: 三连音大跳
                    [n.B5, T], [n.G5, T], [n.D5, T],
                    [n.A5, T], [n.Fs5, T], [n.D5, T],
                    [n.E5, Q], [n.D5, Q],
                    // bar2: 16分跑动 + 切分
                    [n.E5, S], [n.Fs5, S], [n.G5, S], [n.A5, S],
                    [n.Bb5, DQ], [n.A5, E],
                    [n.G5, Q],
                    // bar3: 切分 + 16分fill
                    [n.Fs5, E], [n.E5, Q], [n.D5, E],
                    [n.Bb4, S], [n.A4, S], [n.G4, S], [n.A4, S],
                    [n.D5, Q],
                    // bar4: 三连音waves → 解决
                    [n.E5, T], [n.Fs5, T], [n.A5, T],
                    [n.Bb5, T], [n.A5, T], [n.Fs5, T],
                    [n.G5, H],
                ],
                // ---- 贝斯A: 16分开场 + 三连音 + 切分 ----
                bassA: [
                    [n.G2, S], [n.A2, S], [n.Bb2, S], [n.C3, S],
                    [n.D3, T], [n.C3, T], [n.Bb2, T],
                    [n.A2, E], [n.G2, Q], [n.Fs2, E],
                    [n.G2, E], [n.A2, E], [n.Bb2, E], [n.A2, E],
                    [n.G2, Q], [n.Fs2, Q],
                ],
                // ---- 贝斯B: 三连音琶音 + 16分 + 切分 ----
                bassB: [
                    [n.G2, T], [n.Bb2, T], [n.D3, T],
                    [n.Fs2, S], [n.G2, S], [n.A2, S], [n.Bb2, S],
                    [n.D3, E], [n.C3, E],
                    [n.Bb2, DQ], [n.A2, E],
                    [n.G2, E], [n.Fs2, E],
                    [n.E2, E], [n.Fs2, E],
                    [n.G2, Q],
                ],
                chordsA: [
                    [[n.G3, n.Bb3, n.D4, n.Fs4], H],
                    [[n.C4, n.Eb4, n.G4, n.Bb4], Q],
                    [[n.D3, n.Fs3, n.A3, n.C4], Q],
                ],
                chordsB: [
                    [[n.Eb3, n.G3, n.Bb3, n.D4], Q],
                    [[n.F3, n.A3, n.C4, n.E4], Q],
                    [[n.G3, n.Bb3, n.D4, n.Fs4], Q],
                    [[n.A3, n.Cs4, n.E4, n.G4], Q],
                ],
                melodyWave: 'triangle', melodyVol: 0.28,
            };
        }
    }

    // ============================================
    // BGM 播放引擎（通用）
    // ============================================

    startBGM(stageNum = 1) {
        if (this.bgmPlaying) return;
        this.bgmPlaying = true;
        this.currentBGM = stageNum;

        const style = (stageNum - 1) % 3;
        const data = this.getBGMData(style);
        const { S } = data;

        let melodyIdx = 0, bassIdx = 0, chordIdx = 0, drumBeat = 0;
        let curMelody = data.melodyA, curBass = data.bassA, curChords = data.chordsA;

        // ---- 主旋律 ----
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

        // ---- Bass ----
        const playBass = () => {
            if (!this.bgmPlaying) return;
            const [freq, durMs] = curBass[bassIdx];
            this.createTone(freq, durMs / 1000 * 0.75, 'sawtooth', 0.38);
            this.createTone(freq / 2, durMs / 1000 * 0.4, 'sine', 0.18);
            bassIdx = (bassIdx + 1) % curBass.length;
            setTimeout(playBass, durMs);
        };

        // ---- 和弦 ----
        const playChords = () => {
            if (!this.bgmPlaying) return;
            const [notes, durMs] = curChords[chordIdx];
            notes.forEach((freq, i) => {
                this.createTone(freq, durMs / 1000 * 0.7, 'sine', 0.09, i * 3, 0.05);
                this.createTone(freq, durMs / 1000 * 0.5, 'triangle', 0.04, -i * 2);
            });
            chordIdx = (chordIdx + 1) % curChords.length;
            setTimeout(playChords, durMs);
        };

        // ---- 鼓组（3种完全不同的节拍风格）----
        const playDrums = () => {
            if (!this.bgmPlaying) return;
            const pos = drumBeat % 16;

            if (data.drumStyle === 1) {
                // Jazz swing: 切分kick, 开放hi-hat制造swing感
                if (pos === 0 || pos === 6 || pos === 10) this.playKick();
                if (pos === 4 || pos === 12) this.playSnare();
                if (pos % 2 === 0) this.playHiHat(true);
                if (pos === 5 || pos === 13) this.playHiHat(false);
            } else if (data.drumStyle === 2) {
                // Half-time 切分: 重拍偏移, 空间感
                if (pos === 0 || pos === 3 || pos === 8 || pos === 11) this.playKick();
                if (pos === 8) this.playSnare();
                if (pos % 2 === 0) this.playHiHat(true);
                if (pos === 6 || pos === 14) this.playHiHat(false);
            } else {
                // Prog 密集: 不规则kick + snare fill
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
    // Boss 专属战斗 BGM (190BPM, 三连音+16分+切分混战)
    // ============================================

    startBossBGM() {
        if (this.bgmPlaying) return;
        this.bgmPlaying = true;
        this.currentBGM = -1;

        const BPM = 190;
        const Q = Math.round(60000 / BPM), E = Math.round(Q / 2);
        const S = Math.round(Q / 4), T = Math.round(Q / 3);
        const DQ = Math.round(Q * 1.5), H = Q * 2;

        const n = {
            E2: 82.41, Fs2: 92.50, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
            C3: 130.81, Cs3: 138.59, Cs4: 277.18, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
            C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
            C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00, Bb5: 932.33
        };

        // ---- Boss旋律A: 三连音tremolo + 16分冲刺 + 切分 ----
        const melodyA = [
            // bar1: 三连音tremolo → 16分半音下行
            [n.E5, T], [n.Eb5, T], [n.E5, T],
            [n.G5, E], [n.Fs5, E],
            [n.E5, S], [n.D5, S], [n.Bb4, S], [n.A4, S],
            [n.E4, Q],
            // bar2: 附点切分 + 三连音fill
            [n.Bb4, DQ], [n.A4, E],
            [n.G4, T], [n.A4, T], [n.Bb4, T],
            [n.E5, Q],
            // bar3: 双组bebop 16分
            [n.D5, S], [n.Eb5, S], [n.E5, S], [n.Fs5, S],
            [n.G5, S], [n.Fs5, S], [n.E5, S], [n.Eb5, S],
            [n.D5, E], [n.Bb4, Q], [n.E5, E],
            // bar4: 三全音三连音 → 切分解决
            [n.Bb4, T], [n.E5, T], [n.Bb4, T],
            [n.D5, E], [n.Cs4, E],
            [n.Bb5, H],
        ];

        // ---- Boss旋律B: 16分连射 + 三连音waves ----
        const melodyB = [
            // bar1: 16分run + 三连音
            [n.A5, S], [n.G5, S], [n.Fs5, S], [n.E5, S],
            [n.Eb5, T], [n.D5, T], [n.Bb4, T],
            [n.E5, DQ], [n.Bb4, E],
            // bar2: 16分上行 + 三连音turn
            [n.E5, S], [n.Fs5, S], [n.G5, S], [n.A5, S],
            [n.G5, E], [n.E5, E],
            [n.Bb5, T], [n.A5, T], [n.G5, T],
            [n.Fs5, Q],
            // bar3: 切分 + 16分fill
            [n.E5, E], [n.D5, Q], [n.E5, E],
            [n.Fs5, S], [n.G5, S], [n.A5, S], [n.Bb5, S],
            [n.E5, Q],
            // bar4: 三连音琶音 → 长音
            [n.Bb4, T], [n.E5, T], [n.G5, T],
            [n.A5, E], [n.G5, E],
            [n.E5, H],
        ];

        // ---- Boss低音: power riff + 三连音 + 切分 ----
        const bassA = [
            [n.E2, S], [n.E2, S], [n.G2, S], [n.E2, S],
            [n.Bb2, T], [n.A2, T], [n.G2, T],
            [n.E2, E], [n.Fs2, Q], [n.E2, E],
            [n.G2, S], [n.A2, S], [n.Bb2, S], [n.A2, S],
            [n.E2, Q],
            [n.Fs2, E], [n.G2, E],
            [n.E2, Q],
        ];

        const bassB = [
            [n.A2, T], [n.E2, T], [n.A2, T],
            [n.C3, S], [n.B2, S], [n.Bb2, S], [n.A2, S],
            [n.G2, DQ], [n.E2, E],
            [n.Bb2, E], [n.A2, E],
            [n.G2, T], [n.Fs2, T], [n.E2, T],
            [n.E2, E], [n.Fs2, E], [n.E2, Q],
        ];

        // Boss和弦
        const chordsA = [
            [[n.E3, n.B3, n.E4], Q],
            [[n.Bb3, n.E4, n.Bb4], Q],
            [[n.A3, n.E4, n.A4], Q],
            [[n.G3, n.D4, n.G4], Q],
        ];
        const chordsB = [
            [[n.E3, n.Bb3, n.E4], Q],
            [[n.D3, n.A3, n.D4], Q],
            [[n.C3, n.G3, n.C4], Q],
            [[n.E3, n.B3, n.E4], Q],
        ];

        let melIdx = 0, basIdx = 0, chdIdx = 0, drmBeat = 0;
        let curMel = melodyA, curBas = bassA, curChd = chordsA;

        const playMel = () => {
            if (!this.bgmPlaying) return;
            const [freq, dur] = curMel[melIdx];
            this.createTone(freq, dur / 1000 * 0.8, 'square', 0.28);
            this.createTone(freq * 2, dur / 1000 * 0.25, 'square', 0.08, 5);
            melIdx++;
            if (melIdx >= curMel.length) {
                melIdx = 0;
                this.sectionLoops++;
                curMel = this.sectionLoops % 2 === 0 ? melodyA : melodyB;
                curBas = this.sectionLoops % 2 === 0 ? bassA : bassB;
                curChd = this.sectionLoops % 2 === 0 ? chordsA : chordsB;
            }
            setTimeout(playMel, dur);
        };

        const playBas = () => {
            if (!this.bgmPlaying) return;
            const [freq, dur] = curBas[basIdx];
            this.createTone(freq, dur / 1000 * 0.7, 'sawtooth', 0.42);
            this.createTone(freq, dur / 1000 * 0.5, 'square', 0.15, 10);
            basIdx = (basIdx + 1) % curBas.length;
            setTimeout(playBas, dur);
        };

        const playChd = () => {
            if (!this.bgmPlaying) return;
            const [notes, dur] = curChd[chdIdx];
            notes.forEach((f) => {
                this.createTone(f, dur / 1000 * 0.65, 'sawtooth', 0.12, 3);
                this.createTone(f, dur / 1000 * 0.5, 'square', 0.08, -5);
            });
            chdIdx = (chdIdx + 1) % curChd.length;
            setTimeout(playChd, dur);
        };

        // Boss鼓: 2小节循环 (bar1=猛攻, bar2=切分fill)
        const playDrm = () => {
            if (!this.bgmPlaying) return;
            const pos = drmBeat % 32;
            if (pos < 16) {
                // Bar1: double kick 猛攻
                if (pos === 0 || pos === 1 || pos === 4 || pos === 8 || pos === 9 || pos === 12) this.playKick();
                if (pos === 4 || pos === 12) this.playSnare();
                this.playHiHat(pos % 2 === 0);
            } else {
                // Bar2: 切分kick + snare fill
                const p = pos - 16;
                if (p === 0 || p === 3 || p === 6 || p === 8 || p === 11 || p === 14) this.playKick();
                if (p === 4 || p === 10 || p === 12 || p === 15) this.playSnare();
                this.playHiHat(p % 2 === 0);
            }
            drmBeat++;
            setTimeout(playDrm, S);
        };

        playDrm();
        setTimeout(playMel, S);
        setTimeout(playBas, S * 2);
        setTimeout(playChd, S * 3);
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
