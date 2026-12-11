// minigames_extra.js - 4 Trò Chơi Đối Kháng Mới Cho 5AM (Tất cả đều có đối thủ AI):
// 1. Cờ Ca-rô Đấu Trí 11x11 (An Lạc Trà Đạo, Khu Người Già & Công Viên)
// 2. Rang Cà Phê Thủ Công Đối Kháng (Quán Của Bạn, Hẻm 54 & Đà Lạt)
// 3. Chèo Ghe Tranh Tài 4 Làn — 3 Bản Đồ Sông Nước (Chợ Kênh & Miền Tây)
// 4. Ném Phi Tiêu 5 Lượt Đối Kháng (Bia Sân Thượng & Phố Đêm Quận 1)

(function () {
    'use strict';

    // =========================================================================
    // ĐỊA ĐIỂM TƯƠNG TÁC NGOÀI TRỜI
    // =========================================================================
    const EXTRA_WORLD_SPOTS = [
        // 1. Cờ Ca-rô
        { id: 'caro_elderly', type: 'CARO_GAME', zone: 'ELDERLY_AREA', x: 960, y: 432, icon: '♟️', short: 'Cờ Ca-rô [E]', label: '♟️ Bàn Cờ Ca-rô Trà Đá (Đấu với Bác Năm / Chú Tư / Ông Bảy) · Nhấn [E] hoặc Click', bg: '#5d4037', fg: '#f9e79f' },
        { id: 'caro_park', type: 'CARO_GAME', zone: 'PARK', x: 740, y: 432, icon: '♟️', short: 'Cờ Ca-rô [E]', label: '♟️ Bàn Cờ Đá Công Viên (Đấu Cờ Ca-rô với AI) · Nhấn [E] hoặc Click', bg: '#5d4037', fg: '#f9e79f' },
        // 2. Rang Cà Phê Thủ Công
        { id: 'roast_home', type: 'ROAST_GAME', zone: 'HOME_STREET', x: 620, y: 426, icon: '🔥', short: 'Rang Cà Phê [E]', label: '🔥 Lò Rang Cà Phê Hẻm 54 (Thi Rang Thủ Công vs Nghệ Nhân AI) · Nhấn [E] hoặc Click', bg: '#8b3a2b', fg: '#ffd580' },
        { id: 'roast_dalat', type: 'ROAST_GAME', zone: 'DALAT_GREENHOUSE', x: 980, y: 980, icon: '🔥', short: 'Rang Arabica [E]', label: '🔥 Xưởng Rang Arabica Đà Lạt (Thi Rang Thủ Công vs Nghệ Nhân) · Nhấn [E] hoặc Click', bg: '#8b3a2b', fg: '#ffd580' },
        // 3. Chèo Ghe Tranh Tài
        { id: 'boat_canal', type: 'BOAT_RACE', zone: 'CANAL_MARKET', x: 960, y: 1012, icon: '🚣', short: 'Đua Chèo Ghe [E]', label: '🚣 Bến Ghe Chợ Kênh (3 Bản Đồ Sông Nước · Đua Cùng 3 Đội Ghe) · Nhấn [E] hoặc Click', bg: '#117864', fg: '#fef9e7' },
        { id: 'boat_mekong_quay', type: 'BOAT_RACE', zone: 'MEKONG_QUAY', x: 840, y: 870, icon: '🚣', short: 'Đua Chèo Ghe [E]', label: '🚣 Bến Ninh Kiều (Giải Đua Chèo Ghe 4 Đội) · Nhấn [E] hoặc Click', bg: '#117864', fg: '#fef9e7' },
        { id: 'boat_mekong_float', type: 'BOAT_RACE', zone: 'MEKONG_FLOATING', x: 520, y: 900, icon: '🚣', short: 'Đua Ghe Nổi [E]', label: '🚣 Bến Chợ Nổi Miền Tây (Giải Đua Chèo Ghe 4 Đội) · Nhấn [E] hoặc Click', bg: '#117864', fg: '#fef9e7' },
        // 4. Ném Phi Tiêu
        { id: 'darts_d1', type: 'DARTS_GAME', zone: 'DISTRICT_1', x: 960, y: 432, icon: '🎯', short: 'Ném Phi Tiêu [E]', label: '🎯 Góc Phi Tiêu Phố Đêm Q.1 (Đấu 5 Lượt vs Đối Thủ AI) · Nhấn [E] hoặc Click', bg: '#6c3483', fg: '#f9e79f' }
    ];

    // =========================================================================
    // TRẠNG THÁI LƯU TRỮ LÂU DÀI (SAVE / LOAD)
    // =========================================================================
    function createDefaultExtraState() {
        return {
            caroWins: 0,
            caroRewardDay: 0,
            roastWins: 0,
            roastBestScore: 0,
            roastRewardDay: 0,
            boatWins: 0,
            boatRewardDay: 0,
            boatMapRecords: {}, // { mapId: { bestTime, bestRank, wins } }
            dartsWins: 0,
            dartsBestScore: 0,
            dartsRewardDay: 0
        };
    }

    let state = createDefaultExtraState();
    let activeGame = null; // null | 'CARO' | 'ROAST' | 'BOAT' | 'DARTS'

    // =========================================================================
    // HÀM TIỆN ÍCH CHUNG
    // =========================================================================
    function fmtMoney(n) {
        return (Math.round(n || 0)).toLocaleString('vi-VN') + 'đ';
    }

    function getPlayerDisplayName() {
        if (typeof playerConfig !== 'undefined' && playerConfig.name && playerConfig.name.trim()) {
            return playerConfig.name.trim();
        }
        return 'Bạn';
    }

    function grantNpcFriendship(npcId, pts) {
        if (!npcId || !pts || typeof storyNPCs === 'undefined') return;
        const npc = storyNPCs.find((n) => n.id === npcId);
        if (!npc) return;
        npc.friendship = (npc.friendship || 0) + pts;
        if (typeof checkNPCFriendshipMilestone === 'function') {
            checkNPCFriendshipMilestone(npc);
        }
    }

    function grantCashAndRep(money, repPts) {
        if (money > 0) {
            playerStats.money += money;
            if (typeof dailyReport !== 'undefined') dailyReport.revenue += money;
            addScreenPopup(110, 56, `+${fmtMoney(money)}`, '#2ecc71');
        }
        if (repPts > 0 && typeof addCityReputationPoints === 'function') {
            addCityReputationPoints(repPts);
        }
    }

    function makeRiderCfg(genderIndex, shirt, shadow, shorts, accessory) {
        return {
            genderIndex: genderIndex || 0,
            outfitIndex: 0,
            outfits: [{ color: shirt, shadow, shorts }],
            accessoryIndex: 0,
            accessories: [{ type: accessory || 'none' }]
        };
    }

    function closeActive() {
        activeGame = null;
        caro = null;
        roast = null;
        roastHoldFire = false;
        roastFirePointerId = null;
        boat = null;
        boatDragPointerId = null;
        darts = null;
    }

    // =========================================================================
    // 1. CỜ CA-RÔ ĐẤU TRÍ 11×11 (VS 3 ĐỐI THỦ AI)
    // =========================================================================
    const CARO_SIZE = 11;
    const CARO_OPPONENTS = [
        {
            id: 'bac_nam', name: 'Bác Năm', title: 'Trà Đá Hẻm 54',
            diff: 'DỄ', diffColor: '#27ae60', level: 1,
            prize: 120000, rep: 1, friendship: 25, energy: 5,
            desc: 'Đánh thong thả vừa nhâm nhi trà sen, hay để hở đường chéo.',
            cfg: makeRiderCfg(0, '#5f7a61', '#3d5240', '#2c3e50', 'none'),
            lines: ['Cháu đi trước đi, bác nhường!', 'Ồ nước đó khéo đấy!', 'Để bác tính kỹ một chút...', 'Hây da, suýt nữa bị chặn!']
        },
        {
            id: 'chu_tu', name: 'Chú Tư Thành', title: 'Bậc Thầy Chợ Kênh',
            diff: 'TRUNG BÌNH', diffColor: '#d35400', level: 2,
            prize: 220000, rep: 1, friendship: 35, energy: 6,
            desc: 'Biết chặn 3-4 quân rất chặt và phản công nhanh khi bạn sơ hở.',
            cfg: makeRiderCfg(0, '#526d56', '#3b4e3d', '#34333c', 'cap'),
            lines: ['Thử xem cháu phá thế này sao!', 'Chặn trước cho chắc ăn!', 'Nước này chú thấy quen lắm à nha.', 'Căng rồi đây!']
        },
        {
            id: 'ong_bay', name: 'Ông Bảy', title: 'Kỳ Thủ Phố Cổ',
            diff: 'KHÓ', diffColor: '#c0392b', level: 3,
            prize: 360000, rep: 2, friendship: 50, energy: 8,
            desc: 'Cao thủ cờ vỉa hè: đọc nước đôi, khóa đường sống và tấn công cực gắt!',
            cfg: makeRiderCfg(0, '#5a536e', '#403b4f', '#2e3136', 'hat'),
            lines: ['Đánh với lão là phải nhìn trước 2 nước!', 'Đường này lão khóa rồi nhé.', 'Thế đôi này cháu đỡ thế nào?', 'Khá lắm, rất có bản lĩnh!']
        }
    ];

    let caro = null;
    let selectedCaroIdx = 0;

    function startCaroGame() {
        if (typeof closeAllModals === 'function') closeAllModals();
        activeGame = 'CARO';
        caro = { phase: 'select', selectedIdx: selectedCaroIdx };
        GameAudio?.playClick?.();
    }

    function launchCaroMatch(opp) {
        if (!opp) opp = CARO_OPPONENTS[0];
        if (playerStats.energy < opp.energy) {
            GameAudio?.playError?.();
            showToast(`⚡ Cần ít nhất ${opp.energy}⚡ để đấu Cờ Ca-rô với ${opp.name}!`);
            return;
        }
        const idx = CARO_OPPONENTS.findIndex((o) => o.id === opp.id);
        if (idx >= 0) selectedCaroIdx = idx;

        const board = Array.from({ length: CARO_SIZE }, () => Array(CARO_SIZE).fill(0));
        caro = {
            phase: 'playing', // select -> playing -> finished
            selectedIdx: selectedCaroIdx,
            opp,
            board,
            turn: 1, // 1 = Player (X), 2 = AI (O)
            cursorR: 5,
            cursorC: 5,
            lastPlayerMove: null,
            lastAiMove: null,
            aiThinkTimer: 0,
            moves: 0,
            winLine: null,
            winner: 0, // 0 draw, 1 player, 2 ai
            speech: opp.lines[0],
            rewardMoney: 0,
            rewardGiven: false
        };
        GameAudio?.playOpeningCue?.();
    }

    function checkCaroWin(board, r, c, who) {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of dirs) {
            const cells = [[r, c]];
            for (const sign of [1, -1]) {
                let nr = r + dr * sign;
                let nc = c + dc * sign;
                while (nr >= 0 && nr < CARO_SIZE && nc >= 0 && nc < CARO_SIZE && board[nr][nc] === who) {
                    cells.push([nr, nc]);
                    nr += dr * sign;
                    nc += dc * sign;
                }
            }
            if (cells.length >= 5) return cells;
        }
        return null;
    }

    function evalCaroCellFor(board, r, c, who) {
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
        let total = 0;
        let openThrees = 0;
        for (const [dr, dc] of dirs) {
            let count = 1;
            let openEnds = 0;
            for (const sign of [1, -1]) {
                let nr = r + dr * sign;
                let nc = c + dc * sign;
                while (nr >= 0 && nr < CARO_SIZE && nc >= 0 && nc < CARO_SIZE && board[nr][nc] === who) {
                    count++;
                    nr += dr * sign;
                    nc += dc * sign;
                }
                if (nr >= 0 && nr < CARO_SIZE && nc >= 0 && nc < CARO_SIZE && board[nr][nc] === 0) {
                    openEnds++;
                }
            }
            if (count >= 5) total += 1000000;
            else if (count === 4 && openEnds === 2) total += 95000;
            else if (count === 4 && openEnds === 1) total += 14000;
            else if (count === 3 && openEnds === 2) { total += 6500; openThrees++; }
            else if (count === 3 && openEnds === 1) total += 750;
            else if (count === 2 && openEnds === 2) total += 340;
            else if (count === 2 && openEnds === 1) total += 65;
            else if (count === 1 && openEnds === 2) total += 18;
        }
        if (openThrees >= 2) total += 30000; // tạo thế đôi cực mạnh
        return total;
    }

    function pickCaroAiMove(board, level) {
        const candidates = [];
        for (let r = 0; r < CARO_SIZE; r++) {
            for (let c = 0; c < CARO_SIZE; c++) {
                if (board[r][c] !== 0) continue;
                // Chỉ xét các ô gần quân đã đánh (bán kính 2) để AI tự nhiên & siêu nhanh
                let near = false;
                for (let dr = -2; dr <= 2 && !near; dr++) {
                    for (let dc = -2; dc <= 2; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < CARO_SIZE && nc >= 0 && nc < CARO_SIZE && board[nr][nc] !== 0) {
                            near = true;
                            break;
                        }
                    }
                }
                if (!near) continue;
                const atk = evalCaroCellFor(board, r, c, 2);
                const def = evalCaroCellFor(board, r, c, 1);
                const centerBias = 10 - (Math.abs(r - 5) + Math.abs(c - 5));
                let score = 0;
                if (level === 1) {
                    score = atk * 0.9 + def * 0.72 + centerBias + Math.random() * 1400;
                } else if (level === 2) {
                    score = atk * 1.05 + def * 0.98 + centerBias + Math.random() * 240;
                } else {
                    // Cấp Khó: ưu tiên tuyệt đối thắng ngay -> chặn 4 -> tạo thế đôi -> chặn 3 mở
                    score = atk * 1.15 + def * 1.06 + centerBias + Math.random() * 25;
                }
                candidates.push({ r, c, score });
            }
        }
        if (!candidates.length) return { r: 5, c: 5 };
        candidates.sort((a, b) => b.score - a.score);
        if (level === 1 && candidates.length > 2 && Math.random() < 0.22 && candidates[0].score < 50000) {
            return candidates[1 + Math.floor(Math.random() * Math.min(2, candidates.length - 1))];
        }
        return candidates[0];
    }

    function placeCaroMove(r, c, who) {
        if (!caro || caro.phase !== 'playing') return false;
        if (r < 0 || r >= CARO_SIZE || c < 0 || c >= CARO_SIZE) return false;
        if (caro.board[r][c] !== 0) return false;

        caro.board[r][c] = who;
        caro.moves += 1;
        if (who === 1) caro.lastPlayerMove = [r, c];
        else caro.lastAiMove = [r, c];
        GameAudio?.playClick?.();

        const winLine = checkCaroWin(caro.board, r, c, who);
        if (winLine) {
            caro.winLine = winLine;
            finishCaroMatch(who);
            return true;
        }
        if (caro.moves >= CARO_SIZE * CARO_SIZE) {
            finishCaroMatch(0);
            return true;
        }

        if (who === 1) {
            caro.turn = 2;
            caro.aiThinkTimer = 26;
            caro.speech = caro.opp.lines[1 + (caro.moves % (caro.opp.lines.length - 1))];
        } else {
            caro.turn = 1;
        }
        return true;
    }

    function finishCaroMatch(winner) {
        if (!caro) return;
        caro.phase = 'finished';
        caro.winner = winner;
        const opp = caro.opp;
        playerStats.energy = Math.max(0, playerStats.energy - opp.energy);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 25 / 60);

        if (winner === 1) {
            state.caroWins += 1;
            caro.speech = 'Tuyệt vời! Cháu đánh cờ sắc bén thật sự!';
            grantNpcFriendship(opp.id, opp.friendship);
            if (state.caroRewardDay !== playerStats.day) {
                state.caroRewardDay = playerStats.day;
                caro.rewardMoney = opp.prize;
                caro.rewardGiven = true;
                grantCashAndRep(opp.prize, opp.rep);
                if (opp.level >= 2) window.GameMinigames?.grantInspirationBuff?.(`Thắng Cờ Ca-rô ${opp.name}`);
                GameAudio?.playUnlock?.();
            } else {
                caro.rewardMoney = 0;
                caro.rewardGiven = false;
                GameAudio?.playCoin?.();
            }
        } else if (winner === 0) {
            caro.speech = 'Hòa cờ! Trận này ngang tài ngang sức quá!';
            grantNpcFriendship(opp.id, Math.round(opp.friendship * 0.5));
            GameAudio?.playCoin?.();
        } else {
            caro.speech = 'Haha! Lần sau nhớ để ý đường chéo nhé cháu!';
            grantNpcFriendship(opp.id, 10);
            GameAudio?.playError?.();
        }
    }

    function updateCaro(stepDt) {
        if (!caro || caro.phase !== 'playing') return;
        if (caro.turn === 2) {
            caro.aiThinkTimer -= stepDt;
            if (caro.aiThinkTimer <= 0) {
                const mv = pickCaroAiMove(caro.board, caro.opp.level);
                placeCaroMove(mv.r, mv.c, 2);
            }
        }
    }

    function drawCaroModal() {
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(14, 16, 22, 0.85)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: '♟️ CỜ CA-RÔ TRÀ ĐÁ 5AM · ĐẤU TRÍ 11×11 CÙNG ĐỐI THỦ',
            titleSize: 16.5,
            closeButton: true
        });

        if (caro.phase === 'select') {
            pOutlinedRect(ctx, 96, 108, 808, 34, '#f6ead1');
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(`🎯 Luật chơi: Nối đủ 5 quân X liên tiếp (ngang / dọc / chéo) trước đối thủ!  ·  🏆 Tổng trận thắng: ${state.caroWins}`, 112, 130);

            const sel = caro.selectedIdx ?? selectedCaroIdx;
            CARO_OPPONENTS.forEach((opp, i) => {
                const cx = 96 + i * 274;
                const cy = 158;
                const cw = 260;
                const ch = 312;
                const isSel = i === sel;
                pOutlinedRect(ctx, cx, cy, cw, ch, isSel ? '#fff2cc' : '#fcf5e6');
                if (isSel) {
                    ctx.strokeStyle = '#d35400';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 3, ch - 3);
                }

                // Header + độ khó
                pRect(ctx, cx + 4, cy + 4, cw - 8, 34, '#3e2723');
                ctx.textAlign = 'left';
                ctx.fillStyle = '#f9e79f';
                ctx.font = "bold 14px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.name, cx + 14, cy + 26);

                pOutlinedRect(ctx, cx + cw - 92, cy + 10, 82, 22, opp.diffColor);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.diff, cx + cw - 51, cy + 25);

                // Avatar đối thủ
                pOutlinedRect(ctx, cx + 88, cy + 50, 84, 78, '#efe1c4');
                if (typeof drawBitmapCharacter === 'function') {
                    drawBitmapCharacter(cx + 112, cy + 62, opp.cfg, 'down', 0, false, 1.5, false);
                }

                ctx.textAlign = 'center';
                ctx.fillStyle = '#6c584c';
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.title, cx + cw / 2, cy + 148);

                // Mô tả (wrap 2 dòng ngắn)
                ctx.fillStyle = '#4a3a35';
                ctx.font = "12px 'Chakra Petch', sans-serif";
                const words = opp.desc.split(' ');
                let ln1 = '', ln2 = '';
                words.forEach((w) => {
                    if ((ln1 + ' ' + w).length <= 30) ln1 = (ln1 ? ln1 + ' ' : '') + w;
                    else ln2 = (ln2 ? ln2 + ' ' : '') + w;
                });
                ctx.fillText(ln1, cx + cw / 2, cy + 174, cw - 20);
                ctx.fillText(ln2, cx + cw / 2, cy + 192, cw - 20);

                // Phần thưởng
                pOutlinedRect(ctx, cx + 14, cy + 210, cw - 28, 56, '#f2e4c9');
                ctx.fillStyle = '#1e8449';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`💰 Thắng: ${fmtMoney(opp.prize)}`, cx + cw / 2, cy + 232);
                ctx.fillStyle = '#b9770e';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`❤️ +${opp.friendship} Tim · ⭐ +${opp.rep} Uy tín · -${opp.energy}⚡`, cx + cw / 2, cy + 254);

                pOutlinedRect(ctx, cx + 22, cy + 276, cw - 44, 26, isSel ? '#d35400' : '#bda583');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(isSel ? '▶ ĐANG CHỌN' : 'NHẤP ĐỂ CHỌN', cx + cw / 2, cy + 293);
            });

            const selOpp = CARO_OPPONENTS[sel] || CARO_OPPONENTS[0];
            pOutlinedRect(ctx, 96, 490, 584, 52, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`♟️ THÁCH ĐẤU ${selOpp.name.toUpperCase()} (${selOpp.diff}) [ENTER / E]`, 388, 522);

            pOutlinedRect(ctx, 696, 490, 208, 52, '#c84b31');
            ctx.fillText('🚪 THOÁT [Q]', 800, 522);
            return;
        }

        // Bàn cờ 11x11 (trái)
        const bx = 104, by = 114, cell = 38;
        const boardPx = CARO_SIZE * cell; // 418px
        pOutlinedRect(ctx, bx - 6, by - 6, boardPx + 12, boardPx + 12, '#c89b63');
        pRect(ctx, bx, by, boardPx, boardPx, '#f3d8a7');

        // Highlight ô đường thắng
        if (caro.winLine) {
            for (const [wr, wc] of caro.winLine) {
                pRect(ctx, bx + wc * cell + 1, by + wr * cell + 1, cell - 2, cell - 2, 'rgba(241, 196, 15, 0.55)');
            }
        }
        // Highlight nước vừa đi
        if (caro.lastAiMove) {
            const [ar, ac] = caro.lastAiMove;
            pRect(ctx, bx + ac * cell + 2, by + ar * cell + 2, cell - 4, cell - 4, 'rgba(52, 152, 219, 0.25)');
        }
        if (caro.lastPlayerMove) {
            const [pr, pc] = caro.lastPlayerMove;
            pRect(ctx, bx + pc * cell + 2, by + pr * cell + 2, cell - 4, cell - 4, 'rgba(231, 76, 60, 0.2)');
        }

        // Lưới ô vuông
        ctx.strokeStyle = '#8b653c';
        ctx.lineWidth = 1;
        for (let i = 0; i <= CARO_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(bx + i * cell, by);
            ctx.lineTo(bx + i * cell, by + boardPx);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(bx, by + i * cell);
            ctx.lineTo(bx + boardPx, by + i * cell);
            ctx.stroke();
        }

        // Con trỏ bàn phím
        if (caro.phase === 'playing' && caro.turn === 1) {
            ctx.strokeStyle = '#d35400';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(bx + caro.cursorC * cell + 3, by + caro.cursorR * cell + 3, cell - 6, cell - 6);
        }

        // Vẽ quân X (Bạn) & O (Đối thủ)
        for (let r = 0; r < CARO_SIZE; r++) {
            for (let c = 0; c < CARO_SIZE; c++) {
                const v = caro.board[r][c];
                if (!v) continue;
                const cx = bx + c * cell + cell / 2;
                const cy = by + r * cell + cell / 2;
                if (v === 1) {
                    ctx.strokeStyle = '#c0392b';
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.moveTo(cx - 10, cy - 10);
                    ctx.lineTo(cx + 10, cy + 10);
                    ctx.moveTo(cx + 10, cy - 10);
                    ctx.lineTo(cx - 10, cy + 10);
                    ctx.stroke();
                } else {
                    ctx.strokeStyle = '#1f618d';
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        }

        // Panel thông tin bên phải
        const px = 542, py = 114, pw = 362;
        pOutlinedRect(ctx, px, py, pw, 166, '#f6ead1');
        pOutlinedRect(ctx, px + 14, py + 16, 76, 76, '#efe1c4');
        if (typeof drawBitmapCharacter === 'function') {
            drawBitmapCharacter(px + 34, py + 28, caro.opp.cfg, 'down', 0, false, 1.45, false);
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 16px 'Chakra Petch', sans-serif";
        ctx.fillText(caro.opp.name, px + 104, py + 38);
        pOutlinedRect(ctx, px + 104, py + 48, 86, 20, caro.opp.diffColor);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 11px 'Chakra Petch', sans-serif";
        ctx.fillText(caro.opp.diff, px + 147, py + 62);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1f618d';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('Quân O (Xanh)', px + 200, py + 62);

        ctx.fillStyle = '#5c4033';
        ctx.font = "12px 'Chakra Petch', sans-serif";
        ctx.fillText(`Bạn: Quân X (Đỏ)  ·  Tổng nước: ${caro.moves}`, px + 104, py + 88);

        // Bong bóng thoại đối thủ
        pOutlinedRect(ctx, px + 14, py + 104, pw - 28, 48, '#ffffff');
        ctx.fillStyle = '#4a3a35';
        ctx.font = "italic 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`"${caro.speech}"`, px + 24, py + 132, pw - 48);

        // Trạng thái lượt hoặc Kết quả
        if (caro.phase === 'playing') {
            const isPlayerTurn = caro.turn === 1;
            pOutlinedRect(ctx, px, py + 180, pw, 54, isPlayerTurn ? '#d4efdf' : '#d6eaf8');
            ctx.textAlign = 'center';
            ctx.fillStyle = isPlayerTurn ? '#1e8449' : '#1b4f72';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(
                isPlayerTurn ? '▶ LƯỢT BẠN (ĐÁNH QUÂN X)' : `🤖 ${caro.opp.name.toUpperCase()} ĐANG SUY NGHĨ...`,
                px + pw / 2, py + 213
            );

            pOutlinedRect(ctx, px, py + 248, pw, 94, '#fcf5e6');
            ctx.fillStyle = '#5c4033';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText('📌 Hướng dẫn điều khiển:', px + pw / 2, py + 274);
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText('• Click / Chạm trực tiếp vào ô trống để đánh', px + pw / 2, py + 298);
            ctx.fillText('• Hoặc dùng [WASD / Mũi tên] + [SPACE / ENTER]', px + pw / 2, py + 320);
        } else {
            const winTitle = caro.winner === 1
                ? '🏆 BẠN ĐÃ CHIẾN THẮNG!'
                : (caro.winner === 0 ? '🤝 VÁN CỜ HÒA!' : `😤 ${caro.opp.name.toUpperCase()} THẮNG VÁN NÀY!`);
            pOutlinedRect(ctx, px, py + 180, pw, 162, caro.winner === 1 ? '#fef9e7' : '#fdedec');
            ctx.textAlign = 'center';
            ctx.fillStyle = caro.winner === 1 ? '#b9770e' : '#c0392b';
            ctx.font = "bold 18px 'Chakra Petch', sans-serif";
            ctx.fillText(winTitle, px + pw / 2, py + 214);

            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            if (caro.winner === 1) {
                ctx.fillText(
                    caro.rewardGiven
                        ? `💰 Thưởng hôm nay: +${fmtMoney(caro.rewardMoney)} & +${caro.opp.rep}⭐ Uy tín`
                        : '✅ Đã nhận thưởng tiền Cờ Ca-rô hôm nay rồi!',
                    px + pw / 2, py + 250, pw - 20
                );
                ctx.fillStyle = '#1e8449';
                ctx.fillText(`❤️ +${caro.opp.friendship} Tim cùng ${caro.opp.name}${caro.opp.level >= 2 && caro.rewardGiven ? ' · ✨ Cảm Hứng' : ''}`, px + pw / 2, py + 278, pw - 20);
            } else {
                ctx.fillText(`❤️ Giao lưu +${caro.winner === 0 ? Math.round(caro.opp.friendship * 0.5) : 10} Tim cùng ${caro.opp.name}`, px + pw / 2, py + 258, pw - 20);
                ctx.fillStyle = '#5c4033';
                ctx.fillText('Nhấn [E] để phục thù ngay ván mới!', px + pw / 2, py + 290);
            }
            ctx.fillStyle = '#7f8c8d';
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(`Tổng số ván Ca-rô đã thắng: ${state.caroWins}`, px + pw / 2, py + 322);
        }

        // 3 Nút bên phải dưới
        pOutlinedRect(ctx, px, 474, 174, 52, '#4f8a46');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText('🔄 Ván Mới [E]', px + 87, 505);

        pOutlinedRect(ctx, px + 188, 474, 174, 52, '#2e86c1');
        ctx.fillText('👥 Đổi Đối Thủ [M]', px + 275, 505);

        pOutlinedRect(ctx, 104, 544, 418, 34, '#c84b31');
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText('🚪 RỜI BÀN CỜ [Q]', 313, 566);
    }

    function handleCaroClick(mx, my) {
        if (!caro) return true;
        if (mx >= 888 && mx <= 918 && my >= 62 && my <= 90) {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (caro.phase === 'select') {
            for (let i = 0; i < CARO_OPPONENTS.length; i++) {
                const cx = 96 + i * 274;
                if (mx >= cx && mx <= cx + 260 && my >= 158 && my <= 470) {
                    if (caro.selectedIdx === i) launchCaroMatch(CARO_OPPONENTS[i]);
                    else {
                        caro.selectedIdx = i;
                        selectedCaroIdx = i;
                        GameAudio?.playClick?.();
                    }
                    return true;
                }
            }
            if (mx >= 96 && mx <= 680 && my >= 490 && my <= 542) {
                launchCaroMatch(CARO_OPPONENTS[caro.selectedIdx ?? selectedCaroIdx]);
                return true;
            }
            if (mx >= 696 && mx <= 904 && my >= 490 && my <= 542) {
                closeActive();
                GameAudio?.playModalClose?.();
                return true;
            }
            return true;
        }

        // Nút thoát / ván mới / đổi đối thủ
        if (mx >= 104 && mx <= 522 && my >= 544 && my <= 578) {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (mx >= 542 && mx <= 716 && my >= 474 && my <= 526) {
            launchCaroMatch(caro.opp);
            return true;
        }
        if (mx >= 730 && mx <= 904 && my >= 474 && my <= 526) {
            caro = { phase: 'select', selectedIdx: selectedCaroIdx };
            GameAudio?.playClick?.();
            return true;
        }

        // Click trực tiếp ô bàn cờ
        const bx = 104, by = 114, cell = 38;
        if (caro.phase === 'playing' && caro.turn === 1 &&
            mx >= bx && mx < bx + CARO_SIZE * cell && my >= by && my < by + CARO_SIZE * cell) {
            const c = Math.floor((mx - bx) / cell);
            const r = Math.floor((my - by) / cell);
            caro.cursorR = r;
            caro.cursorC = c;
            placeCaroMove(r, c, 1);
            return true;
        }
        return true;
    }

    function handleCaroKeyDown(e) {
        const low = e.key.toLowerCase();
        if (caro.phase === 'select') {
            if (!e.repeat) {
                let idx = caro.selectedIdx ?? selectedCaroIdx;
                if (low === 'a' || e.key === 'ArrowLeft') idx = (idx + 2) % 3;
                else if (low === 'd' || e.key === 'ArrowRight') idx = (idx + 1) % 3;
                else if (e.key === '1' || e.key === '2' || e.key === '3') idx = Number(e.key) - 1;
                else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    launchCaroMatch(CARO_OPPONENTS[idx]);
                    return true;
                } else return true;
                caro.selectedIdx = idx;
                selectedCaroIdx = idx;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (caro.phase === 'finished') {
            if (!e.repeat && (low === 'e' || e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                launchCaroMatch(caro.opp);
            } else if (!e.repeat && low === 'm') {
                caro = { phase: 'select', selectedIdx: selectedCaroIdx };
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (!e.repeat) {
            if (low === 'w' || e.key === 'ArrowUp') caro.cursorR = Math.max(0, caro.cursorR - 1);
            else if (low === 's' || e.key === 'ArrowDown') caro.cursorR = Math.min(CARO_SIZE - 1, caro.cursorR + 1);
            else if (low === 'a' || e.key === 'ArrowLeft') caro.cursorC = Math.max(0, caro.cursorC - 1);
            else if (low === 'd' || e.key === 'ArrowRight') caro.cursorC = Math.min(CARO_SIZE - 1, caro.cursorC + 1);
            else if (low === 'm') { caro = { phase: 'select', selectedIdx: selectedCaroIdx }; GameAudio?.playClick?.(); }
            else if ((e.key === ' ' || e.key === 'Enter' || low === 'e') && caro.turn === 1) {
                e.preventDefault();
                placeCaroMove(caro.cursorR, caro.cursorC, 1);
            }
        }
        return true;
    }

    // =========================================================================
    // 2. RANG CÀ PHÊ THỦ CÔNG ĐỐI KHÁNG (VS 3 NGHỆ NHÂN RANG AI)
    // =========================================================================
    const ROAST_OPPONENTS = [
        {
            id: 'be_ut', name: 'Bé Út (Robusta)', beanName: 'Robusta Hẻm 54',
            diff: 'DỄ', diffColor: '#27ae60', duration: 20, energy: 8,
            prize: 140000, coffeeBonus: 2, rep: 1, friendship: 25,
            aiAccuracy: 0.68, aiSweetBias: 0.72,
            desc: 'Rang Robusta thơm bùi, lửa đều nhẹ tay — rất hợp luyện tay nghề.',
            cfg: makeRiderCfg(1, '#e5a93c', '#b88225', '#3d352e', 'none')
        },
        {
            id: 'anh_hung', name: 'Anh Hưng (Culi)', beanName: 'Culi Đậm Vị Sài Gòn',
            diff: 'TRUNG BÌNH', diffColor: '#d35400', duration: 22, energy: 9,
            prize: 250000, coffeeBonus: 3, rep: 1, friendship: 35,
            aiAccuracy: 0.80, aiSweetBias: 0.82,
            desc: 'Vùng nhiệt chuyển nhanh hơn ở giai đoạn Nổ Hạt — nhớ đảo hạt liên tục!',
            cfg: makeRiderCfg(0, '#3b78b8', '#285585', '#2e3830', 'cap')
        },
        {
            id: 'thao_nhi', name: 'Thảo Nhi (Arabica)', beanName: 'Arabica Cầu Đất Đà Lạt',
            diff: 'KHÓ', diffColor: '#c0392b', duration: 24, energy: 10,
            prize: 380000, coffeeBonus: 4, rep: 2, friendship: 45,
            aiAccuracy: 0.89, aiSweetBias: 0.90,
            desc: 'Nghệ nhân rang Đà Lạt cực chuẩn nhiệt! Phải giữ lửa mượt & xả khay đúng 92-98%.',
            cfg: makeRiderCfg(1, '#d97248', '#a84f2c', '#4a3525', 'none')
        }
    ];

    let roast = null;
    let roastHoldFire = false;
    let roastFirePointerId = null;
    let selectedRoastIdx = 0;

    function startRoastGame() {
        if (typeof closeAllModals === 'function') closeAllModals();
        activeGame = 'ROAST';
        roastHoldFire = false;
        roast = { phase: 'select', selectedIdx: selectedRoastIdx };
        GameAudio?.playClick?.();
    }

    function launchRoastMatch(opp) {
        if (!opp) opp = ROAST_OPPONENTS[0];
        if (playerStats.energy < opp.energy) {
            GameAudio?.playError?.();
            showToast(`⚡ Cần ít nhất ${opp.energy}⚡ để thi Rang Cà Phê cùng ${opp.name}!`);
            return;
        }
        const idx = ROAST_OPPONENTS.findIndex((o) => o.id === opp.id);
        if (idx >= 0) selectedRoastIdx = idx;
        roastHoldFire = false;

        // 18 hạt cà phê vẽ trong mỗi chảo
        const makeBeans = () => Array.from({ length: 18 }, (_, i) => ({
            angle: (i / 18) * Math.PI * 2 + Math.random() * 0.25,
            rad: 18 + (i % 3) * 19 + Math.random() * 8
        }));

        roast = {
            phase: 'countdown', // select -> countdown -> roasting -> finished
            selectedIdx: selectedRoastIdx,
            opp,
            countdown: 90,
            timeLeft: opp.duration,
            totalTime: opp.duration,
            // Người chơi
            pTemp: 32,       // 0..100
            pProgress: 0,    // 0..100 độ chín
            pEvenness: 100,  // 0..100 độ đều hạt (giảm dần nếu không đảo)
            pAroma: 0,       // điểm hương thơm tích lũy
            pBurn: 0,        // điểm cháy khét
            pDumped: false,
            pFinalScore: 0,
            pSpin: 0,
            pStirFlash: 0,
            pBeans: makeBeans(),
            // Đối thủ AI
            aTemp: 34,
            aProgress: 0,
            aEvenness: 96,
            aAroma: 0,
            aBurn: 0,
            aDumped: false,
            aFinalScore: 0,
            aSpin: 0,
            aBeans: makeBeans(),
            aNoise: 0,
            aNoiseTimer: 40,
            // Kết quả
            won: false,
            rewardMoney: 0,
            rewardGiven: false,
            coffeeAdded: 0,
            isNewBest: false
        };
        GameAudio?.playOpeningCue?.();
    }

    function getRoastSweetSpot(progress) {
        // 3 giai đoạn rang chuẩn: Sấy hạt -> First Crack -> Hậu hương Caramen
        if (progress < 35) return { min: 42, max: 62, stage: '1. Sấy Hạt (Nhiệt Dịu)' };
        if (progress < 75) return { min: 58, max: 78, stage: '2. Nổ Hạt · First Crack!' };
        return { min: 48, max: 68, stage: '3. Hậu Hương (Canh Xả Khay!)' };
    }

    function computeRoastScore(aroma, progress, burn) {
        // Độ chín vàng chuẩn là 88%..99%
        let maturityBonus = 0;
        if (progress >= 88 && progress <= 99) maturityBonus = 220;
        else if (progress >= 78 && progress <= 100) maturityBonus = 140;
        else maturityBonus = Math.round(progress * 1.1);
        return Math.max(0, Math.round(aroma + maturityBonus - burn * 2.2));
    }

    function stirPlayerRoast() {
        if (!roast || roast.phase !== 'roasting' || roast.pDumped) return;
        roast.pEvenness = Math.min(100, roast.pEvenness + 34);
        roast.pStirFlash = 16;
        roast.pSpin += 0.9;
        GameAudio?.playClick?.();
    }

    function dumpPlayerRoast() {
        if (!roast || roast.phase !== 'roasting' || roast.pDumped) return;
        if (roast.pProgress < 65) {
            GameAudio?.playError?.();
            showToast('🔥 Hạt còn sống (<65%), rang thêm chút nữa mới xả khay!');
            return;
        }
        roast.pDumped = true;
        roast.pFinalScore = computeRoastScore(roast.pAroma, roast.pProgress, roast.pBurn);
        GameAudio?.playFestivalHit?.(true);
        if (roast.aDumped) finishRoastMatch();
    }

    function finishRoastMatch() {
        if (!roast || roast.phase === 'finished') return;
        roast.phase = 'finished';
        roastHoldFire = false;
        const opp = roast.opp;

        if (!roast.pDumped) {
            roast.pDumped = true;
            roast.pFinalScore = computeRoastScore(roast.pAroma, roast.pProgress, roast.pBurn);
        }
        if (!roast.aDumped) {
            roast.aDumped = true;
            roast.aFinalScore = computeRoastScore(roast.aAroma, roast.aProgress, roast.aBurn);
        }

        playerStats.energy = Math.max(0, playerStats.energy - opp.energy);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 25 / 60);

        roast.won = roast.pFinalScore >= roast.aFinalScore;
        roast.isNewBest = roast.pFinalScore > state.roastBestScore;
        if (roast.isNewBest) state.roastBestScore = roast.pFinalScore;

        if (roast.won) {
            state.roastWins += 1;
            grantNpcFriendship(opp.id, opp.friendship);
            if (state.roastRewardDay !== playerStats.day) {
                state.roastRewardDay = playerStats.day;
                roast.rewardMoney = opp.prize;
                roast.coffeeAdded = opp.coffeeBonus;
                roast.rewardGiven = true;
                grantCashAndRep(opp.prize, opp.rep);
                if (typeof addInventory === 'function') addInventory('coffee', opp.coffeeBonus);
                window.GameMinigames?.grantInspirationBuff?.(`Thắng Thi Rang ${opp.beanName}`);
                GameAudio?.playUnlock?.();
            } else {
                roast.rewardMoney = 0;
                roast.coffeeAdded = 1;
                roast.rewardGiven = false;
                if (typeof addInventory === 'function') addInventory('coffee', 1);
                GameAudio?.playCoin?.();
            }
        } else {
            grantNpcFriendship(opp.id, 10);
            roast.coffeeAdded = 0;
            GameAudio?.playError?.();
        }
    }

    function updateRoast(stepDt) {
        if (!roast || roast.phase === 'select' || roast.phase === 'finished') return;
        const dtSec = (stepDt * 16.667) / 1000;

        if (roast.phase === 'countdown') {
            roast.countdown -= stepDt;
            if (roast.countdown <= 0) {
                roast.phase = 'roasting';
                GameAudio?.playFestivalHit?.(true);
            }
            return;
        }

        roast.timeLeft = Math.max(0, roast.timeLeft - dtSec);
        if (roast.pStirFlash > 0) roast.pStirFlash = Math.max(0, roast.pStirFlash - stepDt);

        // 1. Cập nhật chảo người chơi
        if (!roast.pDumped) {
            const heatDelta = roastHoldFire ? 38 * dtSec : -24 * dtSec;
            roast.pTemp = Math.max(10, Math.min(100, roast.pTemp + heatDelta));
            roast.pEvenness = Math.max(25, roast.pEvenness - (roast.pTemp > 50 ? 9.5 : 5.5) * dtSec);
            roast.pSpin += (0.04 + roast.pTemp * 0.0012) * stepDt;

            const sweet = getRoastSweetSpot(roast.pProgress);
            const cookRate = Math.max(1.2, (roast.pTemp / 100) * 8.4);
            roast.pProgress = Math.min(100, roast.pProgress + cookRate * dtSec);

            const evenMult = 0.55 + (roast.pEvenness / 100) * 0.45;
            if (roast.pTemp >= sweet.min && roast.pTemp <= sweet.max) {
                roast.pAroma += 34 * evenMult * dtSec;
            } else if (roast.pTemp > 84) {
                roast.pBurn += 26 * dtSec;
            } else if (roast.pTemp >= sweet.min - 10 && roast.pTemp <= sweet.max + 10) {
                roast.pAroma += 16 * evenMult * dtSec;
            }
            if (roast.pProgress >= 100) {
                // Quá chín nếu không xả kịp
                roast.pBurn += 20 * dtSec;
            }
        }

        // 2. Cập nhật chảo đối thủ AI song song
        if (!roast.aDumped) {
            const opp = roast.opp;
            roast.aNoiseTimer -= stepDt;
            if (roast.aNoiseTimer <= 0) {
                roast.aNoiseTimer = 32 + Math.random() * 44;
                roast.aNoise = (Math.random() - 0.5) * (1 - opp.aiAccuracy) * 48;
            }
            const aSweet = getRoastSweetSpot(roast.aProgress);
            const targetT = (aSweet.min + aSweet.max) / 2 + roast.aNoise;
            const aiHeat = roast.aTemp < targetT ? 32 * dtSec : -22 * dtSec;
            roast.aTemp = Math.max(12, Math.min(100, roast.aTemp + aiHeat));
            roast.aEvenness = Math.max(50, Math.min(100, 72 + opp.aiAccuracy * 26 + Math.sin(tickCount * 0.08) * 6));
            roast.aSpin += (0.045 + roast.aTemp * 0.0011) * stepDt;

            const aCookRate = Math.max(1.2, (roast.aTemp / 100) * 8.2);
            roast.aProgress = Math.min(100, roast.aProgress + aCookRate * dtSec);
            const aEvenMult = 0.55 + (roast.aEvenness / 100) * 0.45;
            if (roast.aTemp >= aSweet.min && roast.aTemp <= aSweet.max) {
                roast.aAroma += 33 * opp.aiSweetBias * aEvenMult * dtSec;
            } else if (roast.aTemp > 84) {
                roast.aBurn += 22 * dtSec;
            } else {
                roast.aAroma += 15 * aEvenMult * dtSec;
            }

            // AI tự xả khay ở độ chín lý tưởng (92..97%)
            if (roast.aProgress >= 91 + (opp.aiAccuracy * 6) || (roast.pDumped && roast.aProgress >= 86)) {
                roast.aDumped = true;
                roast.aFinalScore = computeRoastScore(roast.aAroma, roast.aProgress, roast.aBurn);
            }
        }

        if ((roast.pDumped && roast.aDumped) || roast.timeLeft <= 0) {
            finishRoastMatch();
        }
    }

    function getBeanColor(progress, burn) {
        if (burn > 45) return '#221512';
        if (progress < 25) return '#7d9a48';
        if (progress < 50) return '#c69c6d';
        if (progress < 78) return '#8b4d24';
        return '#522914';
    }

    function drawRoastPanCard(x, y, w, h, title, temp, progress, evenness, aroma, burn, spin, beans, dumped, isPlayer, stirFlash) {
        pOutlinedRect(ctx, x, y, w, h, isPlayer ? '#fff6e5' : '#f4ece2');
        pRect(ctx, x + 4, y + 4, w - 8, 30, isPlayer ? '#8b3a2b' : '#2c3e50');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText(title, x + 14, y + 24);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#f9e79f';
        const curScore = computeRoastScore(aroma, progress, burn);
        ctx.fillText(`Điểm: ${curScore}`, x + w - 14, y + 24);

        // Chảo rang tròn bên trái
        const panCx = x + 116, panCy = y + 146, panR = 72;
        // Ngọn lửa dưới chảo
        if (temp > 30 && !dumped) {
            const flameH = Math.round((temp / 100) * 26);
            pRect(ctx, panCx - 42, panCy + panR - 6, 84, flameH, temp > 82 ? '#e74c3c' : '#f39c12');
            pRect(ctx, panCx - 26, panCy + panR - 4, 52, Math.max(4, flameH - 6), '#f9e79f');
        }
        ctx.beginPath();
        ctx.arc(panCx, panCy, panR + 6, 0, Math.PI * 2);
        ctx.fillStyle = '#3b2b22';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(panCx, panCy, panR, 0, Math.PI * 2);
        ctx.fillStyle = stirFlash > 0 ? '#7d5a47' : '#574238';
        ctx.fill();

        // Vẽ 18 hạt cà phê đang đảo
        const beanCol = getBeanColor(progress, burn);
        for (const b of beans) {
            const ang = b.angle + spin;
            const bx = panCx + Math.cos(ang) * b.rad;
            const by = panCy + Math.sin(ang) * b.rad;
            pOutlinedRect(ctx, bx - 7, by - 5, 14, 10, beanCol);
            pRect(ctx, bx - 4, by - 1, 8, 2, 'rgba(255,255,255,0.22)');
        }

        if (dumped) {
            pOutlinedRect(ctx, panCx - 58, panCy - 18, 116, 36, '#1e8449');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText('✅ ĐÃ XẢ KHAY!', panCx, panCy + 5);
        }

        // Thanh Nhiệt Lò dọc (bên phải chảo)
        const gx = x + 224, gy = y + 52, gw = 28, gh = 176;
        pOutlinedRect(ctx, gx, gy, gw, gh, '#2c221e');
        const sweet = getRoastSweetSpot(progress);
        // Vùng đỏ quá nhiệt (>84)
        const redH = Math.round(((100 - 84) / 100) * (gh - 4));
        pRect(ctx, gx + 2, gy + 2, gw - 4, redH, 'rgba(231, 76, 60, 0.72)');
        // Vùng nhiệt vàng chuẩn (Sweet Spot)
        const sy1 = gy + 2 + Math.round(((100 - sweet.max) / 100) * (gh - 4));
        const sy2 = gy + 2 + Math.round(((100 - sweet.min) / 100) * (gh - 4));
        pRect(ctx, gx + 2, sy1, gw - 4, Math.max(8, sy2 - sy1), 'rgba(46, 204, 113, 0.85)');
        // Kim nhiệt độ hiện tại
        const markerY = gy + 2 + Math.round(((100 - temp) / 100) * (gh - 8));
        pOutlinedRect(ctx, gx - 4, markerY, gw + 8, 8, '#f9e79f');

        // Chỉ số bên cạnh thanh nhiệt
        const ix = x + 266;
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText(`🌡️ Nhiệt: ${Math.round(temp)}°`, ix, y + 66);
        ctx.fillStyle = progress >= 88 && progress <= 99 ? '#1e8449' : '#5c4033';
        ctx.fillText(`☕ Chín: ${Math.round(progress)}%`, ix, y + 92);
        pOutlinedRect(ctx, ix, y + 100, 112, 12, '#3b2b22');
        pRect(ctx, ix + 2, y + 102, Math.round((progress / 100) * 108), 8, progress >= 88 ? '#2ecc71' : '#e67e22');

        ctx.fillStyle = evenness < 55 ? '#c0392b' : '#2c3e50';
        ctx.fillText(`🥄 Đều hạt: ${Math.round(evenness)}%`, ix, y + 134);
        pOutlinedRect(ctx, ix, y + 142, 112, 12, '#3b2b22');
        pRect(ctx, ix + 2, y + 144, Math.round((evenness / 100) * 108), 8, evenness < 55 ? '#e74c3c' : '#3498db');

        ctx.fillStyle = '#b9770e';
        ctx.fillText(`✨ Hương: ${Math.round(aroma)}`, ix, y + 180);
        ctx.fillStyle = burn > 15 ? '#c0392b' : '#7f8c8d';
        ctx.fillText(`💨 Khét: -${Math.round(burn)}`, ix, y + 204);

        // Thanh giai đoạn dưới cùng của card
        pOutlinedRect(ctx, x + 12, y + h - 38, w - 24, 26, '#f6ead1');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c382c';
        ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
        ctx.fillText(sweet.stage, x + w / 2, y + h - 21);
    }

    function drawRoastModal() {
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(18, 12, 10, 0.86)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: '🔥 THI RANG CÀ PHÊ THỦ CÔNG · ĐỐI KHÁNG NGHỆ NHÂN',
            titleSize: 16.5,
            closeButton: true
        });

        if (roast.phase === 'select') {
            pOutlinedRect(ctx, 96, 108, 808, 34, '#f6ead1');
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(`🔥 Giữ nhiệt trong vùng xanh, đảo hạt đều tay & xả khay lúc chín 88–99% để thắng đối thủ! · 🏆 Thắng: ${state.roastWins}`, 110, 130);

            const sel = roast.selectedIdx ?? selectedRoastIdx;
            ROAST_OPPONENTS.forEach((opp, i) => {
                const cx = 96 + i * 274;
                const cy = 158;
                const cw = 260;
                const ch = 312;
                const isSel = i === sel;
                pOutlinedRect(ctx, cx, cy, cw, ch, isSel ? '#fff2cc' : '#fcf5e6');
                if (isSel) {
                    ctx.strokeStyle = '#c0392b';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 3, ch - 3);
                }
                pRect(ctx, cx + 4, cy + 4, cw - 8, 34, '#6e2c1e');
                ctx.textAlign = 'left';
                ctx.fillStyle = '#ffd580';
                ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.name, cx + 12, cy + 26);

                pOutlinedRect(ctx, cx + cw - 88, cy + 10, 78, 22, opp.diffColor);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10.5px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.diff, cx + cw - 49, cy + 25);

                pOutlinedRect(ctx, cx + 88, cy + 50, 84, 78, '#efe1c4');
                if (typeof drawBitmapCharacter === 'function') {
                    drawBitmapCharacter(cx + 112, cy + 62, opp.cfg, 'down', 0, false, 1.5, false);
                }

                ctx.textAlign = 'center';
                ctx.fillStyle = '#8b3a2b';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`☕ Hạt: ${opp.beanName}`, cx + cw / 2, cy + 148);

                ctx.fillStyle = '#4a3a35';
                ctx.font = "12px 'Chakra Petch', sans-serif";
                const words = opp.desc.split(' ');
                let ln1 = '', ln2 = '';
                words.forEach((w) => {
                    if ((ln1 + ' ' + w).length <= 31) ln1 = (ln1 ? ln1 + ' ' : '') + w;
                    else ln2 = (ln2 ? ln2 + ' ' : '') + w;
                });
                ctx.fillText(ln1, cx + cw / 2, cy + 174, cw - 20);
                ctx.fillText(ln2, cx + cw / 2, cy + 192, cw - 20);

                pOutlinedRect(ctx, cx + 14, cy + 210, cw - 28, 56, '#f2e4c9');
                ctx.fillStyle = '#1e8449';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`💰 ${fmtMoney(opp.prize)} + ☕ +${opp.coffeeBonus} Cà Phê`, cx + cw / 2, cy + 232);
                ctx.fillStyle = '#b9770e';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`⏱️ ${opp.duration}s · ❤️ +${opp.friendship} Tim · -${opp.energy}⚡`, cx + cw / 2, cy + 254);

                pOutlinedRect(ctx, cx + 22, cy + 276, cw - 44, 26, isSel ? '#c0392b' : '#bda583');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(isSel ? '▶ ĐANG CHỌN' : 'NHẤP ĐỂ CHỌN', cx + cw / 2, cy + 293);
            });

            const selOpp = ROAST_OPPONENTS[sel] || ROAST_OPPONENTS[0];
            pOutlinedRect(ctx, 96, 490, 584, 52, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`🔥 THI RANG VỚI ${selOpp.name.toUpperCase()} [ENTER / E]`, 388, 522);

            pOutlinedRect(ctx, 696, 490, 208, 52, '#c84b31');
            ctx.fillText('🚪 THOÁT [Q]', 800, 522);
            return;
        }

        // HUD trên cùng
        pOutlinedRect(ctx, 96, 106, 808, 32, '#f6ead1');
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`☕ Hạt thi đấu: ${roast.opp.beanName}   ·   ⏱️ Còn lại: ${roast.timeLeft.toFixed(1)}s`, 112, 127);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#8b3a2b';
        ctx.fillText('Mẹo: Giữ [SPACE] tăng lửa · [E] Đảo hạt · [ENTER] Xả khay lúc 88–99%!', 890, 127);

        // 2 Chảo đối kháng song song
        drawRoastPanCard(
            96, 146, 396, 320, `🔥 CHẢO CỦA BẠN (${getPlayerDisplayName()})`,
            roast.pTemp, roast.pProgress, roast.pEvenness, roast.pAroma, roast.pBurn,
            roast.pSpin, roast.pBeans, roast.pDumped, true, roast.pStirFlash
        );
        drawRoastPanCard(
            508, 146, 396, 320, `🤖 ĐỐI THỦ: ${roast.opp.name.toUpperCase()}`,
            roast.aTemp, roast.aProgress, roast.aEvenness, roast.aAroma, roast.aBurn,
            roast.aSpin, roast.aBeans, roast.aDumped, false, 0
        );

        // Đếm ngược hoặc Kết quả
        if (roast.phase === 'countdown') {
            pOutlinedRect(ctx, 320, 266, 360, 74, 'rgba(255, 246, 229, 0.96)');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#c0392b';
            ctx.font = "bold 24px 'Chakra Petch', sans-serif";
            const sec = Math.ceil(roast.countdown / 60);
            ctx.fillText(sec > 0 ? `🔥 CHUẨN BỊ BẬT BẾP: ${sec}` : 'BẮT ĐẦU RANG!', 500, 312);
        } else if (roast.phase === 'finished') {
            pOutlinedRect(ctx, 180, 160, 640, 286, 'rgba(255, 246, 229, 0.98)');
            ctx.textAlign = 'center';
            ctx.fillStyle = roast.won ? '#1e8449' : '#c0392b';
            ctx.font = "bold 22px 'Chakra Petch', sans-serif";
            ctx.fillText(
                roast.won ? '🏆 MẺ RANG CỦA BẠN CHIẾN THẮNG!' : `🔥 ${roast.opp.name.toUpperCase()} RANG CHUẨN HƠN!`,
                500, 200
            );

            pOutlinedRect(ctx, 214, 218, 272, 68, '#fef5d9');
            pOutlinedRect(ctx, 514, 218, 272, 68, '#ebf2f7');
            ctx.fillStyle = '#8b3a2b';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText(`⭐ BẠN: ${roast.pFinalScore} điểm`, 350, 246);
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(`Chín ${Math.round(roast.pProgress)}% · Khét -${Math.round(roast.pBurn)}`, 350, 270);

            ctx.fillStyle = '#2c3e50';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText(`🤖 ${roast.opp.name}: ${roast.aFinalScore} điểm`, 650, 246);
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(`Chín ${Math.round(roast.aProgress)}% · Khét -${Math.round(roast.aBurn)}`, 650, 270);

            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            const msg = roast.won
                ? (roast.rewardGiven
                    ? `💰 +${fmtMoney(roast.rewardMoney)} · ☕ +${roast.coffeeAdded} Hạt Cà Phê · ✨ Buff Cảm Hứng (+12% giá)`
                    : `☕ +1 Hạt Cà Phê thưởng luyện tay nghề · ❤️ +${roast.opp.friendship} Tim!`)
                : `❤️ Giao lưu +10 Tim · Thử giữ lửa sát vùng xanh và xả khay lúc 90-98% nhé!`;
            ctx.fillText(msg, 500, 322, 600);

            ctx.fillStyle = '#5c4033';
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`🏆 Kỷ lục điểm rang: ${state.roastBestScore} ${roast.isNewBest ? '(MỚI!)' : ''}   ·   Tổng thắng: ${state.roastWins}`, 500, 350);

            pOutlinedRect(ctx, 200, 384, 190, 42, '#4f8a46');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('🔄 Rang Lại [E]', 295, 410);

            pOutlinedRect(ctx, 405, 384, 190, 42, '#2e86c1');
            ctx.fillText('👥 Đổi Đối Thủ [M]', 500, 410);

            pOutlinedRect(ctx, 610, 384, 190, 42, '#c84b31');
            ctx.fillText('🚪 Thoát [Q]', 705, 410);
        }

        // Thanh điều khiển phía dưới
        pOutlinedRect(ctx, 96, 480, 250, 52, roastHoldFire ? '#e74c3c' : '#e67e22');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
        ctx.fillText('🔥 GIỮ TĂNG LỬA [SPACE]', 221, 511);

        pOutlinedRect(ctx, 360, 480, 174, 52, '#2980b9');
        ctx.fillText('🥄 ĐẢO HẠT [E]', 447, 511);

        const readyDump = roast.pProgress >= 82 && !roast.pDumped;
        pOutlinedRect(ctx, 548, 480, 194, 52, readyDump ? '#27ae60' : '#7f8c8d');
        ctx.fillText('✅ XẢ KHAY [ENTER]', 645, 511);

        pOutlinedRect(ctx, 756, 480, 148, 52, '#c84b31');
        ctx.fillText('THOÁT [Q]', 830, 511);
    }

    function handleRoastPointerDown(mx, my, pointerId) {
        if (!roast || roast.phase !== 'roasting') return false;
        // Giữ nút 🔥 GIỮ TĂNG LỬA hoặc giữ trực tiếp lên chảo rang của bạn (hỗ trợ đa điểm!)
        if ((mx >= 96 && mx <= 346 && my >= 480 && my <= 532) ||
            (mx >= 96 && mx <= 492 && my >= 146 && my <= 466)) {
            roastHoldFire = true;
            roastFirePointerId = pointerId ?? 'mouse';
            return true;
        }
        // Đa điểm: bấm Đảo hạt / Xả khay bằng ngón tay khác mà KHÔNG bị nhả lửa!
        if (mx >= 360 && mx <= 534 && my >= 480 && my <= 532) {
            stirPlayerRoast();
            return true;
        }
        if (mx >= 548 && mx <= 742 && my >= 480 && my <= 532) {
            dumpPlayerRoast();
            return true;
        }
        return false;
    }

    function handleRoastClick(mx, my) {
        if (!roast) return true;
        if (mx >= 888 && mx <= 918 && my >= 62 && my <= 90) {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (roast.phase === 'select') {
            for (let i = 0; i < ROAST_OPPONENTS.length; i++) {
                const cx = 96 + i * 274;
                if (mx >= cx && mx <= cx + 260 && my >= 158 && my <= 470) {
                    if (roast.selectedIdx === i) launchRoastMatch(ROAST_OPPONENTS[i]);
                    else {
                        roast.selectedIdx = i;
                        selectedRoastIdx = i;
                        GameAudio?.playClick?.();
                    }
                    return true;
                }
            }
            if (mx >= 96 && mx <= 680 && my >= 490 && my <= 542) {
                launchRoastMatch(ROAST_OPPONENTS[roast.selectedIdx ?? selectedRoastIdx]);
                return true;
            }
            if (mx >= 696 && mx <= 904 && my >= 490 && my <= 542) {
                closeActive();
                GameAudio?.playModalClose?.();
                return true;
            }
            return true;
        }
        if (mx >= 756 && mx <= 904 && my >= 480 && my <= 532) {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (roast.phase === 'finished') {
            if (mx >= 200 && mx <= 390 && my >= 384 && my <= 426) { launchRoastMatch(roast.opp); return true; }
            if (mx >= 405 && mx <= 595 && my >= 384 && my <= 426) { roast = { phase: 'select', selectedIdx: selectedRoastIdx }; GameAudio?.playClick?.(); return true; }
            if (mx >= 610 && mx <= 800 && my >= 384 && my <= 426) { closeActive(); GameAudio?.playModalClose?.(); return true; }
            return true;
        }
        // Đảo hạt / Xả khay / Giữ lửa khi đang rang đã xử lý đa điểm ở pointerdown
        return true;
    }

    function handleRoastKeyDown(e) {
        const low = e.key.toLowerCase();
        if (roast.phase === 'select') {
            if (!e.repeat) {
                let idx = roast.selectedIdx ?? selectedRoastIdx;
                if (low === 'a' || e.key === 'ArrowLeft') idx = (idx + 2) % 3;
                else if (low === 'd' || e.key === 'ArrowRight') idx = (idx + 1) % 3;
                else if (e.key === '1' || e.key === '2' || e.key === '3') idx = Number(e.key) - 1;
                else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    launchRoastMatch(ROAST_OPPONENTS[idx]);
                    return true;
                } else return true;
                roast.selectedIdx = idx;
                selectedRoastIdx = idx;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (roast.phase === 'finished') {
            if (!e.repeat && (low === 'e' || e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                launchRoastMatch(roast.opp);
            } else if (!e.repeat && low === 'm') {
                roast = { phase: 'select', selectedIdx: selectedRoastIdx };
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (e.key === ' ' || low === 'w' || e.key === 'ArrowUp') {
            e.preventDefault();
            roastHoldFire = true;
        } else if (!e.repeat && (low === 'e' || low === 'd' || e.key === 'ArrowRight')) {
            stirPlayerRoast();
        } else if (!e.repeat && e.key === 'Enter') {
            e.preventDefault();
            dumpPlayerRoast();
        }
        return true;
    }

    // =========================================================================
    // 3. CHÈO GHE TRANH TÀI — 3 BẢN ĐỒ SÔNG NƯỚC & 3 ĐỘI GHE AI (4 LÀN)
    // =========================================================================
    const BOAT_LANE_COUNT = 4;
    const BOAT_ENERGY = 10;

    const BOAT_RIVAL_POOL = {
        chi_man: { id: 'chi_man', name: 'Chị Mận', shortName: 'C.Mận', tagBg: '#117864', hull: '#8d5524', cfg: makeRiderCfg(1, '#477b83', '#33585e', '#34333c', 'hat'), dodge: 0.76 },
        chu_tu: { id: 'chu_tu', name: 'Chú Tư', shortName: 'C.Tư', tagBg: '#b9770e', hull: '#6e473b', cfg: makeRiderCfg(0, '#526d56', '#3b4e3d', '#34333c', 'cap'), dodge: 0.78 },
        nhat_long: { id: 'nhat_long', name: 'Nhật Long', shortName: 'N.Long', tagBg: '#2e86c1', hull: '#2874a6', cfg: makeRiderCfg(0, '#ba6d3f', '#854e2d', '#34333c', 'cap'), dodge: 0.74 },
        bao_nam: { id: 'bao_nam', name: 'Bảo Nam', shortName: 'B.Nam', tagBg: '#7d3c98', hull: '#7d3c98', cfg: makeRiderCfg(0, '#52798f', '#3b5766', '#34333c', 'none'), dodge: 0.80 },
        bac_son: { id: 'bac_son', name: 'Bác Sơn', shortName: 'B.Sơn', tagBg: '#c0392b', hull: '#922b21', cfg: makeRiderCfg(0, '#5a536e', '#403b4f', '#2e3136', 'hat'), dodge: 0.86 },
        gia_bao: { id: 'gia_bao', name: 'Gia Bảo', shortName: 'G.Bảo', tagBg: '#2874a6', hull: '#1f618d', cfg: makeRiderCfg(0, '#8e44ad', '#5b2c6f', '#1c1f26', 'cap'), dodge: 0.84 }
    };

    const BOAT_RACE_MAPS = [
        {
            id: 'canal_saigon',
            name: 'Chợ Kênh Sài Gòn',
            icon: '🛶', diff: 'DỄ', diffColor: '#27ae60',
            goalDist: 450,
            desc: 'Kênh sáng mát rượi, né lục bình & củi trôi, tận dụng luồng nước xiết!',
            prizes: [240000, 140000, 75000, 40000],
            reps: [2, 1, 0, 0],
            rivals: [
                { key: 'chi_man', base: 18.8, surge: 25.0 },
                { key: 'chu_tu', base: 17.8, surge: 24.0 },
                { key: 'nhat_long', base: 16.9, surge: 23.2 }
            ],
            theme: { border: '#117864', sky: '#76c7c0', bank: '#7d9a57', water1: '#23899e', water2: '#1f7c90', ripple: 'rgba(255,255,255,0.28)' }
        },
        {
            id: 'mekong_floating',
            name: 'Chợ Nổi Cái Răng',
            icon: '🌴', diff: 'TRUNG BÌNH', diffColor: '#d35400',
            goalDist: 550,
            desc: 'Sông rộng đông ghe hàng miền Tây! Canh nhịp quạt chèo để vượt mặt đối thủ.',
            prizes: [330000, 190000, 100000, 50000],
            reps: [2, 1, 1, 0],
            rivals: [
                { key: 'bao_nam', base: 19.8, surge: 26.2 },
                { key: 'chi_man', base: 18.7, surge: 25.2 },
                { key: 'chu_tu', base: 17.7, surge: 24.2 }
            ],
            theme: { border: '#935116', sky: '#5dade2', bank: '#4a8a42', water1: '#8c6d46', water2: '#7d603d', ripple: 'rgba(255,236,179,0.25)' }
        },
        {
            id: 'hau_sunset',
            name: 'Sông Hậu Hoàng Hôn',
            icon: '🌅', diff: 'KHÓ', diffColor: '#c0392b',
            goalDist: 650,
            desc: 'Sóng chiều đỏ rực, xoáy nước dày đặc! Chỉ nhịp chèo chuẩn mới thắng Bác Sơn.',
            prizes: [430000, 250000, 135000, 65000],
            reps: [3, 2, 1, 0],
            rivals: [
                { key: 'bac_son', base: 20.8, surge: 27.4 },
                { key: 'gia_bao', base: 19.7, surge: 26.3 },
                { key: 'bao_nam', base: 18.6, surge: 25.0 }
            ],
            theme: { border: '#7b241c', sky: '#e67e22', bank: '#3e6b35', water1: '#a0522d', water2: '#8e4726', ripple: 'rgba(255,214,153,0.32)' }
        }
    ];

    let boat = null;
    let boatDragPointerId = null;
    let selectedBoatMapIdx = 0;

    function startBoatRace() {
        if (typeof coffeeCart !== 'undefined' && coffeeCart && coffeeCart.isPushed) {
            GameAudio?.playError?.();
            showToast('⚠️ Hãy nhấn [G] đậu Xe Cà Phê trước khi xuống bến Chèo Ghe!');
            return;
        }
        if (typeof closeAllModals === 'function') closeAllModals();
        activeGame = 'BOAT';
        boat = { phase: 'select', selectedIdx: selectedBoatMapIdx };
        GameAudio?.playClick?.();
    }

    function launchBoatRaceMap(map) {
        if (!map) map = BOAT_RACE_MAPS[0];
        if (playerStats.energy < BOAT_ENERGY) {
            GameAudio?.playError?.();
            showToast(`⚡ Cần ít nhất ${BOAT_ENERGY}⚡ để tham gia đua Chèo Ghe!`);
            return;
        }
        const idx = BOAT_RACE_MAPS.findIndex((m) => m.id === map.id);
        if (idx >= 0) selectedBoatMapIdx = idx;

        // Vật cản & luồng nước xuôi trên 4 làn sông
        const entities = [];
        const obsTypes = map.id === 'hau_sunset' ? ['hyacinth', 'log', 'whirl'] : ['hyacinth', 'log'];
        for (let dist = 48; dist <= map.goalDist - 24; dist += 22 + Math.floor(Math.random() * 12)) {
            const lane = Math.floor(Math.random() * BOAT_LANE_COUNT);
            const r = Math.random();
            if (r < 0.46) {
                entities.push({ dist, lane, kind: obsTypes[Math.floor(Math.random() * obsTypes.length)], isObstacle: true, hit: false, aiHits: {} });
            } else if (r < 0.76) {
                entities.push({ dist, lane, kind: 'fruit', isObstacle: false, hit: false, aiHits: {} });
            } else {
                entities.push({ dist, lane, kind: 'current', isObstacle: false, hit: false, aiHits: {} });
            }
            if (Math.random() < 0.42) {
                const lane2 = (lane + 1 + Math.floor(Math.random() * 3)) % BOAT_LANE_COUNT;
                const isObs2 = Math.random() < 0.55;
                entities.push({
                    dist: dist + 4,
                    lane: lane2,
                    kind: isObs2 ? obsTypes[Math.floor(Math.random() * obsTypes.length)] : 'fruit',
                    isObstacle: isObs2,
                    hit: false,
                    aiHits: {}
                });
            }
        }

        const startLanes = [0, 2, 3];
        const rivals = map.rivals.map((spec, i) => {
            const prof = BOAT_RIVAL_POOL[spec.key] || BOAT_RIVAL_POOL.chi_man;
            return {
                id: prof.id, name: prof.name, shortName: prof.shortName,
                tagBg: prof.tagBg, hull: prof.hull, cfg: prof.cfg,
                base: spec.base, surge: spec.surge, dodge: prof.dodge,
                distance: 0, lane: startLanes[i], laneY: startLanes[i],
                speed: 14.5, surgeTimer: 0, slowTimer: 0, laneCd: 14,
                oarAnim: Math.random() * 6,
                finished: false, finishTime: null
            };
        });

        boat = {
            phase: 'countdown',
            selectedIdx: selectedBoatMapIdx,
            map,
            countdown: 100,
            elapsedSec: 0,
            distance: 0,
            goalDist: map.goalDist,
            lane: 1,
            laneY: 1,
            speed: 14.5,
            surgeTimer: 0,
            slowTimer: 0,
            rhythmPos: 0.2,    // 0..1 con chạy nhịp chèo
            rhythmDir: 1,
            strokeCd: 0,
            oarAnim: 0,
            fruits: 0,
            hits: 0,
            perfectStrokes: 0,
            entities,
            rivals,
            popups: [],
            standings: [],
            playerRank: 1,
            medal: '',
            rewardMoney: 0,
            rewardGiven: false,
            isNewBest: false
        };
        GameAudio?.playOpeningCue?.();
    }

    function addBoatPopup(text, color) {
        if (!boat || !boat.popups) return;
        boat.popups.push({ text, color, life: 42, maxLife: 42 });
    }

    function triggerBoatStroke() {
        if (!boat || boat.phase !== 'racing') return;
        if (boat.strokeCd > 0) return;
        boat.strokeCd = 16;
        boat.oarAnim = 18;
        // Vùng nhịp chuẩn ở giữa: 0.36 .. 0.64
        if (boat.rhythmPos >= 0.34 && boat.rhythmPos <= 0.66) {
            boat.surgeTimer = Math.max(boat.surgeTimer, 52);
            boat.perfectStrokes += 1;
            addBoatPopup('🌊 CHÈO CHUẨN! +TỐC', '#2ecc71');
            GameAudio?.playFestivalHit?.(true);
        } else {
            boat.surgeTimer = Math.max(boat.surgeTimer, 20);
            addBoatPopup('🚣 QUẠT CHÈO', '#f9e79f');
            GameAudio?.playClick?.();
        }
    }

    function getBoatStandings(b) {
        const list = [
            { id: 'player', isPlayer: true, name: `${getPlayerDisplayName()} (Bạn)`, distance: b.distance, finished: b.phase === 'finished', finishTime: b.phase === 'finished' ? b.elapsedSec : null },
            ...b.rivals.map((rv) => ({ id: rv.id, isPlayer: false, name: rv.name, distance: rv.distance, finished: rv.finished, finishTime: rv.finishTime }))
        ];
        list.sort((a, b2) => {
            if (a.finished && b2.finished) return a.finishTime - b2.finishTime;
            if (a.finished !== b2.finished) return a.finished ? -1 : 1;
            return b2.distance - a.distance;
        });
        return list;
    }

    function finishBoatRace() {
        if (!boat || boat.phase === 'finished') return;
        const map = boat.map;
        boat.phase = 'finished';
        playerStats.energy = Math.max(0, playerStats.energy - BOAT_ENERGY);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 30 / 60);

        for (const rv of boat.rivals) {
            if (!rv.finished) {
                const remain = Math.max(0.5, map.goalDist - rv.distance);
                rv.finished = true;
                rv.finishTime = boat.elapsedSec + remain / Math.max(13, rv.base * 0.95);
            }
        }
        const standings = getBoatStandings(boat);
        boat.standings = standings;
        const rankIdx = Math.max(0, standings.findIndex((r) => r.isPlayer));
        const rank = rankIdx + 1;
        boat.playerRank = rank;

        const medals = ['🥇 VÔ ĐỊCH HẠNG 1/4!', '🥈 Á QUÂN HẠNG 2/4!', '🥉 HẠNG 3/4!', '🛶 HẠNG 4/4 — CỐ LÊN!'];
        boat.medal = medals[rankIdx] || medals[3];
        const t = Number(boat.elapsedSec.toFixed(1));
        if (!state.boatMapRecords || typeof state.boatMapRecords !== 'object') state.boatMapRecords = {};
        const prev = state.boatMapRecords[map.id] || { bestTime: null, bestRank: 99, wins: 0 };
        boat.isNewBest = prev.bestTime === null || t < prev.bestTime;
        state.boatMapRecords[map.id] = {
            bestTime: boat.isNewBest ? t : prev.bestTime,
            bestRank: Math.min(prev.bestRank || 99, rank),
            wins: (prev.wins || 0) + (rank === 1 ? 1 : 0)
        };
        if (rank === 1) state.boatWins += 1;

        const prize = map.prizes[rankIdx] || 40000;
        const rep = map.reps[rankIdx] || 0;
        if (state.boatRewardDay !== playerStats.day) {
            state.boatRewardDay = playerStats.day;
            boat.rewardMoney = prize;
            boat.rewardGiven = true;
            grantCashAndRep(prize, rep);
            if (rank <= 2) {
                window.GameMinigames?.grantBikeBuff?.();
                if (rank === 1) window.GameMinigames?.grantInspirationBuff?.(`Vô Địch Chèo Ghe ${map.name}`);
            }
            GameAudio?.playUnlock?.();
        } else {
            boat.rewardMoney = 0;
            boat.rewardGiven = false;
            if (rank <= 2) window.GameMinigames?.grantBikeBuff?.();
            GameAudio?.playCoin?.();
        }
    }

    function updateBoat(stepDt) {
        if (!boat || boat.phase === 'select' || boat.phase === 'finished') return;
        const dtSec = (stepDt * 16.667) / 1000;
        if (boat.phase === 'countdown') {
            boat.countdown -= stepDt;
            if (boat.countdown <= 0) {
                boat.phase = 'racing';
                addBoatPopup('🚣 XUẤT PHÁT!', '#2ecc71');
                GameAudio?.playFestivalHit?.(true);
            }
            return;
        }

        boat.elapsedSec += dtSec;
        boat.laneY += (boat.lane - boat.laneY) * Math.min(1, 0.24 * stepDt);
        if (boat.surgeTimer > 0) boat.surgeTimer = Math.max(0, boat.surgeTimer - stepDt);
        if (boat.slowTimer > 0) boat.slowTimer = Math.max(0, boat.slowTimer - stepDt);
        if (boat.strokeCd > 0) boat.strokeCd = Math.max(0, boat.strokeCd - stepDt);
        if (boat.oarAnim > 0) boat.oarAnim = Math.max(0, boat.oarAnim - stepDt);

        // Con chạy nhịp chèo qua lại
        boat.rhythmPos += boat.rhythmDir * 0.017 * stepDt;
        if (boat.rhythmPos >= 1) { boat.rhythmPos = 1; boat.rhythmDir = -1; }
        else if (boat.rhythmPos <= 0) { boat.rhythmPos = 0; boat.rhythmDir = 1; }

        const pTarget = boat.slowTimer > 0 ? 10.0 : (boat.surgeTimer > 0 ? 26.8 : 16.8);
        boat.speed += (pTarget - boat.speed) * Math.min(1, 0.14 * stepDt);
        boat.distance += boat.speed * dtSec;

        // Cập nhật 3 ghe đối thủ AI
        for (const rv of boat.rivals) {
            if (rv.finished) continue;
            if (rv.surgeTimer > 0) rv.surgeTimer = Math.max(0, rv.surgeTimer - stepDt);
            if (rv.slowTimer > 0) rv.slowTimer = Math.max(0, rv.slowTimer - stepDt);
            if (rv.laneCd > 0) rv.laneCd = Math.max(0, rv.laneCd - stepDt);
            rv.oarAnim += 0.16 * stepDt;

            if (rv.laneCd <= 0 && rv.slowTimer <= 0) {
                let hazard = false;
                for (const ent of boat.entities) {
                    if (!ent.isObstacle || ent.aiHits[rv.id]) continue;
                    const ahead = ent.dist - rv.distance;
                    if (ahead > 2 && ahead < 28 && ent.lane === rv.lane) { hazard = true; break; }
                }
                if (hazard && Math.random() < rv.dodge) {
                    const cands = [rv.lane - 1, rv.lane + 1].filter((l) => l >= 0 && l < BOAT_LANE_COUNT);
                    rv.lane = cands[Math.floor(Math.random() * cands.length)];
                    rv.laneCd = 20;
                }
            }
            if (rv.slowTimer <= 0 && rv.surgeTimer <= 0 && Math.random() < 0.015 * stepDt) {
                rv.surgeTimer = 46;
            }
            const gap = rv.distance - boat.distance;
            const rubber = gap > 32 ? -1.0 : (gap < -38 ? 0.9 : 0);
            const rTarget = rv.slowTimer > 0 ? 10.4 : (rv.surgeTimer > 0 ? rv.surge : rv.base + rubber);
            rv.speed += (rTarget - rv.speed) * Math.min(1, 0.12 * stepDt);
            rv.laneY += (rv.lane - rv.laneY) * Math.min(1, 0.22 * stepDt);
            rv.distance += rv.speed * dtSec;

            for (const ent of boat.entities) {
                if (ent.aiHits[rv.id]) continue;
                if (Math.abs(ent.dist - rv.distance) < 4.0 && Math.abs(ent.lane - rv.laneY) < 0.44) {
                    ent.aiHits[rv.id] = true;
                    if (ent.isObstacle) { rv.slowTimer = 48; rv.surgeTimer = 0; }
                    else if (ent.kind === 'current') rv.surgeTimer = 58;
                }
            }
            if (rv.distance >= boat.goalDist) {
                rv.distance = boat.goalDist;
                rv.finished = true;
                rv.finishTime = boat.elapsedSec;
            }
        }

        // Va chạm cho người chơi
        for (const ent of boat.entities) {
            if (ent.hit) continue;
            if (Math.abs(ent.dist - boat.distance) < 4.2 && Math.abs(ent.lane - boat.laneY) < 0.45) {
                ent.hit = true;
                if (ent.kind === 'fruit') {
                    boat.fruits += 1;
                    boat.surgeTimer = Math.max(boat.surgeTimer, 34);
                    addBoatPopup('🥥 +1 Trái Cây · +TỐC!', '#f4d03f');
                    GameAudio?.playCoin?.();
                } else if (ent.kind === 'current') {
                    boat.surgeTimer = 72;
                    addBoatPopup('🌊 DÒNG XIẾT!', '#5dade2');
                    GameAudio?.playBikeWhoosh ? GameAudio.playBikeWhoosh() : GameAudio?.playFestivalHit?.(true);
                } else {
                    boat.hits += 1;
                    boat.slowTimer = 54;
                    boat.surgeTimer = 0;
                    addBoatPopup('🌿 VƯỚNG CẢN!', '#e74c3c');
                    GameAudio?.playError?.();
                }
            }
        }

        for (let i = boat.popups.length - 1; i >= 0; i--) {
            boat.popups[i].life -= stepDt;
            if (boat.popups[i].life <= 0) boat.popups.splice(i, 1);
        }

        const standings = getBoatStandings(boat);
        boat.playerRank = Math.max(1, standings.findIndex((r) => r.isPlayer) + 1);
        if (boat.distance >= boat.goalDist) {
            boat.distance = boat.goalDist;
            finishBoatRace();
        }
    }

    function drawSampanBoat(x, y, hullColor, oarPhase, cfg, shortName, tagBg, surging) {
        // Sóng rẽ nước sau mũi ghe
        if (surging) {
            pRect(ctx, x - 52, y - 6, 30, 3, 'rgba(255,255,255,0.75)');
            pRect(ctx, x - 46, y + 6, 26, 3, 'rgba(133, 224, 255, 0.7)');
        }
        // Thân ghe gỗ nhọn hai đầu
        pOutlinedRect(ctx, x - 26, y - 4, 52, 14, hullColor);
        pRect(ctx, x - 32, y - 1, 8, 8, hullColor);
        pRect(ctx, x + 24, y - 1, 8, 8, hullColor);
        pRect(ctx, x - 18, y - 1, 36, 6, '#3e2723');
        // Mái chèo động
        const oarOff = Math.sin(oarPhase) * 8;
        ctx.strokeStyle = '#f5cba7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 4, y + 2);
        ctx.lineTo(x - 14 + oarOff, y + 16);
        ctx.stroke();
        // Người chèo
        if (typeof drawBitmapCharacter === 'function' && cfg) {
            drawBitmapCharacter(x - 12, y - 28, cfg, 'right', 0, false, 1.15, true);
        }
        // Nhãn tên
        pOutlinedRect(ctx, x - 23, y - 44, 46, 14, tagBg);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 9.5px 'Chakra Petch', sans-serif";
        ctx.fillText(shortName, x, y - 34);
    }

    function drawBoatModal() {
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(10, 24, 34, 0.85)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: boat.phase === 'select'
                ? '🚣 GIẢI ĐUA CHÈO GHE SÔNG NƯỚC · CHỌN TUYẾN SÔNG (4 ĐỘI GHE)'
                : `🚣 ${boat.map.icon} ${boat.map.name.toUpperCase()} (${boat.goalDist}m) · 4 ĐỘI GHE`,
            titleSize: 16.5,
            closeButton: true
        });

        if (boat.phase === 'select') {
            pOutlinedRect(ctx, 96, 108, 808, 34, '#f6ead1');
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(`🚣 Canh nhịp [SPACE] vào vùng xanh để quạt chèo bứt tốc · Đổi 4 làn né lục bình!  ·  ⚡ -${BOAT_ENERGY}⚡`, 110, 130);

            const sel = boat.selectedIdx ?? selectedBoatMapIdx;
            BOAT_RACE_MAPS.forEach((map, i) => {
                const cx = 96 + i * 274;
                const cy = 158;
                const cw = 260;
                const ch = 312;
                const isSel = i === sel;
                const rec = state.boatMapRecords?.[map.id];
                pOutlinedRect(ctx, cx, cy, cw, ch, isSel ? '#fff2cc' : '#fcf5e6');
                if (isSel) {
                    ctx.strokeStyle = '#117864';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 3, ch - 3);
                }

                // Preview sông nước
                pRect(ctx, cx + 4, cy + 4, cw - 8, 28, map.theme.sky);
                pRect(ctx, cx + 4, cy + 28, cw - 8, 10, map.theme.bank);
                pRect(ctx, cx + 4, cy + 38, cw - 8, 22, map.theme.water1);
                ctx.textAlign = 'left';
                ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillText(`${map.icon} ${map.name}`, cx + 11, cy + 23);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`${map.icon} ${map.name}`, cx + 10, cy + 22);

                pOutlinedRect(ctx, cx + cw - 86, cy + 42, 76, 18, map.diffColor);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`${map.diff} · ${map.goalDist}m`, cx + cw - 48, cy + 55);

                ctx.textAlign = 'left';
                ctx.fillStyle = '#4a3a35';
                ctx.font = "12px 'Chakra Petch', sans-serif";
                const words = map.desc.split(' ');
                let ln1 = '', ln2 = '';
                words.forEach((w) => {
                    if ((ln1 + ' ' + w).length <= 32) ln1 = (ln1 ? ln1 + ' ' : '') + w;
                    else ln2 = (ln2 ? ln2 + ' ' : '') + w;
                });
                ctx.fillText(ln1, cx + 12, cy + 84, cw - 24);
                ctx.fillText(ln2, cx + 12, cy + 102, cw - 24);

                const rivalNames = map.rivals.map((r) => BOAT_RIVAL_POOL[r.key]?.name || r.key).join(', ');
                ctx.fillStyle = '#1b4f72';
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                ctx.fillText(`👥 3 Đối thủ:`, cx + 12, cy + 132);
                ctx.font = "12px 'Chakra Petch', sans-serif";
                ctx.fillText(rivalNames, cx + 12, cy + 150, cw - 24);

                pOutlinedRect(ctx, cx + 12, cy + 168, cw - 24, 62, '#eef7f5');
                ctx.textAlign = 'center';
                ctx.fillStyle = '#1e8449';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`🥇 Nhất: ${fmtMoney(map.prizes[0])} (+${map.reps[0]}⭐)`, cx + cw / 2, cy + 192);
                ctx.fillStyle = '#5c4033';
                ctx.font = "11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`🥈 Nhì: ${fmtMoney(map.prizes[1])} · 🥉 Ba: ${fmtMoney(map.prizes[2])}`, cx + cw / 2, cy + 216);

                ctx.fillStyle = rec?.wins > 0 ? '#b9770e' : '#7f8c8d';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(
                    rec?.bestTime ? `🏆 Kỷ lục: ${rec.bestTime}s · Hạng #${rec.bestRank}` : 'Chưa chinh phục tuyến sông này',
                    cx + cw / 2, cy + 256, cw - 16
                );

                pOutlinedRect(ctx, cx + 22, cy + 274, cw - 44, 28, isSel ? '#117864' : '#bda583');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(isSel ? '▶ ĐANG CHỌN' : 'NHẤP ĐỂ CHỌN', cx + cw / 2, cy + 292);
            });

            const selMap = BOAT_RACE_MAPS[sel] || BOAT_RACE_MAPS[0];
            pOutlinedRect(ctx, 96, 490, 584, 52, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`🚣 XUỐNG GHE ĐUA: ${selMap.icon} ${selMap.name.toUpperCase()} [ENTER / E]`, 388, 522);

            pOutlinedRect(ctx, 696, 490, 208, 52, '#c84b31');
            ctx.fillText('🚪 THOÁT [Q]', 800, 522);
            return;
        }

        const map = boat.map;
        // HUD + Thanh Nhịp Chèo
        pOutlinedRect(ctx, 96, 104, 808, 32, '#f6ead1');
        const rankCols = ['#d4ac0d', '#7f8c8d', '#b9770e', '#5d6d7e'];
        pOutlinedRect(ctx, 102, 108, 106, 24, rankCols[boat.playerRank - 1] || '#5d6d7e');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`🏆 HẠNG ${boat.playerRank}/4`, 155, 125);

        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(`⏱️ ${boat.elapsedSec.toFixed(1)}s  ·  📏 ${Math.floor(boat.distance)}/${boat.goalDist}m  ·  🥥 ${boat.fruits}`, 220, 125);

        // Thanh nhịp quạt chèo
        ctx.textAlign = 'right';
        ctx.fillText('🚣 NHỊP CHÈO:', 730, 125);
        pOutlinedRect(ctx, 738, 111, 152, 18, '#2c221e');
        pRect(ctx, 738 + Math.round(0.34 * 148) + 2, 113, Math.round(0.32 * 148), 14, '#2ecc71');
        pRect(ctx, 738 + Math.round(boat.rhythmPos * 144) + 2, 109, 6, 22, '#f9e79f');

        // Mini-map 4 ghe
        pOutlinedRect(ctx, 96, 140, 808, 20, '#1a2d38');
        pRect(ctx, 108, 149, 764, 3, '#5dade2');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f9e79f';
        ctx.font = "bold 11px 'Chakra Petch', sans-serif";
        ctx.fillText('🏁', 886, 154);
        for (const rv of boat.rivals) {
            const dx = 108 + Math.min(1, rv.distance / boat.goalDist) * 764;
            pOutlinedRect(ctx, dx - 5, 144, 10, 11, rv.tagBg);
        }
        const pdx = 108 + Math.min(1, boat.distance / boat.goalDist) * 764;
        pOutlinedRect(ctx, pdx - 6, 142, 12, 15, '#f39c12');
        pRect(ctx, pdx - 3, 145, 6, 9, '#ffffff');

        // Đường đua sông nước 4 làn
        const rx = 96, ry = 164, rw = 808, rh = 304;
        const riverY = ry + 64;
        const laneH = 58;
        const scrollPx = boat.distance * 24;
        const playerX = rx + 180;
        const pxPerM = 16;

        pOutlinedRect(ctx, rx, ry, rw, rh, map.theme.border);
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx + 2, ry + 2, rw - 4, rh - 4);
        ctx.clip();

        // Bờ sông parallax
        pRect(ctx, rx + 2, ry + 2, rw - 4, 44, map.theme.sky);
        pRect(ctx, rx + 2, ry + 44, rw - 4, 20, map.theme.bank);
        for (let i = 0; i < 8; i++) {
            const tx = rx + ((i * 124 - (scrollPx * 0.42) % 992) + 992) % 992;
            if (map.id === 'canal_saigon') {
                pRect(ctx, tx, ry + 14, 46, 36, i % 2 === 0 ? '#d9b382' : '#c48f65');
                pRect(ctx, tx - 3, ry + 10, 52, 8, '#a8432e');
            } else {
                pRect(ctx, tx + 8, ry + 24, 6, 26, '#6e473b');
                pRect(ctx, tx - 6, ry + 16, 32, 12, '#2e7d32');
                pRect(ctx, tx, ry + 10, 20, 8, '#52a846');
            }
        }

        // 4 làn nước sông
        for (let l = 0; l < BOAT_LANE_COUNT; l++) {
            const ly = riverY + l * laneH;
            pRect(ctx, rx + 2, ly, rw - 4, laneH, l % 2 === 0 ? map.theme.water1 : map.theme.water2);
            for (let w = 0; w < 10; w++) {
                const wx = rx + ((w * 96 + l * 31 - (scrollPx * 0.85) % 960) + 960) % 960;
                pRect(ctx, wx, ly + 26, 26, 3, map.theme.ripple);
            }
        }
        pRect(ctx, rx + 2, riverY + boat.lane * laneH, rw - 4, laneH, 'rgba(255, 255, 255, 0.08)');
        pRect(ctx, rx + 2, riverY + laneH * BOAT_LANE_COUNT, rw - 4, 10, map.theme.bank);

        // Vạch đích
        const finishX = playerX + (boat.goalDist - boat.distance) * pxPerM;
        if (finishX >= rx - 24 && finishX <= rx + rw + 24) {
            for (let row = 0; row < 15; row++) {
                pRect(ctx, finishX, riverY + row * 16, 10, 16, row % 2 === 0 ? '#ffffff' : '#c0392b');
                pRect(ctx, finishX + 10, riverY + row * 16, 10, 16, row % 2 === 1 ? '#ffffff' : '#c0392b');
            }
        }

        // Vật cản & vật phẩm sông nước
        ctx.textAlign = 'center';
        for (const ent of boat.entities) {
            if (ent.hit) continue;
            const ex = playerX + (ent.dist - boat.distance) * pxPerM;
            if (ex < rx - 26 || ex > rx + rw + 26) continue;
            const ey = riverY + ent.lane * laneH + laneH / 2;
            if (ent.kind === 'hyacinth') {
                pOutlinedRect(ctx, ex - 18, ey - 10, 36, 20, '#2e7d32');
                pRect(ctx, ex - 8, ey - 6, 8, 6, '#9b59b6');
                pRect(ctx, ex + 4, ey, 8, 6, '#4caf50');
            } else if (ent.kind === 'log') {
                pOutlinedRect(ctx, ex - 19, ey - 8, 38, 16, '#6e473b');
                pRect(ctx, ex - 14, ey - 3, 28, 4, '#8d5b4c');
            } else if (ent.kind === 'whirl') {
                ctx.beginPath();
                ctx.arc(ex, ey, 14, 0, Math.PI * 2);
                ctx.fillStyle = '#154360';
                ctx.fill();
                ctx.strokeStyle = '#aed6f1';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else if (ent.kind === 'fruit') {
                pOutlinedRect(ctx, ex - 12, ey - 12, 24, 24, '#f1c40f');
                ctx.fillStyle = '#5c382c';
                ctx.font = "bold 13px 'Chakra Petch', sans-serif";
                ctx.fillText('🥥', ex, ey + 5);
            } else if (ent.kind === 'current') {
                pOutlinedRect(ctx, ex - 20, ey - 11, 40, 22, '#2ecc71');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 13px 'Chakra Petch', sans-serif";
                ctx.fillText('»»', ex, ey + 5);
            }
        }

        // Vẽ 4 ghe sắp theo laneY
        const drawBoats = [
            {
                laneY: boat.laneY, x: playerX, hull: '#d35400',
                oar: boat.oarAnim > 0 ? boat.oarAnim * 0.45 : tickCount * 0.08,
                cfg: typeof playerConfig !== 'undefined' ? playerConfig : null,
                shortName: 'BẠN', tagBg: '#d35400', surging: boat.surgeTimer > 0
            },
            ...boat.rivals.map((rv) => ({
                laneY: rv.laneY, x: playerX + (rv.distance - boat.distance) * pxPerM,
                hull: rv.hull, oar: rv.oarAnim, cfg: rv.cfg,
                shortName: rv.shortName, tagBg: rv.tagBg, surging: rv.surgeTimer > 0
            }))
        ];
        drawBoats.sort((a, b2) => a.laneY - b2.laneY);
        for (const db of drawBoats) {
            if (db.x < rx - 50 || db.x > rx + rw + 50) continue;
            const byPos = riverY + db.laneY * laneH + laneH / 2 + 2;
            drawSampanBoat(db.x, byPos, db.hull, db.oar, db.cfg, db.shortName, db.tagBg, db.surging);
        }

        // Radar ghe đối thủ ngoài màn hình
        for (const rv of boat.rivals) {
            const sx = playerX + (rv.distance - boat.distance) * pxPerM;
            const ryPos = riverY + rv.laneY * laneH + laneH / 2;
            const diff = Math.round(rv.distance - boat.distance);
            if (sx > rx + rw + 14) {
                pOutlinedRect(ctx, rx + rw - 102, ryPos - 10, 96, 18, rv.tagBg);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10px 'Chakra Petch', sans-serif";
                ctx.fillText(`${rv.shortName} +${diff}m ▶`, rx + rw - 54, ryPos + 3);
            } else if (sx < rx - 14) {
                pOutlinedRect(ctx, rx + 6, ryPos - 10, 96, 18, rv.tagBg);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10px 'Chakra Petch', sans-serif";
                ctx.fillText(`◀ ${rv.shortName} ${diff}m`, rx + 54, ryPos + 3);
            }
        }

        // Popup nổi
        const pyPos = riverY + boat.laneY * laneH + laneH / 2;
        for (const pop of boat.popups) {
            const prog = 1 - pop.life / pop.maxLife;
            ctx.textAlign = 'center';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, playerX, pyPos - 48 - prog * 22);
        }
        ctx.restore();

        if (boat.phase === 'countdown') {
            pOutlinedRect(ctx, 320, 266, 360, 78, 'rgba(255, 246, 229, 0.96)');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#117864';
            ctx.font = "bold 24px 'Chakra Petch', sans-serif";
            const sec = Math.ceil(boat.countdown / 60);
            ctx.fillText(sec > 0 ? `🚣 CHUẨN BỊ: ${sec}` : 'QUẠT CHÈO!', 500, 304);
            ctx.fillStyle = '#5c4033';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText('Nhấn [SPACE] đúng lúc kim vào vạch xanh để ghe lao vút!', 500, 330);
        } else if (boat.phase === 'finished') {
            pOutlinedRect(ctx, 150, 122, 700, 344, 'rgba(255, 246, 229, 0.98)');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#117864';
            ctx.font = "bold 20px 'Chakra Petch', sans-serif";
            ctx.fillText(boat.medal, 500, 154);

            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`${map.icon} ${map.name} (${map.goalDist}m)  ·  ⏱️ ${boat.elapsedSec.toFixed(1)}s ${boat.isNewBest ? '(🏆 KỶ LỤC MỚI!)' : ''}`, 500, 178);

            const winTime = boat.standings[0]?.finishTime || boat.elapsedSec;
            const rankIcons = ['🥇 #1', '🥈 #2', '🥉 #3', '🛶 #4'];
            boat.standings.forEach((r, idx) => {
                const rowY = 194 + idx * 34;
                pOutlinedRect(ctx, 178, rowY, 644, 29, r.isPlayer ? '#fce3a2' : '#f7efe0');
                ctx.textAlign = 'left';
                ctx.fillStyle = r.isPlayer ? '#8b3a2b' : PAL.OUTLINE;
                ctx.font = "bold 13px 'Chakra Petch', sans-serif";
                ctx.fillText(rankIcons[idx] || `#${idx + 1}`, 192, rowY + 19);
                ctx.fillText(r.isPlayer ? `⭐ ${r.name}` : r.name, 268, rowY + 19);
                ctx.textAlign = 'right';
                const delta = Math.max(0, (r.finishTime || 0) - winTime);
                ctx.fillStyle = idx === 0 ? '#1e8449' : '#6c584c';
                ctx.fillText(`⏱️ ${(r.finishTime || 0).toFixed(1)}s  (${idx === 0 ? 'VỀ NHẤT' : `+${delta.toFixed(1)}s`})`, 806, rowY + 19);
            });

            ctx.textAlign = 'center';
            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText(
                boat.rewardGiven
                    ? `💰 Thưởng hạng #${boat.playerRank}: +${fmtMoney(boat.rewardMoney)}${boat.playerRank <= 2 ? ' & Buff 🚴 Chân Cứng (+15% tốc độ)' : ''}`
                    : '🛶 Đã nhận thưởng tiền đua ghe hôm nay · Thành tích đã được lưu!',
                500, 354, 650
            );
            ctx.fillStyle = '#5c4033';
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`🌊 Chèo chuẩn: ${boat.perfectStrokes} lần  ·  🥥 Trái cây: ${boat.fruits}  ·  💥 Vướng cản: ${boat.hits}`, 500, 378);

            pOutlinedRect(ctx, 176, 404, 204, 42, '#4f8a46');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('🔄 Đua Lại [E]', 278, 430);

            pOutlinedRect(ctx, 398, 404, 204, 42, '#2e86c1');
            ctx.fillText('🗺️ Đổi Sông [M]', 500, 430);

            pOutlinedRect(ctx, 620, 404, 204, 42, '#c84b31');
            ctx.fillText('🚪 Rời Bến [Q]', 722, 430);
        }

        // Nút điều khiển dưới cùng
        pOutlinedRect(ctx, 96, 480, 190, 52, '#ecd3ab');
        ctx.textAlign = 'center';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText('▲ Làn Trên [W/↑]', 191, 511);

        pOutlinedRect(ctx, 302, 480, 190, 52, '#ecd3ab');
        ctx.fillText('▼ Làn Dưới [S/↓]', 397, 511);

        const inSweet = boat.rhythmPos >= 0.34 && boat.rhythmPos <= 0.66;
        pOutlinedRect(ctx, 508, 480, 232, 52, inSweet ? '#27ae60' : '#2980b9');
        ctx.fillStyle = '#ffffff';
        ctx.fillText('🚣 QUẠT CHÈO [SPACE]', 624, 511);

        pOutlinedRect(ctx, 756, 480, 148, 52, '#c84b31');
        ctx.fillText('THOÁT [Q]', 830, 511);
    }

    function handleBoatPointerDown(mx, my, pointerId) {
        if (!boat || (boat.phase !== 'countdown' && boat.phase !== 'racing')) return false;
        const riverY = 164 + 64, laneH = 58;
        if (mx >= 96 && mx <= 904 && my >= riverY && my <= riverY + laneH * BOAT_LANE_COUNT) {
            const nextLane = Math.max(0, Math.min(BOAT_LANE_COUNT - 1, Math.floor((my - riverY) / laneH)));
            boatDragPointerId = pointerId ?? 'mouse';
            if (nextLane !== boat.lane) {
                boat.lane = nextLane;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (mx >= 96 && mx <= 286 && my >= 480 && my <= 532) { boat.lane = Math.max(0, boat.lane - 1); GameAudio?.playClick?.(); return true; }
        if (mx >= 302 && mx <= 492 && my >= 480 && my <= 532) { boat.lane = Math.min(BOAT_LANE_COUNT - 1, boat.lane + 1); GameAudio?.playClick?.(); return true; }
        if (mx >= 508 && mx <= 740 && my >= 480 && my <= 532) { triggerBoatStroke(); return true; }
        return false;
    }

    function handleBoatPointerMove(mx, my, pointerId) {
        if (!boat || boatDragPointerId === null) return;
        if (pointerId !== undefined && pointerId !== null && boatDragPointerId !== 'mouse' && pointerId !== boatDragPointerId) return;
        if (boat.phase !== 'countdown' && boat.phase !== 'racing') return;
        const riverY = 164 + 64, laneH = 58;
        const nextLane = Math.max(0, Math.min(BOAT_LANE_COUNT - 1, Math.floor((my - riverY) / laneH)));
        if (nextLane !== boat.lane) {
            boat.lane = nextLane;
            GameAudio?.playClick?.();
        }
    }

    function handleBoatClick(mx, my) {
        if (!boat) return true;
        if (mx >= 888 && mx <= 918 && my >= 62 && my <= 90) {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (boat.phase === 'select') {
            for (let i = 0; i < BOAT_RACE_MAPS.length; i++) {
                const cx = 96 + i * 274;
                if (mx >= cx && mx <= cx + 260 && my >= 158 && my <= 470) {
                    if (boat.selectedIdx === i) launchBoatRaceMap(BOAT_RACE_MAPS[i]);
                    else { boat.selectedIdx = i; selectedBoatMapIdx = i; GameAudio?.playClick?.(); }
                    return true;
                }
            }
            if (mx >= 96 && mx <= 680 && my >= 490 && my <= 542) {
                launchBoatRaceMap(BOAT_RACE_MAPS[boat.selectedIdx ?? selectedBoatMapIdx]);
                return true;
            }
            if (mx >= 696 && mx <= 904 && my >= 490 && my <= 542) {
                closeActive();
                GameAudio?.playModalClose?.();
                return true;
            }
            return true;
        }
        if (mx >= 756 && mx <= 904 && my >= 480 && my <= 532) { closeActive(); GameAudio?.playModalClose?.(); return true; }
        if (boat.phase === 'finished') {
            if (mx >= 176 && mx <= 380 && my >= 404 && my <= 446) { launchBoatRaceMap(boat.map); return true; }
            if (mx >= 398 && mx <= 602 && my >= 404 && my <= 446) { boat = { phase: 'select', selectedIdx: selectedBoatMapIdx }; GameAudio?.playClick?.(); return true; }
            if (mx >= 620 && mx <= 824 && my >= 404 && my <= 446) { closeActive(); GameAudio?.playModalClose?.(); return true; }
            return true;
        }
        // Chạm/vuốt làn nước & nút Quạt Chèo đã xử lý tức thì ở pointerdown để không bị trễ trên điện thoại
        return true;
    }

    function handleBoatKeyDown(e) {
        const low = e.key.toLowerCase();
        if (boat.phase === 'select') {
            if (!e.repeat) {
                let idx = boat.selectedIdx ?? selectedBoatMapIdx;
                if (low === 'a' || e.key === 'ArrowLeft') idx = (idx + 2) % 3;
                else if (low === 'd' || e.key === 'ArrowRight') idx = (idx + 1) % 3;
                else if (e.key === '1' || e.key === '2' || e.key === '3') idx = Number(e.key) - 1;
                else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    launchBoatRaceMap(BOAT_RACE_MAPS[idx]);
                    return true;
                } else return true;
                boat.selectedIdx = idx;
                selectedBoatMapIdx = idx;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (boat.phase === 'finished') {
            if (!e.repeat && (low === 'e' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); launchBoatRaceMap(boat.map); }
            else if (!e.repeat && low === 'm') { boat = { phase: 'select', selectedIdx: selectedBoatMapIdx }; GameAudio?.playClick?.(); }
            return true;
        }
        if (!e.repeat && (low === 'w' || e.key === 'ArrowUp')) { boat.lane = Math.max(0, boat.lane - 1); GameAudio?.playClick?.(); }
        else if (!e.repeat && (low === 's' || e.key === 'ArrowDown')) { boat.lane = Math.min(BOAT_LANE_COUNT - 1, boat.lane + 1); GameAudio?.playClick?.(); }
        else if (!e.repeat && (e.key === ' ' || low === 'd' || e.key === 'ArrowRight')) { e.preventDefault(); triggerBoatStroke(); }
        return true;
    }

    // =========================================================================
    // 4. NÉM PHI TIÊU 5 LƯỢT ĐỐI KHÁNG (VS 3 CAO THỦ PUB QUẬN 1)
    // =========================================================================
    const DART_SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const DART_CX = 304;
    const DART_CY = 300;
    const DART_R = 166;

    const DARTS_OPPONENTS = [
        {
            id: 'anh_hung', name: 'Anh Hưng', title: 'Khách Quen Sân Thượng',
            diff: 'DỄ', diffColor: '#27ae60', aimSpeed: 0.020, windMax: 4, aiSpread: 68,
            prize: 150000, rep: 1, friendship: 25, energy: 6,
            desc: 'Ném vui là chính, gió nhẹ — cơ hội cực tốt luyện tay ăn Bullseye 50đ!',
            cfg: makeRiderCfg(0, '#3b78b8', '#285585', '#2e3830', 'cap')
        },
        {
            id: 'duc_anh', name: 'Đức Anh', title: 'Xạ Thủ Phố Đêm',
            diff: 'TRUNG BÌNH', diffColor: '#d35400', aimSpeed: 0.027, windMax: 12, aiSpread: 44,
            prize: 260000, rep: 1, friendship: 35, energy: 7,
            desc: 'Gió sân thượng bắt đầu đổi chiều, đối thủ nhắm sát vòng Triple x3!',
            cfg: makeRiderCfg(0, '#5f7a61', '#3d5240', '#2c3e50', 'none')
        },
        {
            id: 'ky_duyen', name: 'Kỳ Duyên', title: 'Nữ Hoàng Phi Tiêu Q.1',
            diff: 'KHÓ', diffColor: '#c0392b', aimSpeed: 0.034, windMax: 20, aiSpread: 28,
            prize: 400000, rep: 2, friendship: 45, energy: 8,
            desc: 'Tốc độ ngắm nhanh + gió mạnh! Phải trừ hao gió mới thắng được cao thủ.',
            cfg: makeRiderCfg(1, '#c0392b', '#922b21', '#191324', 'none')
        }
    ];

    let darts = null;
    let selectedDartsIdx = 0;

    function startDartsGame() {
        if (typeof closeAllModals === 'function') closeAllModals();
        activeGame = 'DARTS';
        darts = { phase: 'select', selectedIdx: selectedDartsIdx };
        GameAudio?.playClick?.();
    }

    function rollDartWind(maxW) {
        return Math.round((Math.random() * 2 - 1) * maxW);
    }

    function launchDartsMatch(opp) {
        if (!opp) opp = DARTS_OPPONENTS[0];
        if (playerStats.energy < opp.energy) {
            GameAudio?.playError?.();
            showToast(`⚡ Cần ít nhất ${opp.energy}⚡ để đấu Phi Tiêu với ${opp.name}!`);
            return;
        }
        const idx = DARTS_OPPONENTS.findIndex((o) => o.id === opp.id);
        if (idx >= 0) selectedDartsIdx = idx;

        darts = {
            phase: 'aim_x', // select -> aim_x -> aim_y -> ai_turn -> finished
            selectedIdx: selectedDartsIdx,
            opp,
            round: 1,
            maxRounds: 5,
            aimX: 0,       // -1..1
            aimXDir: 1,
            aimY: 0,       // -1..1
            aimYDir: 1,
            windX: rollDartWind(opp.windMax),
            pScores: [],
            aScores: [],
            pTotal: 0,
            aTotal: 0,
            pins: [],      // [{ x, y, isPlayer, pts, label }]
            aiTimer: 0,
            lastCallout: 'Nhấn [SPACE] hoặc CLICK để khóa vạch ngang!',
            won: false,
            rewardMoney: 0,
            rewardGiven: false,
            isNewBest: false
        };
        GameAudio?.playOpeningCue?.();
    }

    function scoreDartPoint(dx, dy) {
        const dist = Math.hypot(dx, dy);
        if (dist <= DART_R * 0.085) return { pts: 50, label: '🎯 BULLSEYE +50!' };
        if (dist <= DART_R * 0.19) return { pts: 25, label: '🟢 OUTER BULL +25!' };
        if (dist > DART_R) return { pts: 0, label: '💨 TRƯỢT BẢNG (0đ)' };

        // Tính múi 20 phần (0 độ ở đỉnh trên)
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90 + 9;
        if (deg < 0) deg += 360;
        const secIdx = Math.floor(deg / 18) % 20;
        const base = DART_SECTORS[secIdx];

        if (dist >= DART_R * 0.56 && dist <= DART_R * 0.66) {
            return { pts: base * 3, label: `🔥 TRIPLE ${base} (+${base * 3}đ)!` };
        }
        if (dist >= DART_R * 0.90 && dist <= DART_R) {
            return { pts: base * 2, label: `✨ DOUBLE ${base} (+${base * 2}đ)!` };
        }
        return { pts: base, label: `🎯 +${base} điểm` };
    }

    function advanceDartsAction() {
        if (!darts) return;
        if (darts.phase === 'aim_x') {
            darts.phase = 'aim_y';
            darts.aimY = -0.85;
            darts.aimYDir = 1;
            darts.lastCallout = 'Đã khóa ngang! Nhấn [SPACE] hoặc CLICK để ném tiêu!';
            GameAudio?.playClick?.();
        } else if (darts.phase === 'aim_y') {
            const hitX = darts.aimX * (DART_R * 0.96) + darts.windX;
            const hitY = darts.aimY * (DART_R * 0.96);
            const res = scoreDartPoint(hitX, hitY);
            darts.pScores.push(res.pts);
            darts.pTotal += res.pts;
            darts.pins.push({ x: DART_CX + hitX, y: DART_CY + hitY, isPlayer: true, pts: res.pts, label: res.label });
            darts.lastCallout = `Bạn ném: ${res.label}`;
            if (res.pts >= 25) GameAudio?.playFestivalHit?.(true);
            else if (res.pts > 0) GameAudio?.playCoin?.();
            else GameAudio?.playError?.();

            darts.phase = 'ai_turn';
            darts.aiTimer = 46;
        }
    }

    function finishDartsMatch() {
        if (!darts || darts.phase === 'finished') return;
        darts.phase = 'finished';
        const opp = darts.opp;
        playerStats.energy = Math.max(0, playerStats.energy - opp.energy);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 25 / 60);

        darts.won = darts.pTotal > darts.aTotal;
        darts.isNewBest = darts.pTotal > state.dartsBestScore;
        if (darts.isNewBest) state.dartsBestScore = darts.pTotal;

        if (darts.won) {
            state.dartsWins += 1;
            grantNpcFriendship(opp.id, opp.friendship);
            // Thư giãn sân thượng hồi nhẹ thể lực!
            playerStats.energy = Math.min(playerStats.maxEnergy || 100, playerStats.energy + 12);
            if (state.dartsRewardDay !== playerStats.day) {
                state.dartsRewardDay = playerStats.day;
                darts.rewardMoney = opp.prize;
                darts.rewardGiven = true;
                grantCashAndRep(opp.prize, opp.rep);
                window.GameMinigames?.grantInspirationBuff?.(`Thắng Phi Tiêu ${opp.name}`);
                GameAudio?.playUnlock?.();
            } else {
                darts.rewardMoney = 0;
                darts.rewardGiven = false;
                GameAudio?.playCoin?.();
            }
        } else {
            grantNpcFriendship(opp.id, 12);
            GameAudio?.playError?.();
        }
    }

    function updateDarts(stepDt) {
        if (!darts || darts.phase === 'select' || darts.phase === 'finished') return;
        const spd = darts.opp.aimSpeed * stepDt;
        if (darts.phase === 'aim_x') {
            darts.aimX += darts.aimXDir * spd;
            if (darts.aimX >= 1) { darts.aimX = 1; darts.aimXDir = -1; }
            else if (darts.aimX <= -1) { darts.aimX = -1; darts.aimXDir = 1; }
        } else if (darts.phase === 'aim_y') {
            darts.aimY += darts.aimYDir * (spd * 1.08);
            if (darts.aimY >= 1) { darts.aimY = 1; darts.aimYDir = -1; }
            else if (darts.aimY <= -1) { darts.aimY = -1; darts.aimYDir = 1; }
        } else if (darts.phase === 'ai_turn') {
            darts.aiTimer -= stepDt;
            if (darts.aiTimer <= 0) {
                // Đối thủ AI ngắm vào tâm (Bullseye) hoặc Triple 20 với độ tản theo cấp độ
                const targetY = Math.random() < 0.55 ? 0 : -DART_R * 0.61;
                const spread = darts.opp.aiSpread;
                const ax = (Math.random() + Math.random() - 1) * spread;
                const ay = targetY + (Math.random() + Math.random() - 1) * spread;
                const res = scoreDartPoint(ax, ay);
                darts.aScores.push(res.pts);
                darts.aTotal += res.pts;
                darts.pins.push({ x: DART_CX + ax, y: DART_CY + ay, isPlayer: false, pts: res.pts, label: res.label });
                darts.lastCallout = `${darts.opp.name} ném: ${res.label}`;
                if (res.pts >= 25) GameAudio?.playFestivalHit?.(true);
                else GameAudio?.playClick?.();

                if (darts.round >= darts.maxRounds && darts.pTotal !== darts.aTotal) {
                    finishDartsMatch();
                } else {
                    darts.round += 1;
                    if (darts.round > darts.maxRounds) {
                        // Hiệp phụ Sudden Death nếu hòa sau 5 lượt!
                        darts.maxRounds = darts.round;
                        darts.lastCallout += ' · ⚡ HIỆP PHỤ QUYẾT ĐỊNH!';
                    }
                    if (darts.pins.length > 6) darts.pins.splice(0, 2);
                    darts.windX = rollDartWind(darts.opp.windMax);
                    darts.aimX = -0.8;
                    darts.aimXDir = 1;
                    darts.phase = 'aim_x';
                }
            }
        }
    }

    function drawDartboard(cx, cy, R) {
        // Viền gỗ đen ngoài
        ctx.beginPath();
        ctx.arc(cx, cy, R + 18, 0, Math.PI * 2);
        ctx.fillStyle = '#1b1d22';
        ctx.fill();
        ctx.strokeStyle = '#5c3828';
        ctx.lineWidth = 4;
        ctx.stroke();

        // 20 múi điểm
        const slice = (Math.PI * 2) / 20;
        for (let i = 0; i < 20; i++) {
            const a0 = -Math.PI / 2 - slice / 2 + i * slice;
            const a1 = a0 + slice;
            const even = i % 2 === 0;
            // Múi chính
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, R, a0, a1);
            ctx.closePath();
            ctx.fillStyle = even ? '#1e2229' : '#f4e8c8';
            ctx.fill();
            // Vòng Double ngoài
            ctx.beginPath();
            ctx.arc(cx, cy, R, a0, a1);
            ctx.arc(cx, cy, R * 0.90, a1, a0, true);
            ctx.closePath();
            ctx.fillStyle = even ? '#c0392b' : '#27ae60';
            ctx.fill();
            // Vòng Triple giữa
            ctx.beginPath();
            ctx.arc(cx, cy, R * 0.66, a0, a1);
            ctx.arc(cx, cy, R * 0.56, a1, a0, true);
            ctx.closePath();
            ctx.fillStyle = even ? '#c0392b' : '#27ae60';
            ctx.fill();
            // Số điểm ngoài viền
            const mid = (a0 + a1) / 2;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#f9e79f';
            ctx.font = "bold 10.5px 'Chakra Petch', sans-serif";
            ctx.fillText(String(DART_SECTORS[i]), cx + Math.cos(mid) * (R + 10), cy + Math.sin(mid) * (R + 10) + 4);
        }

        // Outer Bull & Bullseye
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.19, 0, Math.PI * 2);
        ctx.fillStyle = '#27ae60';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.085, 0, Math.PI * 2);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
    }

    function drawDartsModal() {
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(14, 12, 24, 0.86)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: '🎯 ĐẤU PHI TIÊU SÂN THƯỢNG QUẬN 1 · 5 LƯỢT ĐỐI KHÁNG',
            titleSize: 16.5,
            closeButton: true
        });

        if (darts.phase === 'select') {
            pOutlinedRect(ctx, 96, 108, 808, 34, '#f6ead1');
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(`🎯 Đấu 5 lượt luân phiên với đối thủ! Khóa ngang → Khóa dọc để ăn Bullseye (+50đ) & Triple (x3) · 🏆 Thắng: ${state.dartsWins}`, 110, 130);

            const sel = darts.selectedIdx ?? selectedDartsIdx;
            DARTS_OPPONENTS.forEach((opp, i) => {
                const cx = 96 + i * 274;
                const cy = 158;
                const cw = 260;
                const ch = 312;
                const isSel = i === sel;
                pOutlinedRect(ctx, cx, cy, cw, ch, isSel ? '#fff2cc' : '#fcf5e6');
                if (isSel) {
                    ctx.strokeStyle = '#8e44ad';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 3, ch - 3);
                }

                pRect(ctx, cx + 4, cy + 4, cw - 8, 34, '#4a235a');
                ctx.textAlign = 'left';
                ctx.fillStyle = '#f9e79f';
                ctx.font = "bold 14px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.name, cx + 14, cy + 26);

                pOutlinedRect(ctx, cx + cw - 92, cy + 10, 82, 22, opp.diffColor);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.diff, cx + cw - 51, cy + 25);

                pOutlinedRect(ctx, cx + 88, cy + 50, 84, 78, '#efe1c4');
                if (typeof drawBitmapCharacter === 'function') {
                    drawBitmapCharacter(cx + 112, cy + 62, opp.cfg, 'down', 0, false, 1.5, false);
                }

                ctx.textAlign = 'center';
                ctx.fillStyle = '#6c3483';
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                ctx.fillText(opp.title, cx + cw / 2, cy + 148);

                ctx.fillStyle = '#4a3a35';
                ctx.font = "12px 'Chakra Petch', sans-serif";
                const words = opp.desc.split(' ');
                let ln1 = '', ln2 = '';
                words.forEach((w) => {
                    if ((ln1 + ' ' + w).length <= 31) ln1 = (ln1 ? ln1 + ' ' : '') + w;
                    else ln2 = (ln2 ? ln2 + ' ' : '') + w;
                });
                ctx.fillText(ln1, cx + cw / 2, cy + 174, cw - 20);
                ctx.fillText(ln2, cx + cw / 2, cy + 192, cw - 20);

                pOutlinedRect(ctx, cx + 14, cy + 210, cw - 28, 56, '#f2e4c9');
                ctx.fillStyle = '#1e8449';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`💰 Thắng: ${fmtMoney(opp.prize)} · +12⚡ Thư giãn`, cx + cw / 2, cy + 232);
                ctx.fillStyle = '#b9770e';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(`❤️ +${opp.friendship} Tim · ⭐ +${opp.rep} Uy tín · -${opp.energy}⚡`, cx + cw / 2, cy + 254);

                pOutlinedRect(ctx, cx + 22, cy + 276, cw - 44, 26, isSel ? '#8e44ad' : '#bda583');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(isSel ? '▶ ĐANG CHỌN' : 'NHẤP ĐỂ CHỌN', cx + cw / 2, cy + 293);
            });

            const selOpp = DARTS_OPPONENTS[sel] || DARTS_OPPONENTS[0];
            pOutlinedRect(ctx, 96, 490, 584, 52, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`🎯 THÁCH ĐẤU PHI TIÊU: ${selOpp.name.toUpperCase()} [ENTER / E]`, 388, 522);

            pOutlinedRect(ctx, 696, 490, 208, 52, '#c84b31');
            ctx.fillText('🚪 THOÁT [Q]', 800, 522);
            return;
        }

        // Bảng phi tiêu bên trái
        drawDartboard(DART_CX, DART_CY, DART_R);

        // Vẽ các mũi phi tiêu đã cắm trên bảng
        for (const p of darts.pins) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = p.isPlayer ? '#f1c40f' : '#48dbfb';
            ctx.fill();
            ctx.strokeStyle = '#1b1d22';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Vạch ngắm ngang / dọc
        if (darts.phase === 'aim_x' || darts.phase === 'aim_y') {
            const lx = DART_CX + darts.aimX * (DART_R * 0.96);
            ctx.strokeStyle = darts.phase === 'aim_x' ? '#f1c40f' : 'rgba(241, 196, 15, 0.85)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(lx, DART_CY - DART_R - 8);
            ctx.lineTo(lx, DART_CY + DART_R + 8);
            ctx.stroke();
        }
        if (darts.phase === 'aim_y') {
            const ly = DART_CY + darts.aimY * (DART_R * 0.96);
            ctx.strokeStyle = '#2ecc71';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(DART_CX - DART_R - 8, ly);
            ctx.lineTo(DART_CX + DART_R + 8, ly);
            ctx.stroke();
        }

        // Panel tỷ số & đối thủ bên phải
        const rx = 516, ry = 112, rw = 388;
        pOutlinedRect(ctx, rx, ry, rw, 108, '#2c1e36');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f9e79f';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(`LƯỢT ${Math.min(darts.round, darts.maxRounds)}/${darts.maxRounds}${darts.round > 5 ? ' (HIỆP PHỤ!)' : ''}`, rx + rw / 2, ry + 24);

        ctx.fillStyle = '#f1c40f';
        ctx.font = "bold 26px 'Chakra Petch', sans-serif";
        ctx.fillText(String(darts.pTotal), rx + 96, ry + 64);
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('⭐ BẠN (Vàng)', rx + 96, ry + 90);

        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 18px 'Chakra Petch', sans-serif";
        ctx.fillText('VS', rx + rw / 2, ry + 62);

        ctx.fillStyle = '#48dbfb';
        ctx.font = "bold 26px 'Chakra Petch', sans-serif";
        ctx.fillText(String(darts.aTotal), rx + rw - 96, ry + 64);
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText(`🤖 ${darts.opp.name}`, rx + rw - 96, ry + 90);

        // Bảng điểm từng lượt
        pOutlinedRect(ctx, rx, ry + 118, rw, 94, '#fcf5e6');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#5c4033';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('Lượt:', rx + 14, ry + 140);
        ctx.fillStyle = '#b9770e';
        ctx.fillText('Bạn:', rx + 14, ry + 168);
        ctx.fillStyle = '#1f618d';
        ctx.fillText(darts.opp.name + ':', rx + 14, ry + 194);

        const cols = Math.max(5, darts.pScores.length);
        for (let i = 0; i < cols; i++) {
            const tx = rx + 118 + i * 52;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#7f8c8d';
            ctx.fillText(`L${i + 1}`, tx, ry + 140);
            ctx.fillStyle = '#8b3a2b';
            ctx.fillText(darts.pScores[i] !== undefined ? String(darts.pScores[i]) : '-', tx, ry + 168);
            ctx.fillStyle = '#1f618d';
            ctx.fillText(darts.aScores[i] !== undefined ? String(darts.aScores[i]) : '-', tx, ry + 194);
        }

        // Gió sân thượng + thông báo lượt
        pOutlinedRect(ctx, rx, ry + 222, rw, 50, '#eef7fa');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1b4f72';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        const windTxt = darts.windX === 0
            ? '💨 Gió sân thượng: Êm gió (0)'
            : `💨 Gió đẩy ${darts.windX > 0 ? 'sang PHẢI ▶' : 'sang TRÁI ◀'} (${Math.abs(darts.windX)}px) — nhớ trừ hao!`;
        ctx.fillText(windTxt, rx + rw / 2, ry + 252);

        pOutlinedRect(ctx, rx, ry + 282, rw, 74, darts.phase === 'ai_turn' ? '#d6eaf8' : '#fef9e7');
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText(darts.lastCallout, rx + rw / 2, ry + 314, rw - 24);
        ctx.fillStyle = '#6c584c';
        ctx.font = "12px 'Chakra Petch', sans-serif";
        ctx.fillText(
            darts.phase === 'ai_turn'
                ? `🤖 ${darts.opp.name} đang ngắm bắn...`
                : 'Click vào bảng hoặc nhấn [SPACE] để khóa tâm!',
            rx + rw / 2, ry + 340
        );

        // Kết quả trận đấu
        if (darts.phase === 'finished') {
            pOutlinedRect(ctx, 180, 174, 640, 260, 'rgba(255, 246, 229, 0.98)');
            ctx.textAlign = 'center';
            ctx.fillStyle = darts.won ? '#1e8449' : '#c0392b';
            ctx.font = "bold 22px 'Chakra Petch', sans-serif";
            ctx.fillText(
                darts.won ? '🏆 BẠN THẮNG KÈO PHI TIÊU!' : `🎯 ${darts.opp.name.toUpperCase()} THẮNG TRẬN NÀY!`,
                500, 214
            );
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`Tỷ số chung cuộc:  BẠN ${darts.pTotal}  —  ${darts.aTotal} ${darts.opp.name}`, 500, 250);

            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText(
                darts.won
                    ? (darts.rewardGiven
                        ? `💰 Thưởng: +${fmtMoney(darts.rewardMoney)} · +12⚡ Thư giãn · ✨ Buff Cảm Hứng!`
                        : `✅ +12⚡ Thư giãn & ❤️ +${darts.opp.friendship} Tim cùng ${darts.opp.name}!`)
                    : `❤️ Giao lưu +12 Tim cùng ${darts.opp.name} · Bấm [E] phục thù ngay!`,
                500, 288, 600
            );
            ctx.fillStyle = '#5c4033';
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`🏆 Kỷ lục điểm cao: ${state.dartsBestScore} ${darts.isNewBest ? '(MỚI!)' : ''}   ·   Tổng trận thắng: ${state.dartsWins}`, 500, 320);

            pOutlinedRect(ctx, 200, 364, 190, 44, '#4f8a46');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('🔄 Đấu Lại [E]', 295, 391);

            pOutlinedRect(ctx, 405, 364, 190, 44, '#2e86c1');
            ctx.fillText('👥 Đổi Đối Thủ [M]', 500, 391);

            pOutlinedRect(ctx, 610, 364, 190, 44, '#c84b31');
            ctx.fillText('🚪 Thoát [Q]', 705, 391);
        }

        // Nút điều khiển dưới cùng
        const btnLabel = darts.phase === 'aim_x'
            ? '🎯 KHÓA VẠCH NGANG [SPACE]'
            : (darts.phase === 'aim_y' ? '🎯 NÉM PHI TIÊU! [SPACE]' : `🤖 LƯỢT ${darts.opp.name.toUpperCase()}...`);
        pOutlinedRect(ctx, 96, 484, 412, 50, darts.phase === 'ai_turn' ? '#7f8c8d' : '#27ae60');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(btnLabel, 302, 515);

        pOutlinedRect(ctx, 524, 484, 216, 50, '#2e86c1');
        ctx.fillText('👥 Đổi Đối Thủ [M]', 632, 515);

        pOutlinedRect(ctx, 756, 484, 148, 50, '#c84b31');
        ctx.fillText('THOÁT [Q]', 830, 515);
    }

    function handleDartsPointerDown(mx, my) {
        if (!darts || (darts.phase !== 'aim_x' && darts.phase !== 'aim_y')) return false;
        // Khóa tâm ngang/dọc tức thì ngay khi ngón tay chạm (không bị trễ click trên điện thoại)
        if ((mx >= 96 && mx <= 508 && my >= 484 && my <= 534) ||
            Math.hypot(mx - DART_CX, my - DART_CY) <= DART_R + 24) {
            advanceDartsAction();
            return true;
        }
        return false;
    }

    function handleDartsClick(mx, my) {
        if (!darts) return true;
        if (mx >= 888 && mx <= 918 && my >= 62 && my <= 90) { closeActive(); GameAudio?.playModalClose?.(); return true; }
        if (darts.phase === 'select') {
            for (let i = 0; i < DARTS_OPPONENTS.length; i++) {
                const cx = 96 + i * 274;
                if (mx >= cx && mx <= cx + 260 && my >= 158 && my <= 470) {
                    if (darts.selectedIdx === i) launchDartsMatch(DARTS_OPPONENTS[i]);
                    else { darts.selectedIdx = i; selectedDartsIdx = i; GameAudio?.playClick?.(); }
                    return true;
                }
            }
            if (mx >= 96 && mx <= 680 && my >= 490 && my <= 542) {
                launchDartsMatch(DARTS_OPPONENTS[darts.selectedIdx ?? selectedDartsIdx]);
                return true;
            }
            if (mx >= 696 && mx <= 904 && my >= 490 && my <= 542) { closeActive(); GameAudio?.playModalClose?.(); return true; }
            return true;
        }
        if (mx >= 756 && mx <= 904 && my >= 484 && my <= 534) { closeActive(); GameAudio?.playModalClose?.(); return true; }
        if (darts.phase === 'finished') {
            if (mx >= 200 && mx <= 390 && my >= 364 && my <= 408) { launchDartsMatch(darts.opp); return true; }
            if (mx >= 405 && mx <= 595 && my >= 364 && my <= 408) { darts = { phase: 'select', selectedIdx: selectedDartsIdx }; GameAudio?.playClick?.(); return true; }
            if (mx >= 610 && mx <= 800 && my >= 364 && my <= 408) { closeActive(); GameAudio?.playModalClose?.(); return true; }
            return true;
        }
        if (mx >= 524 && mx <= 740 && my >= 484 && my <= 534) {
            darts = { phase: 'select', selectedIdx: selectedDartsIdx };
            GameAudio?.playClick?.();
            return true;
        }
        // Chạm bảng & nút Khóa/Ném tiêu đã xử lý tức thì ở pointerdown
        return true;
    }

    function handleDartsKeyDown(e) {
        const low = e.key.toLowerCase();
        if (darts.phase === 'select') {
            if (!e.repeat) {
                let idx = darts.selectedIdx ?? selectedDartsIdx;
                if (low === 'a' || e.key === 'ArrowLeft') idx = (idx + 2) % 3;
                else if (low === 'd' || e.key === 'ArrowRight') idx = (idx + 1) % 3;
                else if (e.key === '1' || e.key === '2' || e.key === '3') idx = Number(e.key) - 1;
                else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    launchDartsMatch(DARTS_OPPONENTS[idx]);
                    return true;
                } else return true;
                darts.selectedIdx = idx;
                selectedDartsIdx = idx;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (darts.phase === 'finished') {
            if (!e.repeat && (low === 'e' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); launchDartsMatch(darts.opp); }
            else if (!e.repeat && low === 'm') { darts = { phase: 'select', selectedIdx: selectedDartsIdx }; GameAudio?.playClick?.(); }
            return true;
        }
        if (!e.repeat && low === 'm') {
            darts = { phase: 'select', selectedIdx: selectedDartsIdx };
            GameAudio?.playClick?.();
            return true;
        }
        if (!e.repeat && (e.key === ' ' || low === 'e' || e.key === 'Enter')) {
            e.preventDefault();
            advanceDartsAction();
        }
        return true;
    }

    // =========================================================================
    // VẼ BIỂN HIỆU NGOÀI TRỜI & TƯƠNG TÁC BẢN ĐỒ
    // =========================================================================
    function drawWorldMarkers(c) {
        if (typeof currentZone === 'undefined') return;
        for (const sp of EXTRA_WORLD_SPOTS) {
            if (sp.zone !== currentZone) continue;
            pOutlinedRect(c, sp.x - 58, sp.y - 24, 116, 24, sp.bg);
            pRect(c, sp.x - 54, sp.y - 21, 108, 18, sp.fg);
            c.textAlign = 'center';
            c.fillStyle = PAL.OUTLINE;
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.fillText(`${sp.icon} ${sp.short}`, sp.x, sp.y - 8);
        }
    }

    function findStreetInteractable(zone, px, py) {
        for (const sp of EXTRA_WORLD_SPOTS) {
            if (sp.zone === zone && Math.hypot(px - sp.x, py - sp.y) < 76) {
                return { type: sp.type, label: sp.label, data: sp };
            }
        }
        return null;
    }

    function launchByType(type) {
        if (type === 'CARO_GAME') { startCaroGame(); return true; }
        if (type === 'ROAST_GAME') { startRoastGame(); return true; }
        if (type === 'BOAT_RACE') { startBoatRace(); return true; }
        if (type === 'DARTS_GAME') { startDartsGame(); return true; }
        return false;
    }

    function handleStreetWorldClick(zone, worldX, worldY) {
        for (const sp of EXTRA_WORLD_SPOTS) {
            if (sp.zone === zone && Math.abs(worldX - sp.x) <= 68 && Math.abs(worldY - sp.y) <= 32) {
                return launchByType(sp.type);
            }
        }
        return false;
    }

    // =========================================================================
    // VÒNG LẶP, INPUT & SAVE/LOAD
    // =========================================================================
    function updateFrame(stepDt) {
        if (activeGame === 'CARO') updateCaro(stepDt);
        else if (activeGame === 'ROAST') updateRoast(stepDt);
        else if (activeGame === 'BOAT') updateBoat(stepDt);
        else if (activeGame === 'DARTS') updateDarts(stepDt);
    }

    function drawModal() {
        if (activeGame === 'CARO') drawCaroModal();
        else if (activeGame === 'ROAST') drawRoastModal();
        else if (activeGame === 'BOAT') drawBoatModal();
        else if (activeGame === 'DARTS') drawDartsModal();
    }

    function handleKeyDown(e) {
        if (!activeGame) return false;
        const low = e.key.toLowerCase();
        if (low === 'q' || e.key === 'Escape') {
            closeActive();
            GameAudio?.playModalClose?.();
            return true;
        }
        if (activeGame === 'CARO') return handleCaroKeyDown(e);
        if (activeGame === 'ROAST') return handleRoastKeyDown(e);
        if (activeGame === 'BOAT') return handleBoatKeyDown(e);
        if (activeGame === 'DARTS') return handleDartsKeyDown(e);
        return true;
    }

    function handleKeyUp(e) {
        if (activeGame === 'ROAST') {
            const low = e.key.toLowerCase();
            if (e.key === ' ' || low === 'w' || e.key === 'ArrowUp') {
                roastHoldFire = false;
                return true;
            }
        }
        return false;
    }

    function handlePointerDown(mx, my, pointerId) {
        if (!activeGame) return false;
        if (activeGame === 'ROAST') return handleRoastPointerDown(mx, my, pointerId);
        if (activeGame === 'BOAT') return handleBoatPointerDown(mx, my, pointerId);
        if (activeGame === 'DARTS') return handleDartsPointerDown(mx, my);
        return false;
    }

    function handlePointerMove(mx, my, pointerId) {
        if (!activeGame) return;
        if (activeGame === 'BOAT') handleBoatPointerMove(mx, my, pointerId);
    }

    function handlePointerUp(pointerId) {
        if (pointerId === null || pointerId === undefined || roastFirePointerId === 'mouse' || pointerId === roastFirePointerId) {
            roastHoldFire = false;
            roastFirePointerId = null;
        }
        if (pointerId === null || pointerId === undefined || boatDragPointerId === 'mouse' || pointerId === boatDragPointerId) {
            boatDragPointerId = null;
        }
    }

    function handleClick(mx, my) {
        if (!activeGame) return false;
        if (activeGame === 'CARO') return handleCaroClick(mx, my);
        if (activeGame === 'ROAST') return handleRoastClick(mx, my);
        if (activeGame === 'BOAT') return handleBoatClick(mx, my);
        if (activeGame === 'DARTS') return handleDartsClick(mx, my);
        return true;
    }

    function exportData() {
        return {
            caroWins: state.caroWins || 0,
            caroRewardDay: state.caroRewardDay || 0,
            roastWins: state.roastWins || 0,
            roastBestScore: state.roastBestScore || 0,
            roastRewardDay: state.roastRewardDay || 0,
            boatWins: state.boatWins || 0,
            boatRewardDay: state.boatRewardDay || 0,
            boatMapRecords: state.boatMapRecords && typeof state.boatMapRecords === 'object'
                ? Object.fromEntries(Object.entries(state.boatMapRecords).map(([k, v]) => [k, { ...v }]))
                : {},
            dartsWins: state.dartsWins || 0,
            dartsBestScore: state.dartsBestScore || 0,
            dartsRewardDay: state.dartsRewardDay || 0
        };
    }

    function importData(data) {
        state = createDefaultExtraState();
        if (!data || typeof data !== 'object') return;
        state.caroWins = Number(data.caroWins) || 0;
        state.caroRewardDay = Number(data.caroRewardDay) || 0;
        state.roastWins = Number(data.roastWins) || 0;
        state.roastBestScore = Number(data.roastBestScore) || 0;
        state.roastRewardDay = Number(data.roastRewardDay) || 0;
        state.boatWins = Number(data.boatWins) || 0;
        state.boatRewardDay = Number(data.boatRewardDay) || 0;
        state.boatMapRecords = data.boatMapRecords && typeof data.boatMapRecords === 'object'
            ? Object.fromEntries(Object.entries(data.boatMapRecords).map(([k, v]) => [k, {
                bestTime: typeof v?.bestTime === 'number' ? v.bestTime : null,
                bestRank: Number(v?.bestRank) || 99,
                wins: Number(v?.wins) || 0
            }]))
            : {};
        state.dartsWins = Number(data.dartsWins) || 0;
        state.dartsBestScore = Number(data.dartsBestScore) || 0;
        state.dartsRewardDay = Number(data.dartsRewardDay) || 0;
    }

    function reset() {
        state = createDefaultExtraState();
        closeActive();
    }

    function getSummaryLines() {
        return [
            `• ♟️ Cờ Ca-rô: ${state.caroWins} thắng  ·  🔥 Rang Cà Phê: ${state.roastWins} thắng (${state.roastBestScore}đ)`,
            `• 🚣 Chèo Ghe: ${state.boatWins} vô địch  ·  🎯 Phi Tiêu: ${state.dartsWins} thắng (${state.dartsBestScore}đ)`
        ];
    }

    window.GameMinigamesExtra = {
        isOpen: () => Boolean(activeGame),
        getActiveGame: () => activeGame,
        closeAll: closeActive,
        reset,
        exportData,
        importData,
        updateFrame,
        drawModal,
        handleKeyDown,
        handleKeyUp,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        handleClick,
        drawWorldMarkers,
        findStreetInteractable,
        handleStreetWorldClick,
        launchByType,
        getSummaryLines,
        startCaroGame,
        startRoastGame,
        startBoatRace,
        startDartsGame
    };
})();
