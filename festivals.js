// festivals.js - 10 Trò Chơi Riêng Biệt cho 10 Lễ Hội Công Viên Sài Gòn (5AM)
// Cho phép VỪA chơi trò lễ hội cùng NPC (1 lượt nhận thưởng/ngày, chơi vui thoải mái)
// VỪA mở quầy bán cà phê lễ hội độc lập!

(function () {
    'use strict';

    const FESTIVAL_CONFIG = {
        'Tết Nguyên Đán': {
            mode: 'loto', icon: '🧧', accent: '#c0392b',
            shortDesc: 'Dò nhanh tờ Lô Tô 3×3 theo tiếng hô để KINH! 1 hàng đầu xuân.',
            rewardHint: '🧧 Lì xì tới 250k + Danh tiếng + Cảm Hứng'
        },
        'Hội hoa xuân': {
            mode: 'flower_memory', icon: '🌸', accent: '#ad3b6b',
            shortDesc: 'Ghi nhớ và xếp lại đúng chuỗi hoa Mai – Đào – Giấy – Sen qua 3 vòng.',
            rewardHint: '💐 Bó Hoa Xuân (+50 tim) + Danh tiếng + Cảm Hứng'
        },
        'Hội bánh mì Sài Gòn': {
            mode: 'banhmi_catch', icon: '🥖', accent: '#a85722',
            shortDesc: 'Hứng bánh mì nóng & pate bơ thơm lừng, né ổ bánh khét trong 20 giây!',
            rewardHint: '🥖 Hồi đầy 100%⚡ + 150k + Cảm Hứng'
        },
        'Lễ 30/4': {
            mode: 'relay_race', icon: '🚩', accent: '#b72323',
            shortDesc: 'Nhấp nhịp chạy nước rút, trao gậy chuẩn cho NPC để về đích nhanh nhất!',
            rewardHint: '🚴 Buff Chân Cứng +15% tốc độ + 200k + 2 Danh tiếng'
        },
        'Hội sách đường phố': {
            mode: 'book_sort', icon: '📚', accent: '#355c7d',
            shortDesc: 'Phân loại nhanh sách vào 3 kệ (Sài Gòn / Pha Chế / Truyện) trong 20s!',
            rewardHint: '📖 Sách Ký Sự (+45 tim) + 2 Uy tín + Cảm Hứng'
        },
        'Ngày hội thả diều': {
            mode: 'kite_wind', icon: '🪁', accent: '#1e78a8',
            shortDesc: 'Giữ/thả dây để cánh diều lượn trong luồng gió xanh và gom sao gió!',
            rewardHint: '✨ Buff Cảm Hứng + 150k + Danh tiếng'
        },
        'Quốc khánh 2/9': {
            mode: 'drum_29', icon: '⭐', accent: '#a91e1e',
            shortDesc: 'Gõ trống hội 2 nhịp (TÙNG / CẮC) tung pháo hoa rực rỡ khắp quảng trường!',
            rewardHint: '⭐ +2 Danh tiếng TP + 180k + Cảm Hứng'
        },
        'Tết Trung Thu': {
            mode: 'lantern_lion', icon: '🏮', accent: '#7a2c54',
            shortDesc: 'Đánh trống múa lân đúng nhịp để chú Lân nhảy qua đèn lồng hái lộc!',
            rewardHint: '🏮 Bánh Trung Thu (+55 tim) + 200k + Cảm Hứng'
        },
        'Hội cà phê Sài Gòn': {
            mode: 'coffee_cup', icon: '☕', accent: '#5a321c',
            shortDesc: 'Chung kết Barista 5 nhịp pha phin đỉnh cao cùng NPC giám khảo!',
            rewardHint: '☕ +5 Cà phê & 5 Sữa + 300k + 2 Danh tiếng'
        },
        'Noel': {
            mode: 'gift_sort', icon: '🎄', accent: '#1c6345',
            shortDesc: 'Chuyền nhanh hộp quà đúng màu cho 3 NPC dưới cây thông Noel!',
            rewardHint: '🎁 Quà Giáng Sinh (+60 tim) + 150k + Cảm Hứng'
        }
    };

    let active = null; // { view: 'hub' | 'partner' | 'play' | 'result', festival, cfg, partner, game, result, practice }
    let holdAction = false;
    let pointerCanvasX = 500;
    let rewardedDay = 0;

    function fmtMoney(n) {
        return Math.round(n || 0).toLocaleString('vi-VN') + 'đ';
    }

    function openPanel() {
        const fest = typeof getTodayFestival === 'function' ? getTodayFestival() : null;
        if (!fest) return;
        const cfg = FESTIVAL_CONFIG[fest.name] || FESTIVAL_CONFIG['Tết Nguyên Đán'];
        active = {
            view: 'hub',
            festival: fest,
            cfg,
            partner: null,
            game: null,
            result: null,
            practice: rewardedDay === (typeof playerStats !== 'undefined' ? playerStats.day : 0)
        };
        holdAction = false;
        GameAudio?.playModalOpen?.();
    }

    function closePanel() {
        active = null;
        holdAction = false;
    }

    // =========================================================================
    // KHỞI TẠO 10 MINIGAME RIÊNG BIỆT
    // =========================================================================
    function createGameState(mode) {
        if (mode === 'loto') {
            const nums = [];
            while (nums.length < 9) {
                const v = 1 + Math.floor(Math.random() * 24);
                if (!nums.includes(v)) nums.push(v);
            }
            const pool = Array.from({ length: 24 }, (_, i) => i + 1);
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            return {
                mode, board: nums, marked: Array(9).fill(false),
                pool, called: [], currentCall: null, callTimer: 45,
                timeLeft: 24, bingo: false, score: 0, msg: 'Nghe số gọi rồi bấm đánh dấu trên tờ Lô Tô!'
            };
        }
        if (mode === 'flower_memory') {
            const flowers = [
                { icon: '🌼', name: 'Mai Vàng', col: '#f4d03f' },
                { icon: '🌸', name: 'Đào Hồng', col: '#f48fb1' },
                { icon: '🌺', name: 'Hoa Giấy', col: '#e74c3c' },
                { icon: '🪷', name: 'Sen Hồng', col: '#a569bd' }
            ];
            const makeSeq = (len) => Array.from({ length: len }, () => Math.floor(Math.random() * 4));
            return {
                mode, flowers, round: 1, maxRounds: 3,
                seq: makeSeq(3), showIdx: 0, showTimer: 42,
                phase: 'show', inputIdx: 0, flashIdx: -1, flashTimer: 0,
                wins: 0, mistakes: 0, msg: 'Quan sát thứ tự các bông hoa sáng lên...'
            };
        }
        if (mode === 'banhmi_catch') {
            return {
                mode, basketX: 500, timeLeft: 20, spawnTimer: 18,
                items: [], score: 0, caughtGood: 0, caughtBurn: 0,
                msg: 'Di chuyển giỏ (A/D hoặc chạm/di chuột) hứng bánh mì nóng, né lửa cháy!'
            };
        }
        if (mode === 'relay_race') {
            return {
                mode, dist: 0, speed: 0, leg: 1, elapsed: 0,
                batonPassed: false, batonPerfect: false, batonWindowMsg: '',
                tapPulse: 0, msg: 'Bấm nhanh [SPACE / E / CHẠM] để chạy tới vạch trao gậy 100m!'
            };
        }
        if (mode === 'book_sort' || mode === 'gift_sort') {
            const bins = mode === 'book_sort'
                ? [
                    { key: '1', label: '📙 Sài Gòn Xưa', col: '#d37b3b', icon: '📙' },
                    { key: '2', label: '☕ Pha Chế', col: '#4f8a46', icon: '📗' },
                    { key: '3', label: '📘 Tiểu Thuyết', col: '#3478b5', icon: '📘' }
                ]
                : [
                    { key: '1', label: '🎁 Quà Đỏ', col: '#c84b31', icon: '🎁' },
                    { key: '2', label: '🎄 Quà Xanh', col: '#2e8b57', icon: '🎀' },
                    { key: '3', label: '⭐ Quà Vàng', col: '#d4a017', icon: '✨' }
                ];
            const queue = Array.from({ length: 40 }, () => Math.floor(Math.random() * 3));
            return {
                mode, bins, queue, idx: 0, timeLeft: 20,
                correct: 0, wrong: 0, combo: 0, feedback: '', feedbackTimer: 0,
                msg: mode === 'book_sort'
                    ? 'Bấm [1 / 2 / 3] hoặc chạm kệ đúng màu để xếp sách thật nhanh!'
                    : 'Bấm [1 / 2 / 3] hoặc chạm đúng người nhận để chuyền hộp quà Noel!'
            };
        }
        if (mode === 'kite_wind') {
            return {
                mode, kiteY: 50, kiteVel: 0, windY: 50, windPhase: 0,
                timeLeft: 18, inWindFrames: 0, totalFrames: 0,
                stars: [], starTimer: 35, starsCaught: 0,
                msg: 'GIỮ [SPACE / E / CHẠM] để kéo diều bay lên trong dải gió xanh!'
            };
        }
        if (mode === 'drum_29' || mode === 'lantern_lion') {
            const notes = [];
            for (let i = 0; i < 18; i++) {
                notes.push({
                    time: 1.4 + i * 0.82,
                    lane: (i % 3 === 2) ? 1 : (Math.random() < 0.5 ? 0 : 1),
                    judged: false, hit: false
                });
            }
            return {
                mode, notes, elapsed: 0, duration: 17.5,
                hits: 0, misses: 0, combo: 0, lionHeight: 0,
                sparks: [], feedback: '', feedbackTimer: 0,
                msg: mode === 'drum_29'
                    ? 'Gõ đúng nhịp vào vòng tròn: [A/←] TÙNG (Đỏ) · [D/→] CẮC (Vàng)!'
                    : 'Gõ nhịp trống lân: [A/←] TÙNG (Đỏ) · [D/→] RINH (Vàng) cho Lân nhảy cao!'
            };
        }
        // coffee_cup: Chung kết Pha Phin 5 nhịp
        const steps = [
            { name: '1/5 · Cân & Xay Hạt Robusta', z0: 0.35, z1: 0.65, spd: 0.015 },
            { name: '2/5 · Nén Nắp Gài Vừa Lực', z0: 0.37, z1: 0.63, spd: 0.018 },
            { name: '3/5 · Ủ Nở Cà Phê 20 Giây', z0: 0.38, z1: 0.62, spd: 0.021 },
            { name: '4/5 · Châm Nước Sôi Chuẩn 92°C', z0: 0.40, z1: 0.60, spd: 0.024 },
            { name: '5/5 · Nhỏ Giọt & Đánh Bọt Vàng', z0: 0.41, z1: 0.59, spd: 0.027 }
        ];
        return {
            mode: 'coffee_cup', steps, stepIdx: 0, cursor: 0.08, dir: 1,
            results: [], feedback: '', feedbackTimer: 0,
            msg: 'Canh chuẩn 5 nhịp thi đấu Barista Sài Gòn bằng [SPACE / E / CHẠM]!'
        };
    }

    function startFestivalGame(partner) {
        if (!active) return;
        active.partner = partner;
        active.view = 'play';
        active.game = createGameState(active.cfg.mode);
        holdAction = false;
        GameAudio?.playOpeningCue?.();
    }

    // =========================================================================
    // KẾT THÚC & TRAO THƯỞNG ĐẶC TRƯNG TỪNG LỄ HỘI
    // =========================================================================
    function finishFestivalGame(tier, summaryLine) {
        // tier: 'gold' | 'silver' | 'bronze'
        if (!active) return;
        const fest = active.festival;
        const partner = active.partner;
        const alreadyRewarded = rewardedDay === playerStats.day;

        const friendGain = tier === 'gold' ? 65 : (tier === 'silver' ? 45 : 25);
        const rewards = [];

        if (!alreadyRewarded) {
            rewardedDay = playerStats.day;
            if (typeof festivalResult !== 'undefined') {
                festivalResult = friendGain;
                festivalPartner = partner;
            }
            if (partner) {
                partner.friendship += friendGain;
                if (typeof checkNPCFriendshipMilestone === 'function') checkNPCFriendshipMilestone(partner);
                rewards.push(`❤️ +${friendGain} thân thiết với ${partner.name}`);
            }

            const grantMoney = (amt, label) => {
                playerStats.money += amt;
                if (typeof dailyReport !== 'undefined') dailyReport.revenue += amt;
                rewards.push(`💰 ${label}: +${fmtMoney(amt)}`);
                if (typeof addScreenPopup === 'function') addScreenPopup(110, 56, `+${fmtMoney(amt)}`, '#2ecc71');
            };
            const grantGift = (name, pts) => {
                if (typeof purchasedGifts !== 'undefined') purchasedGifts.push({ name, points: pts });
                rewards.push(`🎁 Nhận quà NPC: ${name} (+${pts} tim)`);
            };
            const grantRep = (n) => {
                if (typeof addCityReputation === 'function') addCityReputation(n);
                rewards.push(`🏅 +${n} Danh tiếng TP`);
            };

            const m = active.cfg.mode;
            if (tier === 'gold' || tier === 'silver') {
                const isGold = tier === 'gold';
                if (m === 'loto') {
                    grantMoney(isGold ? 250000 : 120000, 'Bao Lì Xì Tết');
                    grantRep(isGold ? 2 : 1);
                } else if (m === 'flower_memory') {
                    grantGift('💐 Bó Hoa Xuân', isGold ? 50 : 35);
                    grantRep(1);
                } else if (m === 'banhmi_catch') {
                    playerStats.energy = playerStats.maxEnergy;
                    rewards.push('🥖 Hồi đầy 100% Thể lực ⚡');
                    grantMoney(isGold ? 150000 : 80000, 'Thưởng Hội Bánh Mì');
                    grantRep(1);
                } else if (m === 'relay_race') {
                    grantMoney(isGold ? 200000 : 100000, 'Giải Tiếp Sức 30/4');
                    grantRep(isGold ? 2 : 1);
                    window.GameMinigames?.grantBikeBuff?.();
                    rewards.push('🚴 Buff Chân Cứng (+15% tốc độ cả ngày)');
                } else if (m === 'book_sort') {
                    grantGift('📖 Tập Ký Sự Sài Gòn', isGold ? 45 : 30);
                    if (typeof customerReputation === 'number') customerReputation = Math.min(100, customerReputation + 2);
                    rewards.push('⭐ +2 Uy tín quán');
                    grantRep(1);
                } else if (m === 'kite_wind') {
                    grantMoney(isGold ? 150000 : 80000, 'Giải Thả Diều');
                    grantRep(1);
                } else if (m === 'drum_29') {
                    grantRep(isGold ? 2 : 1);
                    grantMoney(isGold ? 180000 : 90000, 'Thưởng Trống Hội 2/9');
                } else if (m === 'lantern_lion') {
                    grantGift('🏮 Hộp Bánh Trung Thu', isGold ? 55 : 40);
                    grantMoney(isGold ? 200000 : 100000, 'Lộc Múa Lân');
                    grantRep(1);
                } else if (m === 'coffee_cup') {
                    if (typeof addInventory === 'function') {
                        addInventory('coffee', isGold ? 5 : 3);
                        addInventory('milk', isGold ? 5 : 3);
                    }
                    rewards.push(isGold ? '☕ +5 Cà phê & +5 Sữa đặc' : '☕ +3 Cà phê & +3 Sữa đặc');
                    grantMoney(isGold ? 300000 : 150000, 'Giải Quán Quân Barista');
                    if (typeof customerReputation === 'number') customerReputation = Math.min(100, customerReputation + 3);
                    grantRep(isGold ? 2 : 1);
                } else if (m === 'gift_sort') {
                    grantGift('🎁 Hộp Quà Giáng Sinh', isGold ? 60 : 40);
                    grantMoney(isGold ? 150000 : 80000, 'Thưởng Đêm Noel');
                    grantRep(1);
                }

                if (isGold) {
                    window.GameMinigames?.grantInspirationBuff?.(`Thắng ${fest.name}`);
                    rewards.push('✨ Buff Đầy Cảm Hứng (+12% giá cà phê, -1⚡)');
                }
                GameAudio?.playUnlock?.();
            } else {
                GameAudio?.playCoin?.();
            }
        } else {
            rewards.push('🎮 Lượt chơi giải trí (Đã nhận thưởng chính hôm nay rồi!)');
            GameAudio?.playCoin?.();
        }

        const badge = tier === 'gold' ? '🥇 XUẤT SẮC!' : (tier === 'silver' ? '🥈 RẤT KHÁ!' : '🥉 THAM GIA VUI VẺ!');
        active.view = 'result';
        active.result = { tier, badge, summaryLine, rewards };
        active.practice = true;
    }

    // =========================================================================
    // CẬP NHẬT LOGIC FRAME CHO TỪNG TRÒ CHƠI
    // =========================================================================
    function updateFrame(stepDt) {
        if (!active || active.view !== 'play' || !active.game) return;
        const g = active.game;
        const dtSec = (stepDt * 16.667) / 1000;

        if (g.mode === 'loto') {
            g.timeLeft = Math.max(0, g.timeLeft - dtSec);
            g.callTimer -= stepDt;
            if (g.callTimer <= 0 && g.pool.length > 0) {
                g.callTimer = 68; // ~1.13s gọi 1 số
                const next = g.pool.shift();
                g.currentCall = next;
                g.called.push(next);
                GameAudio?.playClick?.();
            }
            if (g.timeLeft <= 0) {
                const markedCnt = g.marked.filter(Boolean).length;
                finishFestivalGame(markedCnt >= 5 ? 'silver' : 'bronze', `Đã đánh dấu ${markedCnt}/9 số trên tờ Lô Tô!`);
            }
        } else if (g.mode === 'flower_memory') {
            if (g.flashTimer > 0) {
                g.flashTimer -= stepDt;
                if (g.flashTimer <= 0) g.flashIdx = -1;
            }
            if (g.phase === 'show') {
                g.showTimer -= stepDt;
                if (g.showTimer <= 0) {
                    if (g.showIdx < g.seq.length) {
                        g.flashIdx = g.seq[g.showIdx];
                        g.flashTimer = 26;
                        g.showIdx += 1;
                        g.showTimer = 38;
                        GameAudio?.playFestivalHit?.(true);
                    } else {
                        g.phase = 'input';
                        g.inputIdx = 0;
                        g.msg = `Vòng ${g.round}/${g.maxRounds}: Bấm lại đúng ${g.seq.length} bông hoa vừa sáng!`;
                    }
                }
            }
        } else if (g.mode === 'banhmi_catch') {
            g.timeLeft = Math.max(0, g.timeLeft - dtSec);
            if (typeof keys !== 'undefined') {
                if (keys.a || keys.ArrowLeft) g.basketX -= 7.2 * stepDt;
                if (keys.d || keys.ArrowRight) g.basketX += 7.2 * stepDt;
            }
            g.basketX = Math.max(210, Math.min(790, g.basketX));

            g.spawnTimer -= stepDt;
            if (g.spawnTimer <= 0) {
                g.spawnTimer = 24 + Math.floor(Math.random() * 14);
                const r = Math.random();
                const kind = r < 0.45 ? 'bread' : (r < 0.72 ? 'pate' : (r < 0.85 ? 'herb' : 'burn'));
                g.items.push({
                    x: 205 + Math.random() * 590,
                    y: 185,
                    vy: 2.9 + Math.random() * 1.9,
                    kind
                });
            }
            for (const it of g.items) {
                it.y += it.vy * stepDt;
                if (!it.done && it.y >= 416 && it.y <= 454 && Math.abs(it.x - g.basketX) <= 56) {
                    it.done = true;
                    if (it.kind === 'burn') {
                        g.score = Math.max(0, g.score - 20);
                        g.caughtBurn += 1;
                        GameAudio?.playError?.();
                    } else {
                        const pts = it.kind === 'pate' ? 25 : (it.kind === 'bread' ? 15 : 10);
                        g.score += pts;
                        g.caughtGood += 1;
                        GameAudio?.playCoin?.();
                    }
                }
            }
            g.items = g.items.filter((it) => !it.done && it.y < 485);
            if (g.timeLeft <= 0) {
                const tier = g.score >= 135 ? 'gold' : (g.score >= 75 ? 'silver' : 'bronze');
                finishFestivalGame(tier, `Hứng được ${g.caughtGood} phần ngon (Điểm: ${g.score})!`);
            }
        } else if (g.mode === 'relay_race') {
            g.elapsed += dtSec;
            if (g.tapPulse > 0) g.tapPulse = Math.max(0, g.tapPulse - stepDt);
            const drag = g.batonPerfect && g.leg === 2 ? 0.985 : 0.968;
            g.speed = Math.max(3.5, g.speed * Math.pow(drag, stepDt));
            g.dist += g.speed * dtSec;

            if (g.leg === 1 && g.dist >= 108) {
                g.leg = 2;
                if (!g.batonPassed) {
                    g.batonPassed = true;
                    g.batonWindowMsg = 'Chuyền gậy hơi trễ! Tiếp tục bấm cổ vũ NPC!';
                    g.speed = Math.max(6, g.speed * 0.65);
                    GameAudio?.playFestivalHit?.(false);
                }
            }
            if (g.dist >= 200) {
                const t = Number(g.elapsed.toFixed(1));
                const tier = t <= 14.5 ? 'gold' : (t <= 19.0 ? 'silver' : 'bronze');
                finishFestivalGame(tier, `Về đích trong ${t} giây${g.batonPerfect ? ' · 🌟 Trao gậy hoàn hảo!' : ''}!`);
            }
        } else if (g.mode === 'book_sort' || g.mode === 'gift_sort') {
            g.timeLeft = Math.max(0, g.timeLeft - dtSec);
            if (g.feedbackTimer > 0) g.feedbackTimer -= stepDt;
            if (g.timeLeft <= 0 || g.idx >= g.queue.length) {
                const tier = g.correct >= 14 ? 'gold' : (g.correct >= 8 ? 'silver' : 'bronze');
                const noun = g.mode === 'book_sort' ? 'cuốn sách' : 'hộp quà';
                finishFestivalGame(tier, `Xếp chuẩn ${g.correct} ${noun} (Nhầm: ${g.wrong})!`);
            }
        } else if (g.mode === 'kite_wind') {
            g.timeLeft = Math.max(0, g.timeLeft - dtSec);
            g.windPhase += 0.042 * stepDt;
            g.windY = 50 + Math.sin(g.windPhase) * 26 + Math.sin(g.windPhase * 0.43) * 10;

            const acc = holdAction ? 0.54 : -0.46;
            g.kiteVel = Math.max(-4.0, Math.min(4.0, g.kiteVel + acc * stepDt));
            g.kiteY = Math.max(8, Math.min(92, g.kiteY + g.kiteVel * stepDt));
            if (g.kiteY <= 8 || g.kiteY >= 92) g.kiteVel *= -0.2;

            g.totalFrames += stepDt;
            if (Math.abs(g.kiteY - g.windY) <= 17) g.inWindFrames += stepDt;

            g.starTimer -= stepDt;
            if (g.starTimer <= 0) {
                g.starTimer = 50 + Math.floor(Math.random() * 25);
                g.stars.push({ x: 820, y: Math.max(15, Math.min(85, g.windY + (Math.random() - 0.5) * 22)), hit: false });
            }
            for (const st of g.stars) {
                st.x -= 4.2 * stepDt;
                if (!st.hit && Math.abs(st.x - 320) < 34 && Math.abs(st.y - g.kiteY) < 15) {
                    st.hit = true;
                    g.starsCaught += 1;
                    g.inWindFrames += 35;
                    GameAudio?.playCoin?.();
                }
            }
            g.stars = g.stars.filter((s) => !s.hit && s.x > 160);

            if (g.timeLeft <= 0) {
                const pct = Math.min(100, Math.round((g.inWindFrames / Math.max(1, g.totalFrames)) * 100));
                const tier = pct >= 72 ? 'gold' : (pct >= 45 ? 'silver' : 'bronze');
                finishFestivalGame(tier, `Giữ diều chuẩn gió ${pct}% · Gom ${g.starsCaught} sao gió!`);
            }
        } else if (g.mode === 'drum_29' || g.mode === 'lantern_lion') {
            g.elapsed += dtSec;
            if (g.feedbackTimer > 0) g.feedbackTimer -= stepDt;
            for (const sp of g.sparks) {
                sp.x += sp.vx * stepDt;
                sp.y += sp.vy * stepDt;
                sp.life -= stepDt;
            }
            g.sparks = g.sparks.filter((s) => s.life > 0);
            for (const note of g.notes) {
                if (!note.judged && g.elapsed - note.time > 0.24) {
                    note.judged = true;
                    g.misses += 1;
                    g.combo = 0;
                    g.feedback = 'Trễ nhịp!';
                    g.feedbackTimer = 24;
                }
            }
            if (g.elapsed >= g.duration) {
                const tier = g.hits >= 13 ? 'gold' : (g.hits >= 8 ? 'silver' : 'bronze');
                finishFestivalGame(tier, `Gõ chuẩn ${g.hits}/${g.notes.length} nhịp trống!`);
            }
        } else if (g.mode === 'coffee_cup') {
            if (g.feedbackTimer > 0) g.feedbackTimer -= stepDt;
            const st = g.steps[g.stepIdx];
            if (st) {
                g.cursor += g.dir * st.spd * stepDt;
                if (g.cursor >= 1) { g.cursor = 1; g.dir = -1; }
                if (g.cursor <= 0) { g.cursor = 0; g.dir = 1; }
            }
        }
    }

    // =========================================================================
    // HÀNH ĐỘNG NGƯỜI CHƠI TRONG TỪNG TRÒ CHƠI
    // =========================================================================
    function handleLotoCellClick(cellIdx) {
        const g = active?.game;
        if (!g || g.mode !== 'loto' || g.marked[cellIdx]) return;
        const val = g.board[cellIdx];
        if (!g.called.includes(val)) {
            GameAudio?.playError?.();
            g.msg = `Số [${val}] chưa được gọi! Hãy nghe số gọi ở khung trên.`;
            return;
        }
        g.marked[cellIdx] = true;
        g.score += 1;
        GameAudio?.playFestivalHit?.(true);
        // Kiểm tra 3 hàng ngang, 3 cột dọc, 2 đường chéo
        const lines = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];
        if (lines.some((ln) => ln.every((i) => g.marked[i]))) {
            g.bingo = true;
            finishFestivalGame('gold', `🎉 KINH RỒI! Hoàn thành hàng Lô Tô khi còn ${g.timeLeft.toFixed(1)}s!`);
        }
    }

    function handleFlowerChoice(idx) {
        const g = active?.game;
        if (!g || g.mode !== 'flower_memory' || g.phase !== 'input') return;
        g.flashIdx = idx;
        g.flashTimer = 18;
        if (g.seq[g.inputIdx] === idx) {
            g.inputIdx += 1;
            GameAudio?.playFestivalHit?.(true);
            if (g.inputIdx >= g.seq.length) {
                g.wins += 1;
                if (g.round >= g.maxRounds) {
                    finishFestivalGame('gold', 'Hoàn thành xuất sắc cả 3 vòng Xếp Hoa Xuân!');
                } else {
                    g.round += 1;
                    g.seq = Array.from({ length: 2 + g.round }, () => Math.floor(Math.random() * 4));
                    g.showIdx = 0;
                    g.showTimer = 36;
                    g.phase = 'show';
                    g.msg = `Tuyệt vời! Chuẩn bị ghi nhớ Vòng ${g.round}/${g.maxRounds}...`;
                }
            }
        } else {
            g.mistakes += 1;
            GameAudio?.playError?.();
            if (g.mistakes >= 2) {
                const tier = g.wins >= 2 ? 'silver' : 'bronze';
                finishFestivalGame(tier, `Xếp chuẩn ${g.wins}/${g.maxRounds} vòng hoa xuân!`);
            } else {
                g.showIdx = 0;
                g.showTimer = 34;
                g.phase = 'show';
                g.msg = 'Hơi nhầm một bông! Xem lại mẫu vòng này nhé (còn 1 lần thử)!';
            }
        }
    }

    function handleRelayTap() {
        const g = active?.game;
        if (!g || g.mode !== 'relay_race') return;
        g.tapPulse = 10;
        if (g.leg === 1 && !g.batonPassed && g.dist >= 88 && g.dist <= 106) {
            g.batonPassed = true;
            g.batonPerfect = true;
            g.leg = 2;
            g.speed = 24;
            g.batonWindowMsg = '🌟 TRAO GẬY HOÀN HẢO! Bứt tốc về đích!';
            GameAudio?.playUnlock?.();
            return;
        }
        g.speed = Math.min(22, g.speed + 2.8);
        GameAudio?.playClick?.();
    }

    function handleSortChoice(binIdx) {
        const g = active?.game;
        if (!g || (g.mode !== 'book_sort' && g.mode !== 'gift_sort')) return;
        const target = g.queue[g.idx];
        if (binIdx === target) {
            g.correct += 1;
            g.combo += 1;
            g.feedback = g.combo >= 4 ? `🔥 COMBO x${g.combo}!` : '✅ Chuẩn!';
            g.feedbackTimer = 24;
            GameAudio?.playFestivalHit?.(true);
        } else {
            g.wrong += 1;
            g.combo = 0;
            g.feedback = '❌ Nhầm kệ rồi!';
            g.feedbackTimer = 24;
            GameAudio?.playError?.();
        }
        g.idx += 1;
    }

    function handleDrumHit(lane) {
        const g = active?.game;
        if (!g || (g.mode !== 'drum_29' && g.mode !== 'lantern_lion')) return;
        const hitNote = g.notes.find((n) => !n.judged && n.lane === lane && Math.abs(n.time - g.elapsed) <= 0.25);
        if (hitNote) {
            hitNote.judged = true;
            hitNote.hit = true;
            g.hits += 1;
            g.combo += 1;
            g.lionHeight = Math.min(100, g.lionHeight + 7);
            g.feedback = Math.abs(hitNote.time - g.elapsed) <= 0.11 ? '🌟 CHUẨN NHỊP!' : '👍 TỐT!';
            g.feedbackTimer = 24;
            const col = lane === 0 ? '#ff5252' : '#ffd54f';
            for (let k = 0; k < 8; k++) {
                const a = (Math.PI * 2 * k) / 8;
                g.sparks.push({ x: 260, y: 295, vx: Math.cos(a) * 3.5, vy: Math.sin(a) * 3.5, life: 22, col });
            }
            GameAudio?.playFestivalHit?.(true);
        } else {
            g.combo = 0;
            g.feedback = 'Hơi sớm/trễ!';
            g.feedbackTimer = 20;
            GameAudio?.playFestivalHit?.(false);
        }
    }

    function handleCoffeeCupHit() {
        const g = active?.game;
        if (!g || g.mode !== 'coffee_cup') return;
        const st = g.steps[g.stepIdx];
        if (!st) return;
        const ok = g.cursor >= st.z0 && g.cursor <= st.z1;
        g.results.push(ok);
        g.feedback = ok ? '🌟 CHUẨN BARISTA!' : '☕ Hơi lệch một chút!';
        g.feedbackTimer = 30;
        GameAudio?.playFestivalHit?.(ok);
        g.stepIdx += 1;
        if (g.stepIdx >= g.steps.length) {
            const good = g.results.filter(Boolean).length;
            const tier = good >= 4 ? 'gold' : (good >= 2 ? 'silver' : 'bronze');
            finishFestivalGame(tier, `Hoàn thành ${good}/5 nhịp Chung Kết Pha Phin Sài Gòn!`);
        } else {
            g.cursor = Math.random() < 0.5 ? 0.06 : 0.94;
            g.dir = g.cursor < 0.5 ? 1 : -1;
        }
    }

    // =========================================================================
    // VẼ GIAO DIỆN PANEL LỄ HỘI & 10 MINIGAME
    // =========================================================================
    function draw() {
        if (!active) return;
        const fest = active.festival;
        const cfg = active.cfg;

        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(20, 14, 12, 0.80)');
        drawStandardModalFrame({
            x: 110, y: 64, w: 780, h: 522,
            title: `${cfg.icon} ${fest.name.toUpperCase()} · ${fest.game}`,
            titleSize: 18,
            closeButton: false
        });

        // Nút Đóng
        pOutlinedRect(ctx, 788, 78, 88, 34, '#c84b31');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText('ĐÓNG [Q]', 832, 100);

        if (playerStats.hour < 9 || playerStats.hour >= 21) {
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 17px 'Chakra Petch', sans-serif";
            ctx.fillText('⏰ Lễ hội mở cửa từ 09:00 đến 21:00 hôm nay.', 500, 310);
            return;
        }

        if (active.view === 'hub') {
            drawHubView();
        } else if (active.view === 'partner') {
            drawPartnerView();
        } else if (active.view === 'play') {
            drawGameView();
        } else if (active.view === 'result') {
            drawResultView();
        }
    }

    function drawHubView() {
        const fest = active.festival;
        const cfg = active.cfg;
        const stallOpen = typeof festivalChoice !== 'undefined' && festivalChoice === 'sell';
        const playedToday = rewardedDay === playerStats.day;

        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c382c';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText('Bạn có thể VỪA chơi trò lễ hội cùng cư dân VỪA mở quầy cà phê lễ hội!', 500, 152);

        // Thẻ 1: Chơi trò lễ hội cùng NPC
        pOutlinedRect(ctx, 142, 178, 344, 290, '#fff6e0');
        pOutlinedRect(ctx, 142, 178, 344, 44, cfg.accent);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`🎮 ${fest.game}`, 314, 206, 326);

        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        drawWrappedLines(cfg.shortDesc, 314, 250, 304, 21);

        pOutlinedRect(ctx, 160, 318, 308, 56, '#f6ead1');
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('PHẦN THƯỞNG NỔI BẬT:', 314, 338);
        ctx.fillStyle = '#1e6b3a';
        ctx.fillText(cfg.rewardHint, 314, 360, 294);

        pOutlinedRect(ctx, 174, 396, 280, 52, playedToday ? '#d4a017' : '#4f8a46');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(playedToday ? '🔄 CHƠI VUI LẠI CÙNG NPC' : '▶ CHƠI CÙNG NPC NGAY!', 314, 428);

        // Thẻ 2: Mở Quầy Cà Phê Lễ Hội
        pOutlinedRect(ctx, 514, 178, 344, 290, '#edf7ea');
        pOutlinedRect(ctx, 514, 178, 344, 44, '#3d7042');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15.5px 'Chakra Petch', sans-serif";
        ctx.fillText('☕ Quầy Cà Phê Lễ Hội', 686, 206);

        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        drawWrappedLines('Mở quầy phục vụ khách tham quan ngay bên phải Quảng Trường Công Viên!', 686, 250, 304, 21);

        pOutlinedRect(ctx, 532, 318, 308, 56, '#dff0d8');
        ctx.fillStyle = '#2e592c';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('💡 MẸO TỐI ƯU DOANH THU:', 686, 338);
        ctx.fillText('Thắng trò lễ hội lấy Buff ✨ Cảm Hứng rồi bán!', 686, 360, 294);

        pOutlinedRect(ctx, 546, 396, 280, 52, stallOpen ? '#2b7a78' : '#e67e22');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(stallOpen ? '✅ ĐÃ MỞ QUẦY (BÊN PHẢI)' : '☕ MỞ QUẦY BÁN NGAY!', 686, 428);

        ctx.fillStyle = '#6e4736';
        ctx.font = "12.5px 'Chakra Petch', sans-serif";
        ctx.fillText('Quầy lễ hội thu hút rất đông khách và không bị Quản lý thị trường kiểm tra!', 500, 520);
    }

    function drawPartnerView() {
        const attendees = typeof getFestivalAttendees === 'function' ? getFestivalAttendees(active.festival) : [];
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 17px 'Chakra Petch', sans-serif";
        ctx.fillText(`🤝 Chọn người chơi "${active.festival.game}" cùng bạn:`, 500, 158);

        attendees.forEach((npc, idx) => {
            const ry = 182 + idx * 62;
            pOutlinedRect(ctx, 210, ry, 580, 52, '#f6ead1');
            if (typeof drawBitmapCharacter === 'function') {
                drawBitmapCharacter(228, ry + 6, npc, 'down', 0, false, 1.05);
            }
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            ctx.fillText(npc.name, 280, ry + 24);
            ctx.fillStyle = '#5c4033';
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(`${npc.role || 'Cư dân Sài Gòn'}  ·  ❤️ Thân thiết hiện tại: ${npc.friendship || 0}`, 280, ry + 43, 350);

            pOutlinedRect(ctx, 646, ry + 10, 128, 32, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
            ctx.fillText('Chọn chơi ▶', 710, ry + 31);
        });

        pOutlinedRect(ctx, 410, 514, 180, 38, '#8d7563');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText('◀ Quay lại', 500, 538);
    }

    function drawGameView() {
        const g = active.game;
        if (!g) return;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c382c';
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`🤝 Cùng ${active.partner?.name || 'NPC'}  ·  ${g.msg}`, 500, 144, 730);

        if (g.mode === 'loto') drawLotoGame(g);
        else if (g.mode === 'flower_memory') drawFlowerMemoryGame(g);
        else if (g.mode === 'banhmi_catch') drawBanhMiCatchGame(g);
        else if (g.mode === 'relay_race') drawRelayRaceGame(g);
        else if (g.mode === 'book_sort' || g.mode === 'gift_sort') drawSortGame(g);
        else if (g.mode === 'kite_wind') drawKiteWindGame(g);
        else if (g.mode === 'drum_29' || g.mode === 'lantern_lion') drawDrumGame(g);
        else if (g.mode === 'coffee_cup') drawCoffeeCupGame(g);
    }

    function drawLotoGame(g) {
        // Thanh gọi số phía trên
        pOutlinedRect(ctx, 160, 162, 680, 62, '#fbe9e7');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#b71c1c';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(`📢 SỐ VỪA GỌI: ${g.currentCall !== null ? `[ ${g.currentCall} ]` : 'Đang quay lồng...'}`, 180, 190);
        ctx.textAlign = 'right';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.fillText(`⏱️ ${Math.ceil(g.timeLeft)}s`, 820, 190);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#5c4033';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        const recent = g.called.slice(-10).join(' · ');
        ctx.fillText(`Đã gọi: ${recent || '...'}`, 180, 214, 640);

        // Tờ Lô Tô 3x3 ở giữa
        const startX = 335, startY = 244, cell = 104, gap = 10;
        for (let i = 0; i < 9; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const cx = startX + col * (cell + gap);
            const cy = startY + row * (cell + gap);
            const isCalled = g.called.includes(g.board[i]);
            const bg = g.marked[i] ? '#c84b31' : (isCalled ? '#fff3b0' : '#fffdf5');
            pOutlinedRect(ctx, cx, cy, cell, cell, bg);
            ctx.textAlign = 'center';
            ctx.fillStyle = g.marked[i] ? '#ffffff' : PAL.OUTLINE;
            ctx.font = "bold 30px 'Chakra Petch', sans-serif";
            ctx.fillText(String(g.board[i]), cx + cell / 2, cy + 56);
            if (g.marked[i]) {
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                ctx.fillText('🚩 ĐÃ DÒ', cx + cell / 2, cy + 84);
            }
        }
    }

    function drawFlowerMemoryGame(g) {
        pOutlinedRect(ctx, 200, 162, 600, 44, '#fce4ec');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#880e4f';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(
            `Vòng ${g.round}/${g.maxRounds}  ·  ${g.phase === 'show' ? '👀 GHI NHỚ MẪU HOA!' : `✋ BẤM LẠI (${g.inputIdx}/${g.seq.length})`}  ·  Sai: ${g.mistakes}/2`,
            500, 190
        );

        g.flowers.forEach((fl, idx) => {
            const bx = 160 + idx * 176;
            const by = 246;
            const lit = g.flashIdx === idx;
            pOutlinedRect(ctx, bx, by, 152, 186, lit ? fl.col : '#fff6e5');
            if (lit) pOutlinedRect(ctx, bx + 6, by + 6, 140, 174, fl.col, '#ffffff');
            ctx.textAlign = 'center';
            ctx.font = "bold 54px 'Chakra Petch', sans-serif";
            ctx.fillText(fl.icon, bx + 76, by + 98);
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`[${idx + 1}] ${fl.name}`, bx + 76, by + 150);
        });

        ctx.fillStyle = '#5c4033';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText('Dùng phím [1 – 4] hoặc Click/Chạm trực tiếp vào 4 chậu hoa!', 500, 480);
    }

    function drawBanhMiCatchGame(g) {
        pOutlinedRect(ctx, 160, 162, 680, 326, '#f9ebcf');
        pRect(ctx, 162, 164, 676, 36, '#8d4c23');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fff3d6';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText(`🥖 Điểm: ${g.score} (Mốc Vàng: 135đ)`, 180, 187);
        ctx.textAlign = 'right';
        ctx.fillText(`⏱️ ${Math.ceil(g.timeLeft)}s`, 820, 187);

        // Vật phẩm rơi
        ctx.textAlign = 'center';
        for (const it of g.items) {
            const icon = it.kind === 'bread' ? '🥖' : (it.kind === 'pate' ? '🧈' : (it.kind === 'herb' ? '🥬' : '🔥'));
            ctx.font = "bold 28px 'Chakra Petch', sans-serif";
            ctx.fillText(icon, it.x, it.y);
        }

        // Giỏ mây của người chơi
        pOutlinedRect(ctx, g.basketX - 48, 424, 96, 36, '#c68642');
        pRect(ctx, g.basketX - 42, 430, 84, 8, '#f0c869');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('🧺 GIỎ BÁNH', g.basketX, 452);

        // Nút Trái/Phải cho mobile
        pOutlinedRect(ctx, 160, 502, 200, 44, '#ecd3ab');
        pOutlinedRect(ctx, 640, 502, 200, 44, '#ecd3ab');
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText('◀ Sang Trái [A]', 260, 530);
        ctx.fillText('Sang Phải [D] ▶', 740, 530);
        ctx.fillText('Mẹo: Rê chuột hoặc chạm thẳng vào sân!', 500, 530);
    }

    function drawRelayRaceGame(g) {
        pOutlinedRect(ctx, 150, 166, 700, 232, '#d8ecd6');
        // Đường chạy đỏ sân vận động
        pOutlinedRect(ctx, 166, 224, 668, 120, '#c05640');
        pRect(ctx, 168, 282, 664, 4, '#fff6e5');
        // Vạch trao gậy 100m ở giữa
        const midX = 166 + 334;
        pRect(ctx, midX - 24, 226, 48, 116, 'rgba(240, 200, 60, 0.45)');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff3b0';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('VÙNG TRAO GẬY', midX, 244);

        // Vạch đích
        for (let r = 0; r < 6; r++) {
            pRect(ctx, 818, 226 + r * 19, 14, 19, r % 2 === 0 ? '#ffffff' : '#222222');
        }

        // Nhân vật chạy & NPC chờ trao gậy
        const runnerX = 180 + Math.min(200, g.dist) * 3.18;
        if (g.leg === 1) {
            if (typeof drawBitmapCharacter === 'function') {
                drawBitmapCharacter(runnerX - 18, 254, playerConfig, 'right', Math.floor(tickCount / 5) % 4, true, 1.45);
                if (active.partner) drawBitmapCharacter(midX - 10, 254, active.partner, 'right', 0, false, 1.45);
            }
        } else {
            if (typeof drawBitmapCharacter === 'function') {
                drawBitmapCharacter(midX - 20, 254, playerConfig, 'right', 0, false, 1.35);
                if (active.partner) drawBitmapCharacter(runnerX - 18, 254, active.partner, 'right', Math.floor(tickCount / 5) % 4, true, 1.45);
            }
        }

        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(`⏱️ ${g.elapsed.toFixed(1)}s   ·   📏 ${Math.min(200, Math.floor(g.dist))}/200m   ·   Chặng ${g.leg}/2`, 500, 202);
        if (g.batonWindowMsg) {
            ctx.fillStyle = '#1e8449';
            ctx.fillText(g.batonWindowMsg, 500, 384);
        }

        const inBaton = g.leg === 1 && !g.batonPassed && g.dist >= 88 && g.dist <= 106;
        pOutlinedRect(ctx, 250, 424, 500, 74, inBaton ? '#f0b643' : (g.tapPulse > 0 ? '#27ae60' : '#c84b31'));
        ctx.fillStyle = inBaton ? '#4a2511' : '#ffffff';
        ctx.font = "bold 20px 'Chakra Petch', sans-serif";
        ctx.fillText(inBaton ? '⚡ BẤM NGAY ĐỂ TRAO GẬY HOÀN HẢO!' : '🏃 BẤM NHANH CHẠY TIẾP SỨC! [SPACE / CHẠM]', 500, 468);
    }

    function drawSortGame(g) {
        pOutlinedRect(ctx, 180, 162, 640, 44, '#f3e7d1');
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`✅ Đúng: ${g.correct} (Mốc Vàng: 14)   ·   🔥 Combo: ${g.combo}`, 200, 190);
        ctx.textAlign = 'right';
        ctx.fillText(`⏱️ ${Math.ceil(g.timeLeft)}s`, 800, 190);

        // Vật phẩm hiện tại ở giữa
        const curIdx = g.queue[g.idx];
        const curBin = g.bins[curIdx];
        if (curBin) {
            pOutlinedRect(ctx, 355, 224, 290, 134, curBin.col);
            pOutlinedRect(ctx, 365, 234, 270, 114, '#fffdf5');
            ctx.textAlign = 'center';
            ctx.font = "bold 44px 'Chakra Petch', sans-serif";
            ctx.fillText(curBin.icon, 500, 292);
            ctx.fillStyle = curBin.col;
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(curBin.label, 500, 330);
        }

        if (g.feedbackTimer > 0) {
            ctx.textAlign = 'center';
            ctx.fillStyle = g.feedback.includes('❌') ? '#c0392b' : '#1e8449';
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            ctx.fillText(g.feedback, 500, 386);
        }

        // 3 Nút kệ / NPC phía dưới
        g.bins.forEach((b, idx) => {
            const bx = 164 + idx * 230;
            pOutlinedRect(ctx, bx, 408, 212, 116, b.col);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 28px 'Chakra Petch', sans-serif";
            ctx.fillText(b.icon, bx + 106, 456);
            ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`[${b.key}] ${b.label}`, bx + 106, 496);
        });
    }

    function drawKiteWindGame(g) {
        const sx = 160, sy = 166, sw = 680, sh = 296;
        pOutlinedRect(ctx, sx, sy, sw, sh, '#68b6d9');
        pRect(ctx, sx + 2, sy + 2, sw - 4, 34, 'rgba(20, 60, 90, 0.55)');
        const pct = Math.min(100, Math.round((g.inWindFrames / Math.max(1, g.totalFrames)) * 100));
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText(`🌬️ Đón gió: ${pct}% (Mốc Vàng: 72%)  ·  ★ ${g.starsCaught}`, sx + 16, sy + 24);
        ctx.textAlign = 'right';
        ctx.fillText(`⏱️ ${Math.ceil(g.timeLeft)}s`, sx + sw - 16, sy + 24);

        // Dải luồng gió xanh uốn lượn
        const mapY = (v) => sy + sh - 16 - (v / 100) * (sh - 56);
        const windCenterY = mapY(g.windY);
        pRect(ctx, sx + 2, windCenterY - 40, sw - 4, 80, 'rgba(88, 214, 141, 0.35)');
        pRect(ctx, sx + 2, windCenterY - 2, sw - 4, 4, 'rgba(255, 255, 255, 0.65)');

        // Sao gió
        ctx.textAlign = 'center';
        ctx.font = "bold 22px 'Chakra Petch', sans-serif";
        for (const st of g.stars) {
            ctx.fillStyle = '#fff176';
            ctx.fillText('★', st.x, mapY(st.y) + 8);
        }

        // Dây diều & cánh diều
        const ky = mapY(g.kiteY);
        ctx.strokeStyle = '#fff6e5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx + 20, sy + sh - 8);
        ctx.lineTo(320, ky);
        ctx.stroke();

        ctx.fillStyle = Math.abs(g.kiteY - g.windY) <= 17 ? '#f1c40f' : '#e74c3c';
        ctx.strokeStyle = PAL.OUTLINE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(320, ky - 20);
        ctx.lineTo(338, ky);
        ctx.lineTo(320, ky + 20);
        ctx.lineTo(302, ky);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        pOutlinedRect(ctx, 250, 484, 500, 62, holdAction ? '#27ae60' : '#2980b9');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 17px 'Chakra Petch', sans-serif";
        ctx.fillText(holdAction ? '⬆️ ĐANG KÉO DÂY DIỀU BAY LÊN!' : '🪁 GIỮ NÚT NÀY / SPACE ĐỂ NÂNG DIỀU!', 500, 521);
    }

    function drawDrumGame(g) {
        const isLion = g.mode === 'lantern_lion';
        pOutlinedRect(ctx, 160, 162, 680, 232, isLion ? '#2c1840' : '#3a1f1c');

        // Nền trang trí Lân nhảy hoặc Pháo hoa
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffe599';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText(`🥁 Trúng: ${g.hits}/${g.notes.length} (Mốc Vàng: 13)   ·   Combo: ${g.combo}`, 180, 190);
        if (isLion) {
            const ly = 248 - Math.round(g.lionHeight * 0.45);
            ctx.textAlign = 'right';
            ctx.font = "bold 30px 'Chakra Petch', sans-serif";
            ctx.fillText('🦁🏮', 816, ly);
        }

        // Đường chạy nốt nhịp
        pRect(ctx, 180, 268, 640, 54, 'rgba(255,255,255,0.12)');
        // Vòng đánh trống
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(260, 295, 24, 0, Math.PI * 2);
        ctx.stroke();

        const pxPerSec = 260;
        for (const n of g.notes) {
            if (n.judged) continue;
            const nx = 260 + (n.time - g.elapsed) * pxPerSec;
            if (nx < 190 || nx > 820) continue;
            pOutlinedRect(ctx, nx - 16, 279, 32, 32, n.lane === 0 ? '#e53935' : '#f4c542');
            ctx.textAlign = 'center';
            ctx.fillStyle = n.lane === 0 ? '#ffffff' : PAL.OUTLINE;
            ctx.font = "bold 11px 'Chakra Petch', sans-serif";
            ctx.fillText(n.lane === 0 ? 'TÙNG' : (isLion ? 'RINH' : 'CẮC'), nx, 299);
        }

        for (const sp of g.sparks) {
            pRect(ctx, sp.x, sp.y, 5, 5, sp.col);
        }
        if (g.feedbackTimer > 0) {
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff3b0';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(g.feedback, 500, 366);
        }

        // 2 Nút gõ trống lớn
        pOutlinedRect(ctx, 180, 418, 300, 96, '#c84b31');
        pOutlinedRect(ctx, 520, 418, 300, 96, '#e5a93c');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 20px 'Chakra Petch', sans-serif";
        ctx.fillText('🔴 TÙNG! [A / ←]', 330, 474);
        ctx.fillStyle = PAL.OUTLINE;
        ctx.fillText(isLion ? '🟡 RINH! [D / →]' : '🟡 CẮC! [D / →]', 670, 474);
    }

    function drawCoffeeCupGame(g) {
        const st = g.steps[Math.min(g.stepIdx, g.steps.length - 1)];
        // 5 Huy hiệu tiến độ
        for (let i = 0; i < 5; i++) {
            const bx = 210 + i * 118;
            const r = g.results[i];
            const bg = r === true ? '#4f8a46' : (r === false ? '#95a5a6' : (i === g.stepIdx ? '#f0b643' : '#ecd3ab'));
            pOutlinedRect(ctx, bx, 174, 102, 34, bg);
            ctx.textAlign = 'center';
            ctx.fillStyle = r !== undefined ? '#ffffff' : PAL.OUTLINE;
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText(r === true ? '🌟 Chuẩn' : (r === false ? '☕ Lệch' : `Bước ${i + 1}`), bx + 51, 196);
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#5a321c';
        ctx.font = "bold 18px 'Chakra Petch', sans-serif";
        ctx.fillText(st.name, 500, 260);
        if (g.feedbackTimer > 0) {
            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            ctx.fillText(g.feedback, 500, 290);
        }

        // Thanh timing
        const bx = 200, by = 320, bw = 600, bh = 42;
        pOutlinedRect(ctx, bx, by, bw, bh, '#6e4736');
        const gx = bx + Math.round(st.z0 * bw);
        const gw = Math.round((st.z1 - st.z0) * bw);
        pRect(ctx, gx, by + 2, gw, bh - 4, '#4f8a46');
        pRect(ctx, gx + Math.round(gw * 0.25), by + 2, Math.round(gw * 0.5), bh - 4, '#f0b643');
        const cx = bx + Math.round(g.cursor * (bw - 10));
        pOutlinedRect(ctx, cx, by - 6, 10, bh + 12, '#fffdf5');

        pOutlinedRect(ctx, 280, 412, 440, 74, '#c84b31');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 19px 'Chakra Petch', sans-serif";
        ctx.fillText('☕ CHỐT NHỊP PHA PHIN! [SPACE / CHẠM]', 500, 456);
    }

    function drawResultView() {
        const res = active.result;
        if (!res) return;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 26px 'Chakra Petch', sans-serif";
        ctx.fillText(res.badge, 500, 178);

        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(res.summaryLine, 500, 214, 680);

        pOutlinedRect(ctx, 200, 240, 600, 204, '#fffdf5');
        ctx.fillStyle = '#2e6b3e';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText('PHẦN THƯỞNG LỄ HỘI:', 500, 268);

        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillStyle = PAL.OUTLINE;
        res.rewards.slice(0, 6).forEach((ln, idx) => {
            ctx.fillText(ln, 500, 298 + idx * 24, 560);
        });

        // 2 nút hành động tiếp: Mở quầy bán cà phê HOẶC về bảng lễ hội
        pOutlinedRect(ctx, 210, 474, 260, 52, '#4f8a46');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
        ctx.fillText('☕ MỞ QUẦY BÁN CÀ PHÊ!', 340, 506);

        pOutlinedRect(ctx, 530, 474, 260, 52, '#f0b643');
        ctx.fillStyle = PAL.OUTLINE;
        ctx.fillText('🔄 CHƠI LẠI / ĐÓNG', 660, 506);
    }

    function drawWrappedLines(text, cx, startY, maxW, lineH) {
        const words = String(text || '').split(/\s+/);
        let line = '', y = startY;
        for (const w of words) {
            const test = line ? line + ' ' + w : w;
            if (ctx.measureText(test).width > maxW && line) {
                ctx.fillText(line, cx, y);
                line = w;
                y += lineH;
            } else {
                line = test;
            }
        }
        if (line) ctx.fillText(line, cx, y);
    }

    // =========================================================================
    // INPUT CHUỘT, CẢM ỨNG & BÀN PHÍM
    // =========================================================================
    function activateStallAndClose() {
        if (typeof festivalChoice !== 'undefined') festivalChoice = 'sell';
        if (typeof spotOrderCooldown !== 'undefined') spotOrderCooldown = 60;
        closePanel();
        if (typeof showFestivalPanel !== 'undefined') showFestivalPanel = false;
        GameAudio?.playUnlock?.();
        if (typeof showToast === 'function') {
            showToast('☕ Quầy cà phê lễ hội đã mở ở bên phải Quảng Trường! Ra đứng quầy đón khách nhé!', 240);
        }
    }

    function handleClick(mx, my) {
        if (!active) return false;
        if (mx >= 788 && mx <= 876 && my >= 78 && my <= 112) {
            closePanel();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (playerStats.hour < 9 || playerStats.hour >= 21) return true;

        if (active.view === 'hub') {
            if (mx >= 174 && mx <= 454 && my >= 396 && my <= 448) {
                active.view = 'partner';
                GameAudio?.playClick?.();
                return true;
            }
            if (mx >= 546 && mx <= 826 && my >= 396 && my <= 448) {
                activateStallAndClose();
                return true;
            }
            return true;
        }
        if (active.view === 'partner') {
            if (mx >= 410 && mx <= 590 && my >= 514 && my <= 552) {
                active.view = 'hub';
                GameAudio?.playClick?.();
                return true;
            }
            const attendees = typeof getFestivalAttendees === 'function' ? getFestivalAttendees(active.festival) : [];
            attendees.forEach((npc, idx) => {
                const ry = 182 + idx * 62;
                if (mx >= 210 && mx <= 790 && my >= ry && my <= ry + 52) {
                    startFestivalGame(npc);
                }
            });
            return true;
        }
        if (active.view === 'result') {
            if (mx >= 210 && mx <= 470 && my >= 474 && my <= 526) {
                activateStallAndClose();
                return true;
            }
            if (mx >= 530 && mx <= 790 && my >= 474 && my <= 526) {
                active.view = 'hub';
                GameAudio?.playClick?.();
                return true;
            }
            return true;
        }

        // view === 'play'
        const g = active.game;
        if (!g) return true;
        if (g.mode === 'loto') {
            const startX = 335, startY = 244, cell = 104, gap = 10;
            for (let i = 0; i < 9; i++) {
                const cx = startX + (i % 3) * (cell + gap);
                const cy = startY + Math.floor(i / 3) * (cell + gap);
                if (mx >= cx && mx <= cx + cell && my >= cy && my <= cy + cell) {
                    handleLotoCellClick(i);
                    return true;
                }
            }
        } else if (g.mode === 'flower_memory') {
            for (let i = 0; i < 4; i++) {
                const bx = 160 + i * 176;
                if (mx >= bx && mx <= bx + 152 && my >= 246 && my <= 432) {
                    handleFlowerChoice(i);
                    return true;
                }
            }
        } else if (g.mode === 'banhmi_catch') {
            if (my >= 502 && my <= 546) {
                if (mx >= 160 && mx <= 360) g.basketX = Math.max(210, g.basketX - 75);
                if (mx >= 640 && mx <= 840) g.basketX = Math.min(790, g.basketX + 75);
            } else if (mx >= 160 && mx <= 840 && my >= 162 && my <= 488) {
                g.basketX = Math.max(210, Math.min(790, mx));
            }
        } else if (g.mode === 'relay_race') {
            handleRelayTap();
        } else if (g.mode === 'book_sort' || g.mode === 'gift_sort') {
            for (let i = 0; i < 3; i++) {
                const bx = 164 + i * 230;
                if (mx >= bx && mx <= bx + 212 && my >= 408 && my <= 524) {
                    handleSortChoice(i);
                    return true;
                }
            }
        } else if (g.mode === 'drum_29' || g.mode === 'lantern_lion') {
            if (mx >= 180 && mx <= 480 && my >= 418 && my <= 514) handleDrumHit(0);
            else if (mx >= 520 && mx <= 820 && my >= 418 && my <= 514) handleDrumHit(1);
        } else if (g.mode === 'coffee_cup') {
            handleCoffeeCupHit();
        }
        return true;
    }

    function handlePointerDown(mx, my) {
        if (!active || active.view !== 'play' || !active.game) return false;
        const g = active.game;
        if (g.mode === 'kite_wind') {
            if (mx >= 788 && mx <= 876 && my >= 78 && my <= 112) {
                closePanel();
                GameAudio?.playModalClose?.();
                return true;
            }
            holdAction = true;
            return true;
        }
        if (g.mode === 'banhmi_catch' && mx >= 160 && mx <= 840 && my >= 162 && my <= 488) {
            g.basketX = Math.max(210, Math.min(790, mx));
            return true;
        }
        return false;
    }

    function handlePointerMove(mx, my) {
        pointerCanvasX = mx;
        if (active?.view === 'play' && active.game?.mode === 'banhmi_catch' && mx >= 160 && mx <= 840 && my >= 162 && my <= 488) {
            active.game.basketX = Math.max(210, Math.min(790, mx));
        }
    }

    function handlePointerUp() {
        holdAction = false;
    }

    function handleKeyDown(e) {
        if (!active) return false;
        const low = e.key.toLowerCase();
        if (low === 'q' || e.key === 'Escape') {
            closePanel();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (active.view !== 'play' || !active.game) return true;
        const g = active.game;

        if (g.mode === 'flower_memory' && !e.repeat && /^[1-4]$/.test(low)) {
            handleFlowerChoice(Number(low) - 1);
        } else if (g.mode === 'banhmi_catch') {
            if (e.key === 'ArrowLeft' || low === 'a') g.basketX = Math.max(210, g.basketX - 24);
            if (e.key === 'ArrowRight' || low === 'd') g.basketX = Math.min(790, g.basketX + 24);
        } else if (g.mode === 'relay_race' && !e.repeat && (e.key === ' ' || low === 'e' || e.key === 'Enter')) {
            e.preventDefault();
            handleRelayTap();
        } else if ((g.mode === 'book_sort' || g.mode === 'gift_sort') && !e.repeat) {
            if (low === '1' || low === 'a' || e.key === 'ArrowLeft') handleSortChoice(0);
            else if (low === '2' || low === 'w' || e.key === 'ArrowUp') handleSortChoice(1);
            else if (low === '3' || low === 'd' || e.key === 'ArrowRight') handleSortChoice(2);
        } else if (g.mode === 'kite_wind' && (e.key === ' ' || low === 'e' || low === 'w' || e.key === 'ArrowUp')) {
            e.preventDefault();
            holdAction = true;
        } else if ((g.mode === 'drum_29' || g.mode === 'lantern_lion') && !e.repeat) {
            if (low === 'a' || e.key === 'ArrowLeft' || low === '1') handleDrumHit(0);
            else if (low === 'd' || e.key === 'ArrowRight' || low === '2') handleDrumHit(1);
        } else if (g.mode === 'coffee_cup' && !e.repeat && (e.key === ' ' || low === 'e' || e.key === 'Enter')) {
            e.preventDefault();
            handleCoffeeCupHit();
        }
        return true;
    }

    function handleKeyUp(e) {
        const low = e.key.toLowerCase();
        if (active?.game?.mode === 'kite_wind' && (e.key === ' ' || low === 'e' || low === 'w' || e.key === 'ArrowUp')) {
            holdAction = false;
            return true;
        }
        return false;
    }

    window.GameFestivals = {
        isOpen: () => Boolean(active),
        openPanel,
        closePanel,
        updateFrame,
        draw,
        handleClick,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        handleKeyDown,
        handleKeyUp,
        getRewardedDay: () => rewardedDay,
        setRewardedDay: (d) => { rewardedDay = Number(d) || 0; },
        reset: () => { active = null; holdAction = false; rewardedDay = 0; }
    };
})();
