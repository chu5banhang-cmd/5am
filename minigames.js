// minigames.js - Hệ thống Giải Trí Gắn Cơ Chế 5AM:
// 1. Vé Số Kiến Thiết Sài Gòn (+ Dò số trên Tivi lúc 16:30)
// 2. Câu Cá Bờ Kè & Hồ Sen (+ Giỏ cá, bán giá +25% tại Tiệm Cá / Ốc Đêm, Sổ Sưu Tập)
// 3. Đua Xe Đạp Bấm Giờ Ven Biển (Khu Đón Gió)
// 4. Pha Phin Thủ Công 3 Nhịp (+35% Tip, Uy tín, Thể lực)
// + Sợi dây liên kết: Buff "✨ Cảm Hứng Khởi Nghiệp" & "🚴 Chân Cứng Đá Mềm"

(function () {
    'use strict';

    // =========================================================================
    // DỮ LIỆU DANH MỤC: CÁ, VẬT PHẨM HIẾM, ĐIỂM CÂU & VÉ SỐ
    // =========================================================================
    const LOTTERY_PRICE = 10000;
    const LOTTERY_MAX_TICKETS = 3;
    const LOTTERY_DRAW_HOUR = 16.5; // 16:30 chiều — đúng giờ xổ số miền Nam

    const FISHING_SPOTS = [
        { id: 'park_lotus', zone: 'PARK', x: 440, y: 896, waterDir: 'down', name: 'Hồ Sen Công Viên', habitat: 'pond' },
        { id: 'canal_west', zone: 'CANAL_MARKET', x: 250, y: 1026, waterDir: 'down', name: 'Bờ Kênh Chợ Sớm', habitat: 'canal' },
        { id: 'canal_east', zone: 'CANAL_MARKET', x: 1680, y: 1026, waterDir: 'down', name: 'Bến Đò Chợ Kênh', habitat: 'canal' },
        { id: 'breeze_west', zone: 'BREEZE_AREA', x: 640, y: 780, waterDir: 'down', name: 'Bờ Kè Đón Gió Tây', habitat: 'sea' },
        { id: 'breeze_east', zone: 'BREEZE_AREA', x: 1520, y: 780, waterDir: 'down', name: 'Bờ Kè Đón Gió Đông', habitat: 'sea' },
        { id: 'mekong_quay', zone: 'MEKONG_QUAY', x: 520, y: 870, waterDir: 'down', name: 'Bến Ninh Kiều', habitat: 'river' },
        { id: 'vungtau_beach', zone: 'VUNGTAU_BAI_SAU', x: 520, y: 870, waterDir: 'down', name: 'Bãi Sau Vũng Tàu', habitat: 'sea' }
    ];

    const FISH_SPECIES = [
        // Hồ Sen Công Viên
        { id: 'ca_ro', name: 'Cá Rô Đồng', icon: '🐟', habitat: ['pond', 'canal'], rarity: 'common', price: 28000, minCm: 12, maxCm: 24, diff: 0.72, desc: 'Cá rô đồng kho tộ thơm nức mũi.' },
        { id: 'ca_loc', name: 'Cá Lóc Bông', icon: '🐠', habitat: ['pond', 'canal', 'river'], rarity: 'uncommon', price: 62000, minCm: 28, maxCm: 52, diff: 1.0, desc: 'Thịt chắc ngọt, nấu canh chua rất bén.' },
        { id: 'ca_chep_vang', name: 'Cá Chép Vàng Hồ Sen', icon: '🐡', habitat: ['pond'], rarity: 'rare', price: 145000, minCm: 24, maxCm: 48, diff: 1.28, desc: 'Ánh vảy vàng rực dưới tán sen chiều.' },
        // Chợ Kênh & Sông Miền Tây
        { id: 'ca_tre', name: 'Cá Trê Vàng', icon: '🐟', habitat: ['canal', 'river'], rarity: 'common', price: 32000, minCm: 18, maxCm: 36, diff: 0.78, desc: 'Cá trê nướng chấm mắm gừng hết sẩy.' },
        { id: 'tom_cang', name: 'Tôm Càng Xanh', icon: '🦐', habitat: ['canal', 'river'], rarity: 'uncommon', price: 85000, minCm: 16, maxCm: 30, diff: 1.08, desc: 'Gạch son béo ngậy, thương lái rất thích.' },
        { id: 'ca_dieu_hong', name: 'Cá Diêu Hồng', icon: '🐠', habitat: ['canal', 'pond'], rarity: 'uncommon', price: 54000, minCm: 22, maxCm: 38, diff: 0.92, desc: 'Sắc hồng tươi rực, chưng tương cực ngon.' },
        { id: 'ca_linh', name: 'Cá Linh Mùa Nước Nổi', icon: '🐟', habitat: ['river'], rarity: 'rare', price: 125000, minCm: 8, maxCm: 15, diff: 1.15, desc: 'Đặc sản trứ danh miền sông nước.' },
        // Bờ Kè Biển & Vũng Tàu
        { id: 'ca_bac_ma', name: 'Cá Bạc Má', icon: '🐟', habitat: ['sea'], rarity: 'common', price: 38000, minCm: 16, maxCm: 28, diff: 0.82, desc: 'Cá biển tươi rói câu ngay bờ kè.' },
        { id: 'muc_ong', name: 'Mực Ống Tươi', icon: '🦑', habitat: ['sea'], rarity: 'uncommon', price: 92000, minCm: 20, maxCm: 38, diff: 1.12, desc: 'Mực hấp gừng quán ốc đêm trả giá rất cao.' },
        { id: 'ca_mu_da', name: 'Cá Mú Đá Bờ Kè', icon: '🐡', habitat: ['sea'], rarity: 'rare', price: 185000, minCm: 35, maxCm: 68, diff: 1.38, desc: 'Hàng hiếm săn lùng của mọi quán hải sản!' },
        // Kho báu / Quà tặng NPC câu trúng ngẫu nhiên
        { id: 'vo_so_ngoc', name: 'Vỏ Ốc Xà Cừ', icon: '🐚', habitat: ['sea', 'pond'], rarity: 'treasure', price: 95000, minCm: 8, maxCm: 14, diff: 0.88, giftPoints: 45, desc: 'Óng ánh sắc biển — làm quà tặng NPC cực ý nghĩa!' },
        { id: 'phin_co_roi', name: 'Phin Nhôm Cổ Xưa', icon: '🏺', habitat: ['canal', 'pond', 'river', 'sea'], rarity: 'treasure', price: 160000, minCm: 10, maxCm: 12, diff: 1.15, giftPoints: 55, desc: 'Chiếc phin xưa chạm khắc Sài Gòn 1970, tặng NPC +55 tim!' }
    ];

    const RARITY_META = {
        common:   { label: 'Phổ thông', color: '#5d6d7e', bg: '#eef2f5' },
        uncommon: { label: 'Ngon lành', color: '#1e8449', bg: '#e8f8f0' },
        rare:     { label: 'Hàng hiếm', color: '#9b59b6', bg: '#f5eaf9' },
        treasure: { label: 'Kho báu 🎁', color: '#b9770e', bg: '#fef5e1' }
    };

    // Điểm đặt Quầy Vé Số tại Hẻm 54 & Cổng Đua Xe Đạp tại Khu Đón Gió
    const LOTTERY_STALL = { zone: 'HOME_STREET', x: 785, y: 406, w: 46, h: 42 };
    const BIKE_RACE_GATE = { zone: 'BREEZE_AREA', x: 1480, y: 448 };
    const BIKE_RACE_FEE = 30000;
    const BIKE_RACE_ENERGY = 10;

    // =========================================================================
    // TRẠNG THÁI LƯU TRỮ LÂU DÀI (ĐỒNG BỘ SAVE/LOAD)
    // =========================================================================
    function createDefaultState() {
        return {
            // Chế độ Pha Phin Thủ Công
            manualBrewMode: false,
            perfectBrews: 0,
            goodBrews: 0,
            totalManualBrews: 0,

            // Vé số kiến thiết
            lotteryDay: 1,
            lotteryTickets: [],       // [{ num: '07', checked: false, prize: 0, tier: '' }]
            lotteryDraw: null,        // { day, special: '42', first: '19', seconds: ['05','68','91'] }
            lotteryTotalWon: 0,
            lotteryWinsCount: 0,
            lotteryLastSummary: '',

            // Câu cá bờ kè
            fishBag: [],              // [{ id, name, icon, cm, price, rarity }]
            fishCollection: {},       // { fishId: { count, maxCm } }
            totalFishCaught: 0,
            fishSoldRevenue: 0,

            // Đua xe đạp đa bản đồ
            bestBikeTime: null,       // giây (vd: 19.4)
            bestBikeScore: 0,
            bikeRacesWon: 0,
            bikeRewardDay: 0,
            bikeMapRecords: {},       // { mapId: { bestTime, bestRank, wins } }

            // Sợi dây liên kết: Buff Giải Trí
            inspirationDay: 0,        // Hiệu lực tới hết ngày >= playerStats.day (nếu nhận sau 18h -> +1 ngày)
            bikeBuffDay: 0,           // Hiệu lực trong ngày playerStats.day
            festivalIntroSeenDay: 0   // Ngày đã xem intro lễ hội Công Viên (mỗi ngày lễ chỉ phát 1 lần)
        };
    }

    let state = createDefaultState();

    // =========================================================================
    // TRẠNG THÁI HOẠT ĐỘNG TẠM THỜI CỦA 4 MINIGAME + INTRO LỄ HỘI CÔNG VIÊN
    // =========================================================================
    let activeModal = null; // null | 'LOTTERY' | 'FISHING' | 'BIKE_RACE' | 'PHIN_BREW' | 'FESTIVAL_INTRO'

    // 1. State Modal Vé Số
    let lotterySelectedDigit1 = 0;
    let lotterySelectedDigit2 = 7;
    let tvRollAnim = 0; // >0 đang quay số trên Tivi

    // 2. State Minigame Câu Cá
    let fishing = null;
    let fishingHoldInput = false;

    // 3. State Minigame Đua Xe Đạp
    let bikeRace = null;
    let selectedBikeMapIndex = 0;

    // 4. State Minigame Pha Phin 3 Nhịp
    let phinBrew = null;

    // 5. State Cutscene Intro 10 Lễ Hội Công Viên
    let festivalIntro = null;

    // =========================================================================
    // HÀM TIỆN ÍCH CHUNG & BUFF LIÊN KẾT CƠ CHẾ
    // =========================================================================
    function fmtMoney(n) {
        return (Math.round(n || 0)).toLocaleString('vi-VN') + 'đ';
    }

    function pad2(n) {
        return String(Math.max(0, Math.min(99, Math.floor(n)))).padStart(2, '0');
    }

    function hasInspirationBuff() {
        if (typeof playerStats === 'undefined') return false;
        return state.inspirationDay >= playerStats.day;
    }

    function hasBikeBuff() {
        if (typeof playerStats === 'undefined') return false;
        return state.bikeBuffDay >= playerStats.day;
    }

    function grantInspirationBuff(sourceLabel) {
        if (typeof playerStats === 'undefined') return;
        const targetDay = playerStats.hour >= 18 ? playerStats.day + 1 : playerStats.day;
        const wasActive = state.inspirationDay >= targetDay;
        state.inspirationDay = Math.max(state.inspirationDay, targetDay);
        if (!wasActive) {
            const durText = targetDay > playerStats.day ? 'hôm nay & cả ngày mai' : 'cả ngày hôm nay';
            if (typeof addScreenPopup === 'function') {
                addScreenPopup(500, 126, `✨ ĐẦY CẢM HỨNG (+12% giá bán, -1⚡ pha chế)!`, '#f0b643');
            }
            if (typeof showToast === 'function' && sourceLabel) {
                showToast(`✨ ${sourceLabel} giúp bạn Đầy Cảm Hứng (${durText}: +12% giá cà phê & -1⚡ pha chế)!`, 260);
            }
        }
    }

    function grantBikeBuff() {
        if (typeof playerStats === 'undefined') return;
        state.bikeBuffDay = Math.max(state.bikeBuffDay, playerStats.day);
    }

    function getBrewPriceMultiplier() {
        return hasInspirationBuff() ? 1.12 : 1.0;
    }

    function getBrewEnergyBonusSave() {
        return hasInspirationBuff() ? 1 : 0;
    }

    function getMoveSpeedMultiplier() {
        return hasBikeBuff() ? 1.15 : 1.0;
    }

    // =========================================================================
    // 1. VÉ SỐ KIẾN THIẾT SÀI GÒN
    // =========================================================================
    function ensureLotteryForToday() {
        if (typeof playerStats === 'undefined') return;
        if (state.lotteryDay !== playerStats.day) {
            state.lotteryDay = playerStats.day;
            state.lotteryTickets = [];
            state.lotteryDraw = null;
        }
        if (playerStats.hour >= LOTTERY_DRAW_HOUR && !state.lotteryDraw) {
            generateLotteryDrawForDay(playerStats.day);
        }
    }

    function generateLotteryDrawForDay(day) {
        const used = new Set();
        const pick = () => {
            let v;
            do { v = pad2(Math.floor(Math.random() * 100)); } while (used.has(v));
            used.add(v);
            return v;
        };
        const special = pick();
        const first = pick();
        const seconds = [pick(), pick(), pick()];
        state.lotteryDraw = { day, special, first, seconds };
        return state.lotteryDraw;
    }

    function evaluateTicket(num, draw) {
        if (!draw) return { prize: 0, tier: '' };
        if (num === draw.special) return { prize: 2500000, tier: '🏆 GIẢI ĐỘC ĐẮC' };
        if (num === draw.first) return { prize: 800000, tier: '🥈 GIẢI NHẤT' };
        if (draw.seconds.includes(num)) return { prize: 250000, tier: '🥉 GIẢI NHÌ' };
        if (num[1] === draw.special[1]) return { prize: 40000, tier: '🎉 TRÚNG ĐUÔI ĐB' };
        return { prize: 0, tier: 'Chưa trúng' };
    }

    function buyLotteryTicket(numStr) {
        ensureLotteryForToday();
        if (playerStats.hour >= LOTTERY_DRAW_HOUR) {
            GameAudio?.playError();
            showToast('🎱 Đã qua 16:30 giờ quay số hôm nay! Về nhà bật Tivi dò số hoặc đợi 05:00 sáng mai mua tiếp.', 240);
            return false;
        }
        if (state.lotteryTickets.length >= LOTTERY_MAX_TICKETS) {
            GameAudio?.playError();
            showToast(`🎟️ Hôm nay bạn đã mua tối đa ${LOTTERY_MAX_TICKETS} tờ vé số rồi! Đợi 16:30 bật Tivi dò số nhé.`, 220);
            return false;
        }
        if (playerStats.money < LOTTERY_PRICE) {
            GameAudio?.playError();
            showToast(`⚠️ Cần ${fmtMoney(LOTTERY_PRICE)} để mua 1 tờ vé số kiến thiết.`);
            return false;
        }
        const chosen = numStr || `${lotterySelectedDigit1}${lotterySelectedDigit2}`;
        playerStats.money -= LOTTERY_PRICE;
        state.lotteryTickets.push({ num: chosen, checked: false, prize: 0, tier: '' });
        GameAudio?.playBuy ? GameAudio.playBuy() : GameAudio?.playCoin();
        addScreenPopup(110, 56, `-${fmtMoney(LOTTERY_PRICE)}`, '#e74c3c');
        showToast(`🎟️ Đã mua vé số Sài Gòn số [${chosen}] (${state.lotteryTickets.length}/${LOTTERY_MAX_TICKETS})! Sau 16:30 về nhà bật 📺 Tivi dò số nhé!`, 250);
        return true;
    }

    function checkAndClaimLotteryTickets(silentAuto = false) {
        ensureLotteryForToday();
        if (!state.lotteryDraw) {
            if (!silentAuto) {
                GameAudio?.playError();
                showToast('⏰ Xổ số Kiến Thiết TP.HCM mở thưởng lúc 16:30 mỗi ngày! Hãy quay lại sau 16:30.', 220);
            }
            return { totalWon: 0, checkedCount: 0, bestTier: '' };
        }
        let totalWon = 0;
        let checkedCount = 0;
        let bestTier = '';
        let hitJackpot = false;

        for (const tk of state.lotteryTickets) {
            if (tk.checked) continue;
            const res = evaluateTicket(tk.num, state.lotteryDraw);
            tk.checked = true;
            tk.prize = res.prize;
            tk.tier = res.tier;
            checkedCount += 1;
            if (res.prize > 0) {
                totalWon += res.prize;
                state.lotteryWinsCount += 1;
                if (res.prize >= 2500000) hitJackpot = true;
                if (!bestTier || res.prize > 40000) bestTier = res.tier;
            }
        }

        if (checkedCount > 0) {
            if (totalWon > 0) {
                playerStats.money += totalWon;
                if (typeof dailyReport !== 'undefined') dailyReport.revenue += totalWon;
                state.lotteryTotalWon += totalWon;
                state.lotteryLastSummary = `Trúng ${fmtMoney(totalWon)} (${bestTier})`;
                if (hitJackpot && typeof addCityReputation === 'function') {
                    addCityReputation(1);
                }
                if (!silentAuto) {
                    if (hitJackpot) GameAudio?.playGrandOpeningCelebration?.();
                    else GameAudio?.playUnlock?.();
                    addScreenPopup(500, 150, `🎟️ TRÚNG VÉ SỐ +${fmtMoney(totalWon)}!`, '#f0b643');
                    showToast(`🎉 CHÚC MỪNG! Vé số hôm nay trúng ${bestTier} — nhận ngay +${fmtMoney(totalWon)}!`, 320);
                    grantInspirationBuff('Trúng Vé Số Kiến Thiết');
                }
            } else {
                state.lotteryLastSummary = `ĐB ${state.lotteryDraw.special} — Chưa trúng`;
                if (!silentAuto) {
                    GameAudio?.playClick?.();
                    showToast(`🎱 Kết quả ĐB: [${state.lotteryDraw.special}] — Chúc bạn may mắn lần sau nhé!`, 220);
                }
            }
        }
        return { totalWon, checkedCount, bestTier };
    }

    function openLotteryModal() {
        ensureLotteryForToday();
        if (typeof closeAllModals === 'function') closeAllModals();
        activeModal = 'LOTTERY';
        lotterySelectedDigit1 = Math.floor(Math.random() * 10);
        lotterySelectedDigit2 = Math.floor(Math.random() * 10);
        GameAudio?.playModalOpen?.();
    }

    function drawLotteryModal() {
        ensureLotteryForToday();
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(18, 14, 16, 0.78)');
        drawStandardModalFrame({
            x: 170, y: 82, w: 660, h: 486,
            title: '🎟️ VÉ SỐ KIẾN THIẾT SÀI GÒN · 10.000đ / TỜ',
            titleSize: 17,
            closeButton: true
        });

        const pastDraw = playerStats.hour >= LOTTERY_DRAW_HOUR;
        ctx.textAlign = 'center';
        ctx.fillStyle = pastDraw ? '#c0392b' : '#2e6b3e';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(
            pastDraw
                ? '🎱 Đã tới 16:30 giờ mở thưởng hôm nay! Dò số ngay bên dưới hoặc trên 📺 Tivi ở nhà.'
                : `🌅 Chọn số may mắn 2 chữ số (00–99) · Tối đa ${LOTTERY_MAX_TICKETS} tờ/ngày · Quay thưởng lúc 16:30!`,
            500, 152, 620
        );

        // Khung chọn số (bên trái)
        pOutlinedRect(ctx, 196, 168, 290, 212, '#f6ead1');
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText('CHỌN CẶP SỐ MAY MẮN', 341, 194);

        // 2 ô chữ số với nút +/-
        const digits = [lotterySelectedDigit1, lotterySelectedDigit2];
        digits.forEach((d, idx) => {
            const dx = 256 + idx * 96;
            pOutlinedRect(ctx, dx, 206, 74, 28, '#ecd3ab');
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('▲', dx + 37, 225);

            pOutlinedRect(ctx, dx, 238, 74, 54, '#fffdf5');
            ctx.fillStyle = '#c84b31';
            ctx.font = "bold 32px 'Chakra Petch', sans-serif";
            ctx.fillText(String(d), dx + 37, 276);

            pOutlinedRect(ctx, dx, 296, 74, 28, '#ecd3ab');
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('▼', dx + 37, 315);
        });

        // Nút Ngẫu Nhiên & Nút Mua Vé
        pOutlinedRect(ctx, 212, 336, 118, 34, '#f0b643');
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('🎲 Ngẫu nhiên', 271, 358);

        const canBuy = !pastDraw && state.lotteryTickets.length < LOTTERY_MAX_TICKETS && playerStats.money >= LOTTERY_PRICE;
        pOutlinedRect(ctx, 338, 336, 134, 34, canBuy ? '#4f8a46' : '#95a5a6');
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`🎟️ MUA (${state.lotteryTickets.length}/${LOTTERY_MAX_TICKETS})`, 405, 358);

        // Khung cơ cấu giải & vé đã mua (bên phải)
        pOutlinedRect(ctx, 502, 168, 302, 212, '#fffdf5');
        ctx.fillStyle = '#2b5c6b';
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText('🏆 CƠ CẤU GIẢI THƯỞNG', 653, 192);
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('• Độc Đắc (trùng 2 số ĐB): 2.500.000đ', 518, 216, 272);
        ctx.fillText('• Giải Nhất (trùng 2 số G1): 800.000đ', 518, 236, 272);
        ctx.fillText('• Giải Nhì (3 số may mắn): 250.000đ', 518, 256, 272);
        ctx.fillText('• Trúng Đuôi (trùng số cuối ĐB): 40.000đ', 518, 276, 272);

        pRect(ctx, 518, 290, 270, 2, '#d9c4a3');
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`🎫 Vé hôm nay (${state.lotteryTickets.length}/${LOTTERY_MAX_TICKETS}):`, 518, 310);

        if (state.lotteryTickets.length === 0) {
            ctx.fillStyle = '#7a6354';
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText('Chưa mua tờ nào hôm nay.', 518, 334);
        } else {
            state.lotteryTickets.forEach((tk, idx) => {
                const ty = 330 + idx * 17;
                ctx.fillStyle = tk.prize > 0 ? '#1e8449' : PAL.OUTLINE;
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                const status = tk.checked
                    ? (tk.prize > 0 ? `→ ${tk.tier} +${fmtMoney(tk.prize)}` : '→ Chưa trúng')
                    : (pastDraw ? '→ Đã có kết quả!' : '→ Chờ 16:30');
                ctx.fillText(`• Số [${tk.num}]  ${status}`, 518, ty, 272);
            });
        }

        // Khung kết quả quay số hôm nay (dưới)
        pOutlinedRect(ctx, 196, 394, 608, 96, state.lotteryDraw ? '#e8f5e9' : '#f3e7d1');
        ctx.textAlign = 'center';
        if (state.lotteryDraw) {
            const d = state.lotteryDraw;
            ctx.fillStyle = '#8b3a2b';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText(`🎱 KẾT QUẢ XỔ SỐ NGÀY ${playerStats.dayOfYear}/100 (16:30)`, 500, 418);
            ctx.fillStyle = '#c0392b';
            ctx.font = "bold 16px 'Chakra Petch', sans-serif";
            ctx.fillText(`ĐB: [${d.special}]   ·   Giải Nhất: [${d.first}]   ·   Giải Nhì: [${d.seconds.join('] [')}]`, 500, 444, 584);

            const hasUnchecked = state.lotteryTickets.some((t) => !t.checked);
            if (hasUnchecked) {
                pOutlinedRect(ctx, 355, 454, 290, 30, '#4f8a46');
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 13px 'Chakra Petch', sans-serif";
                ctx.fillText('🎉 DÒ SỐ & LÃNH THƯỞNG NGAY', 500, 474);
            } else {
                ctx.fillStyle = '#2e6b3e';
                ctx.font = "bold 12px 'Chakra Petch', sans-serif";
                ctx.fillText(
                    state.lotteryTickets.length
                        ? '✅ Đã dò xong toàn bộ vé hôm nay! Hẹn sáng mai 05:00 mua vé mới.'
                        : '💡 Sáng mai mua vé trước 16:30 để thử vận may nhé!',
                    500, 474
                );
            }
        } else {
            ctx.fillStyle = '#5c4033';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('⏰ Lồng cầu Xổ Số Sài Gòn sẽ quay thưởng vào lúc 16:30 hôm nay', 500, 434);
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText('Sau 16:30, bạn có thể về nhà bật 📺 Tivi dò số hoặc ghé lại quầy này!', 500, 460);
        }

        // Nút Đóng
        pOutlinedRect(ctx, 430, 508, 140, 38, '#c84b31');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText('ĐÓNG [Q]', 500, 532);
    }

    function handleLotteryClick(mx, my) {
        if ((mx >= 788 && mx <= 818 && my >= 92 && my <= 120) ||
            (mx >= 430 && mx <= 570 && my >= 508 && my <= 546) ||
            mx < 170 || mx > 830 || my < 82 || my > 568) {
            activeModal = null;
            GameAudio?.playModalClose?.();
            return true;
        }
        // Chỉnh 2 chữ số
        for (let idx = 0; idx < 2; idx++) {
            const dx = 256 + idx * 96;
            if (mx >= dx && mx <= dx + 74) {
                if (my >= 206 && my <= 234) {
                    if (idx === 0) lotterySelectedDigit1 = (lotterySelectedDigit1 + 1) % 10;
                    else lotterySelectedDigit2 = (lotterySelectedDigit2 + 1) % 10;
                    GameAudio?.playClick?.();
                    return true;
                }
                if (my >= 296 && my <= 324) {
                    if (idx === 0) lotterySelectedDigit1 = (lotterySelectedDigit1 + 9) % 10;
                    else lotterySelectedDigit2 = (lotterySelectedDigit2 + 9) % 10;
                    GameAudio?.playClick?.();
                    return true;
                }
            }
        }
        // Ngẫu nhiên
        if (mx >= 212 && mx <= 330 && my >= 336 && my <= 370) {
            lotterySelectedDigit1 = Math.floor(Math.random() * 10);
            lotterySelectedDigit2 = Math.floor(Math.random() * 10);
            GameAudio?.playClick?.();
            return true;
        }
        // Mua vé
        if (mx >= 338 && mx <= 472 && my >= 336 && my <= 370) {
            buyLotteryTicket();
            return true;
        }
        // Dò số ngay trong modal
        if (state.lotteryDraw && state.lotteryTickets.some((t) => !t.checked) &&
            mx >= 355 && mx <= 645 && my >= 454 && my <= 484) {
            checkAndClaimLotteryTickets(false);
            return true;
        }
        return true;
    }

    // Dải Xổ Số tích hợp trực tiếp vào Tivi (drawTVModal)
    function drawTVLotteryStrip() {
        ensureLotteryForToday();
        const y = 446;
        pOutlinedRect(ctx, 238, y, 524, 62, state.lotteryDraw ? '#eaf7ea' : '#f4e9d4');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText('🎟️ XỔ SỐ KIẾN THIẾT TP.HCM (16:30)', 252, y + 20);

        if (tvRollAnim > 0) {
            tvRollAnim = Math.max(0, tvRollAnim - (typeof dt === 'number' ? dt : 1));
            const r1 = pad2(Math.floor(Math.random() * 100));
            const r2 = pad2(Math.floor(Math.random() * 100));
            ctx.fillStyle = '#c0392b';
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            ctx.fillText(`🎱 Đang quay lồng cầu...  ĐB: [${r1}]  ·  G1: [${r2}]`, 252, y + 46);
            if (tvRollAnim <= 0) {
                checkAndClaimLotteryTickets(false);
            }
            return;
        }

        if (state.lotteryDraw) {
            const d = state.lotteryDraw;
            const hasUnchecked = state.lotteryTickets.some((t) => !t.checked);
            ctx.fillStyle = '#2b1d16';
            ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`ĐB: [${d.special}] · G1: [${d.first}] · G2: [${d.seconds.join(', ')}]`, 252, y + 44, 340);

            if (hasUnchecked) {
                pOutlinedRect(ctx, 608, y + 13, 142, 36, '#4f8a46');
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
                ctx.fillText('🎱 DÒ SỐ NGAY', 679, y + 36);
            } else {
                ctx.textAlign = 'right';
                ctx.fillStyle = '#2e6b3e';
                ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
                ctx.fillText(
                    state.lotteryTickets.length ? `✅ Đã dò ${state.lotteryTickets.length} vé` : 'Chưa mua vé hôm nay',
                    750, y + 44, 155
                );
            }
        } else {
            const tks = state.lotteryTickets.map((t) => `[${t.num}]`).join(' ');
            ctx.fillStyle = '#5c4033';
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(
                tks ? `Vé đã mua: ${tks} · Đợi 16:30 mở thưởng trên Tivi!` : 'Mua vé 10k tại Cô Ba hoặc Quầy Vé Số Hẻm 54 trước 16:30!',
                252, y + 44, 500
            );
        }
    }

    function handleTVLotteryClick(mx, my) {
        ensureLotteryForToday();
        if (state.lotteryDraw && state.lotteryTickets.some((t) => !t.checked) &&
            mx >= 608 && mx <= 750 && my >= 459 && my <= 495 && tvRollAnim <= 0) {
            tvRollAnim = 42; // ~0.7 giây quay số hồi hộp
            GameAudio?.playOpeningCue?.();
            return true;
        }
        return false;
    }

    // =========================================================================
    // 2. CÂU CÁ BỜ KÈ & HỒ SEN
    // =========================================================================
    function pickFishForSpot(spot) {
        const pool = FISH_SPECIES.filter((f) => f.habitat.includes(spot.habitat));
        const isRainy = playerStats.weather === 'RAIN' || playerStats.weather === 'STORM';
        const weights = pool.map((f) => {
            if (f.rarity === 'common') return 48;
            if (f.rarity === 'uncommon') return isRainy ? 34 : 26;
            if (f.rarity === 'rare') return isRainy ? 16 : 9;
            return isRainy ? 10 : 6; // treasure
        });
        const totalW = weights.reduce((a, b) => a + b, 0);
        let r = Math.random() * totalW;
        for (let i = 0; i < pool.length; i++) {
            r -= weights[i];
            if (r <= 0) return pool[i];
        }
        return pool[0] || FISH_SPECIES[0];
    }

    function startFishing(spot) {
        if (!spot) return;
        if (coffeeCart && coffeeCart.isPushed) {
            GameAudio?.playError?.();
            showToast('⚠️ Hãy nhấn [G] đậu Xe Cà Phê trước khi ngồi câu cá nhé!');
            return;
        }
        if (playerStats.energy < 4) {
            GameAudio?.playError?.();
            showToast('⚡ Thể lực quá thấp (<4⚡)! Ăn nhẹ hoặc đi ngủ trước khi đi câu.');
            return;
        }
        if (typeof closeAllModals === 'function') closeAllModals();
        activeModal = 'FISHING';
        fishingHoldInput = false;

        const isRainy = playerStats.weather === 'RAIN' || playerStats.weather === 'STORM';
        fishing = {
            spot,
            phase: 'waiting', // waiting -> bite -> reeling -> result
            waitTimer: (isRainy ? 90 : 125) + Math.floor(Math.random() * 110), // ~1.5 - 3.8s
            biteTimer: 0,
            fish: null,
            // Thanh kéo cần (0..100, 0 ở đáy, 100 ở đỉnh)
            barPos: 32,
            barVel: 0,
            barHeight: 28,
            fishPos: 45,
            fishTarget: 55,
            fishMoveTimer: 30,
            progress: 32,
            caught: false,
            caughtItem: null,
            isNewRecord: false,
            isNewSpecies: false,
            bobPhase: 0
        };
        GameAudio?.playWaterSplash ? GameAudio.playWaterSplash() : GameAudio?.playModalOpen?.();
    }

    function finishFishingAttempt(success) {
        if (!fishing) return;
        playerStats.energy = Math.max(0, playerStats.energy - 4);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 15 / 60);

        fishing.phase = 'result';
        fishing.caught = success;

        if (!success) {
            GameAudio?.playError?.();
            return;
        }

        const sp = fishing.fish;
        const cm = Math.round(sp.minCm + Math.random() * (sp.maxCm - sp.minCm));
        const sizeMult = 0.85 + ((cm - sp.minCm) / Math.max(1, sp.maxCm - sp.minCm)) * 0.45;
        const finalVal = Math.round((sp.price * sizeMult) / 1000) * 1000;

        const prevRec = state.fishCollection[sp.id];
        fishing.isNewSpecies = !prevRec;
        fishing.isNewRecord = !prevRec || cm > prevRec.maxCm;
        state.fishCollection[sp.id] = {
            count: (prevRec?.count || 0) + 1,
            maxCm: Math.max(prevRec?.maxCm || 0, cm)
        };
        state.totalFishCaught += 1;

        const item = { id: sp.id, name: sp.name, icon: sp.icon, cm, price: finalVal, rarity: sp.rarity, giftPoints: sp.giftPoints || 0 };
        fishing.caughtItem = item;

        if (sp.rarity === 'treasure') {
            if (typeof purchasedGifts !== 'undefined') {
                purchasedGifts.push({ name: `${sp.icon} ${sp.name}`, points: sp.giftPoints || 45 });
            }
            GameAudio?.playUnlock?.();
            grantInspirationBuff(`Câu được ${sp.name}`);
        } else {
            state.fishBag.push(item);
            GameAudio?.playCoin?.();
            if (sp.rarity === 'rare' || fishing.isNewSpecies) {
                grantInspirationBuff(`Câu được ${sp.name}`);
            }
        }
    }

    function sellAllFish(bonusMult = 1.0, buyerLabel = 'Thương lái bờ kè') {
        if (!state.fishBag.length) {
            GameAudio?.playError?.();
            showToast('🧺 Giỏ cá đang trống! Ra Hồ Sen Công Viên, Chợ Kênh hoặc Bờ Kè Khu Đón Gió để câu cá nhé.');
            return 0;
        }
        const count = state.fishBag.length;
        const rawTotal = state.fishBag.reduce((s, f) => s + (f.price || 0), 0);
        const total = Math.round((rawTotal * bonusMult) / 1000) * 1000;
        state.fishBag = [];
        playerStats.money += total;
        if (typeof dailyReport !== 'undefined') dailyReport.revenue += total;
        state.fishSoldRevenue += total;
        GameAudio?.playCoin?.();
        addScreenPopup(110, 56, `+${fmtMoney(total)}`, '#2ecc71');
        const bonusTag = bonusMult > 1 ? ` (giá ưu đãi +${Math.round((bonusMult - 1) * 100)}%)` : '';
        showToast(`🐟 Đã bán ${count} con cá cho ${buyerLabel}${bonusTag} thu về +${fmtMoney(total)}!`, 260);
        return total;
    }

    function updateFishing(stepDt) {
        if (!fishing) return;
        fishing.bobPhase += 0.08 * stepDt;

        if (fishing.phase === 'waiting') {
            fishing.waitTimer -= stepDt;
            if (fishing.waitTimer <= 0) {
                fishing.phase = 'bite';
                fishing.biteTimer = 78; // ~1.3 giây để giật cần
                fishing.fish = pickFishForSpot(fishing.spot);
                GameAudio?.playFishBite ? GameAudio.playFishBite() : GameAudio?.playFestivalHit?.(true);
            }
        } else if (fishing.phase === 'bite') {
            fishing.biteTimer -= stepDt;
            if (fishing.biteTimer <= 0) {
                finishFishingAttempt(false);
            }
        } else if (fishing.phase === 'reeling') {
            const diff = fishing.fish?.diff || 1.0;
            // Vật lý thanh kéo nhẹ nhàng, dễ làm quen trên cả PC và Mobile
            const accel = fishingHoldInput ? 0.56 : -0.44;
            fishing.barVel = Math.max(-4.2, Math.min(4.2, fishing.barVel + accel * stepDt));
            fishing.barPos += fishing.barVel * stepDt;
            if (fishing.barPos < 0) { fishing.barPos = 0; fishing.barVel = 0; }
            if (fishing.barPos > 100 - fishing.barHeight) {
                fishing.barPos = 100 - fishing.barHeight;
                fishing.barVel *= -0.25;
            }

            // Chuyển động cá mượt theo độ khó
            fishing.fishMoveTimer -= stepDt;
            if (fishing.fishMoveTimer <= 0) {
                fishing.fishMoveTimer = Math.max(24, 62 - diff * 18) + Math.random() * 35;
                fishing.fishTarget = 8 + Math.random() * 82;
            }
            const fSpeed = (0.55 + diff * 0.45) * stepDt;
            const delta = fishing.fishTarget - fishing.fishPos;
            fishing.fishPos += Math.sign(delta) * Math.min(Math.abs(delta), fSpeed);

            const inZone = fishing.fishPos >= fishing.barPos - 3 && fishing.fishPos <= fishing.barPos + fishing.barHeight + 3;
            fishing.progress += (inZone ? 0.56 : -0.34) * stepDt;
            fishing.progress = Math.max(0, Math.min(100, fishing.progress));

            if (fishing.progress >= 100) {
                finishFishingAttempt(true);
            } else if (fishing.progress <= 0) {
                finishFishingAttempt(false);
            }
        }
    }

    function drawFishingModal() {
        if (!fishing) return;
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(12, 22, 28, 0.78)');
        drawStandardModalFrame({
            x: 170, y: 78, w: 660, h: 494,
            title: `🎣 CÂU CÁ · ${fishing.spot.name.toUpperCase()}`,
            titleSize: 17,
            closeButton: true
        });

        const isRainy = playerStats.weather === 'RAIN' || playerStats.weather === 'STORM';
        const bagVal = state.fishBag.reduce((s, f) => s + f.price, 0);

        // Thanh thông tin giỏ cá & thời tiết
        pOutlinedRect(ctx, 196, 134, 608, 34, isRainy ? '#d8eff5' : '#f3e7d1');
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(
            `🧺 Giỏ cá: ${state.fishBag.length} con (${fmtMoney(bagVal)})   ·   ${isRainy ? '🌧️ Trời mưa: Cá cắn nhanh & nhiều hàng hiếm!' : '☀️ Bờ nước êm ả · Phí mỗi lượt: -4⚡'}`,
            210, 156, 445
        );
        if (state.fishBag.length > 0 && fishing.phase !== 'reeling') {
            pOutlinedRect(ctx, 664, 138, 132, 26, '#4f8a46');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
            ctx.fillText('💰 Bán nhanh', 730, 156);
        }

        // Khung mặt nước pixel-art (bên trái)
        const wx = 196, wy = 180, ww = 390, wh = 290;
        pOutlinedRect(ctx, wx, wy, ww, wh, '#1d6f8a');
        // Bầu trời & bờ kè phía trên
        pRect(ctx, wx + 2, wy + 2, ww - 4, 72, isRainy ? '#546e7a' : '#8fd3e8');
        pRect(ctx, wx + 2, wy + 64, ww - 4, 18, '#a0876c');
        // Sóng nước
        pRect(ctx, wx + 2, wy + 82, ww - 4, wh - 84, '#298fb0');
        for (let r = 0; r < 6; r++) {
            const sy = wy + 102 + r * 30;
            const shift = Math.sin(fishing.bobPhase + r * 1.1) * 14;
            pRect(ctx, wx + 36 + (r % 2) * 50 + shift, sy, 86, 4, 'rgba(220, 248, 255, 0.35)');
            pRect(ctx, wx + 210 - shift, sy + 10, 62, 3, 'rgba(220, 248, 255, 0.28)');
        }
        // Cần câu & dây câu
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(wx + 24, wy + 76);
        ctx.lineTo(wx + 145, wy + 26);
        ctx.stroke();

        const bobX = wx + 215;
        const bobOffset = fishing.phase === 'bite'
            ? 14 + Math.sin(fishing.bobPhase * 5) * 6
            : Math.sin(fishing.bobPhase) * 4;
        const bobY = wy + 175 + bobOffset;

        ctx.strokeStyle = '#eef8ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx + 145, wy + 26);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        // Vòng gợn sóng quanh phao
        ctx.strokeStyle = fishing.phase === 'bite' ? '#fff3b0' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        const ringR = fishing.phase === 'bite' ? 18 + (tickCount % 16) * 1.5 : 10 + Math.sin(fishing.bobPhase) * 4;
        ctx.beginPath();
        ctx.ellipse(bobX, bobY + 4, ringR, ringR * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Phao câu đỏ trắng
        pOutlinedRect(ctx, bobX - 7, bobY - 12, 14, 12, '#e74c3c');
        pOutlinedRect(ctx, bobX - 7, bobY, 14, 10, '#ffffff');

        // Overlay trạng thái giữa mặt nước
        ctx.textAlign = 'center';
        if (fishing.phase === 'waiting') {
            pOutlinedRect(ctx, wx + 70, wy + 220, 250, 34, 'rgba(255, 246, 229, 0.94)');
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText('🌊 Đang chờ cá cắn câu...', wx + ww / 2, wy + 242);
        } else if (fishing.phase === 'bite') {
            pOutlinedRect(ctx, wx + 46, wy + 96, 298, 48, '#f0b643');
            ctx.fillStyle = '#7b241c';
            ctx.font = "bold 18px 'Chakra Petch', sans-serif";
            ctx.fillText('❗ CÁ CẮN! BẤM GIẬT CẦN!', wx + ww / 2, wy + 126);
        } else if (fishing.phase === 'reeling') {
            pOutlinedRect(ctx, wx + 46, wy + 220, 298, 38, 'rgba(255, 246, 229, 0.94)');
            ctx.fillStyle = '#1b4f72';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText('🎣 GIỮ Chuột / Space để kéo thanh lên!', wx + ww / 2, wy + 244);
        } else if (fishing.phase === 'result') {
            pOutlinedRect(ctx, wx + 22, wy + 78, ww - 44, 186, '#fff6e5');
            if (fishing.caught && fishing.caughtItem) {
                const it = fishing.caughtItem;
                const rm = RARITY_META[it.rarity] || RARITY_META.common;
                ctx.fillStyle = rm.color;
                ctx.font = "bold 14px 'Chakra Petch', sans-serif";
                ctx.fillText(
                    fishing.isNewSpecies ? `✨ LOÀI MỚI! (${rm.label})` : (fishing.isNewRecord ? `🏆 KỶ LỤC MỚI! (${rm.label})` : `🎉 CÂU THÀNH CÔNG! (${rm.label})`),
                    wx + ww / 2, wy + 106
                );
                ctx.fillStyle = PAL.OUTLINE;
                ctx.font = "bold 20px 'Chakra Petch', sans-serif";
                ctx.fillText(`${it.icon} ${it.name}`, wx + ww / 2, wy + 140, ww - 68);
                ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
                ctx.fillStyle = '#5c4033';
                ctx.fillText(
                    it.rarity === 'treasure'
                        ? `🎁 Đã thêm vào túi Quà Tặng NPC (+${it.giftPoints} thân thiết)!`
                        : `📏 Dài ${it.cm}cm  ·  Trị giá ~${fmtMoney(it.price)}`,
                    wx + ww / 2, wy + 168, ww - 68
                );
                ctx.fillStyle = '#2e6b3e';
                ctx.font = "12px 'Chakra Petch', sans-serif";
                ctx.fillText('Mẹo: Bán ở Tiệm Cá Chợ Kênh / Ốc Đêm Q.1 được +25% giá!', wx + ww / 2, wy + 194, ww - 68);
            } else {
                ctx.fillStyle = '#c0392b';
                ctx.font = "bold 18px 'Chakra Petch', sans-serif";
                ctx.fillText('💦 Cá vuột mất rồi!', wx + ww / 2, wy + 144);
                ctx.fillStyle = '#5c4033';
                ctx.font = "13px 'Chakra Petch', sans-serif";
                ctx.fillText('Bấm "Quăng Cần Lại" để thử vận may lần nữa nhé!', wx + ww / 2, wy + 178);
            }
            pOutlinedRect(ctx, wx + 95, wy + 210, 200, 38, '#4f8a46');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('🎣 Quăng Cần Lại [E]', wx + ww / 2, wy + 234);
        }

        // Khung thanh kéo cần (bên phải)
        const rx = 602, ry = 180, rw = 202, rh = 290;
        pOutlinedRect(ctx, rx, ry, rw, rh, '#f6ead1');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c382c';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText('THANH KÉO CẦN', rx + rw / 2, ry + 24);

        // Cột nước kéo cá
        const trackX = rx + 42, trackY = ry + 38, trackW = 54, trackH = 228;
        pOutlinedRect(ctx, trackX, trackY, trackW, trackH, '#1b4f72');

        // Thanh xanh của người chơi
        const barPxH = (fishing.barHeight / 100) * (trackH - 4);
        const barPxY = trackY + trackH - 2 - ((fishing.barPos + fishing.barHeight) / 100) * (trackH - 4);
        const inZone = fishing.phase === 'reeling' && fishing.fishPos >= fishing.barPos - 3 && fishing.fishPos <= fishing.barPos + fishing.barHeight + 3;
        pOutlinedRect(ctx, trackX + 4, barPxY, trackW - 8, barPxH, inZone ? '#58d68d' : '#f4d03f');

        // Biểu tượng con cá trên cột
        if (fishing.phase === 'reeling' || fishing.phase === 'bite') {
            const fishPxY = trackY + trackH - 6 - (fishing.fishPos / 100) * (trackH - 16);
            ctx.font = "bold 20px 'Chakra Petch', sans-serif";
            ctx.fillText(fishing.fish?.icon || '🐟', trackX + trackW / 2, fishPxY + 6);
        }

        // Thanh tiến độ bắt cá kế bên
        const progX = rx + 124, progY = ry + 38, progW = 26, progH = 228;
        pOutlinedRect(ctx, progX, progY, progW, progH, '#3b2b22');
        const fillH = Math.round((fishing.progress / 100) * (progH - 4));
        const progCol = fishing.progress > 65 ? '#2ecc71' : (fishing.progress > 30 ? '#f39c12' : '#e74c3c');
        if (fillH > 0) {
            pRect(ctx, progX + 2, progY + progH - 2 - fillH, progW - 4, fillH, progCol);
        }
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 11px 'Chakra Petch', sans-serif";
        ctx.fillText(`${Math.round(fishing.progress)}%`, progX + progW / 2, progY + progH + 16);

        // Nút thao tác lớn phía dưới (siêu tiện trên Mobile & chuột!)
        const actionBtnText = fishing.phase === 'waiting'
            ? '⏳ CHỜ PHAO GIẬT...'
            : fishing.phase === 'bite'
                ? '❗ GIẬT CẦN NGAY! [SPACE / CHẠM]'
                : fishing.phase === 'reeling'
                    ? (fishingHoldInput ? '⬆️ ĐANG KÉO LÊN...' : '🎣 GIỮ NÚT NÀY ĐỂ KÉO CẦN!')
                    : '🎣 QUĂNG CẦN LẠI [E / SPACE]';
        const actionBtnCol = fishing.phase === 'bite' ? '#e67e22'
            : fishing.phase === 'reeling' ? (fishingHoldInput ? '#27ae60' : '#2980b9')
            : fishing.phase === 'result' ? '#4f8a46' : '#7f8c8d';

        pOutlinedRect(ctx, 196, 488, 444, 52, actionBtnCol);
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(actionBtnText, 418, 519);

        pOutlinedRect(ctx, 656, 488, 148, 52, '#c84b31');
        ctx.fillText('RỜI BẾN [Q]', 730, 519);
    }

    function handleFishingPointerDown(mx, my) {
        if (!fishing) return true;
        // Nút đóng
        if ((mx >= 788 && mx <= 818 && my >= 88 && my <= 116) ||
            (mx >= 656 && mx <= 804 && my >= 488 && my <= 540)) {
            fishing = null;
            fishingHoldInput = false;
            activeModal = null;
            GameAudio?.playModalClose?.();
            return true;
        }
        // Nút bán nhanh cá
        if (state.fishBag.length > 0 && fishing.phase !== 'reeling' &&
            mx >= 664 && mx <= 796 && my >= 138 && my <= 164) {
            sellAllFish(1.0, 'Thương lái bờ kè');
            return true;
        }
        if (fishing.phase === 'bite') {
            fishing.phase = 'reeling';
            fishing.barPos = 36;
            fishing.barVel = 1.6;
            fishing.progress = 34;
            fishingHoldInput = true;
            GameAudio?.playFestivalHit?.(true);
            return true;
        }
        if (fishing.phase === 'reeling') {
            fishingHoldInput = true;
            return true;
        }
        if (fishing.phase === 'result') {
            if ((mx >= 196 && mx <= 640 && my >= 488 && my <= 540) ||
                (mx >= 291 && mx <= 491 && my >= 390 && my <= 428)) {
                startFishing(fishing.spot);
                return true;
            }
        }
        return true;
    }

    // =========================================================================
    // 3. GIẢI ĐUA XE ĐẠP 5AM — 4 BẢN ĐỒ & ĐUA CÙNG 3 ĐỐI THỦ AI
    // =========================================================================
    const BIKE_RACE_LANE_COUNT = 4;

    const BIKE_RIVAL_POOL = {
        anh_dat: {
            id: 'anh_dat', name: 'Anh Đạt', shortName: 'A.Đạt',
            tagBg: '#1f618d', bikeColor: '#2e86c1', genderIndex: 0,
            shirt: '#3498db', shadow: '#21618c', shorts: '#2c3e50', accessory: 'cap',
            dodgeSkill: 0.80, boostAggro: 0.65
        },
        nhat_long: {
            id: 'nhat_long', name: 'Nhật Long', shortName: 'N.Long',
            tagBg: '#b9770e', bikeColor: '#e67e22', genderIndex: 0,
            shirt: '#f39c12', shadow: '#b9770e', shorts: '#34495e', accessory: 'cap',
            dodgeSkill: 0.76, boostAggro: 0.78
        },
        minh_khoi: {
            id: 'minh_khoi', name: 'Minh Khôi', shortName: 'M.Khôi',
            tagBg: '#1e8449', bikeColor: '#27ae60', genderIndex: 0,
            shirt: '#2ecc71', shadow: '#1e8449', shorts: '#2b2f36', accessory: 'none',
            dodgeSkill: 0.72, boostAggro: 0.58
        },
        gia_bao: {
            id: 'gia_bao', name: 'Gia Bảo', shortName: 'G.Bảo',
            tagBg: '#7d3c98', bikeColor: '#9b59b6', genderIndex: 0,
            shirt: '#8e44ad', shadow: '#5b2c6f', shorts: '#1c1f26', accessory: 'cap',
            dodgeSkill: 0.84, boostAggro: 0.84
        },
        hai_yen: {
            id: 'hai_yen', name: 'Hải Yến', shortName: 'H.Yến',
            tagBg: '#c0392b', bikeColor: '#e74c3c', genderIndex: 1,
            shirt: '#e74c3c', shadow: '#922b21', shorts: '#2c2c34', accessory: 'hat',
            dodgeSkill: 0.82, boostAggro: 0.74
        },
        thao_nhi: {
            id: 'thao_nhi', name: 'Thảo Nhi', shortName: 'T.Nhi',
            tagBg: '#117864', bikeColor: '#16a085', genderIndex: 1,
            shirt: '#1abc9c', shadow: '#117864', shorts: '#2e3830', accessory: 'none',
            dodgeSkill: 0.87, boostAggro: 0.86
        }
    };

    const BIKE_RACE_MAPS = [
        {
            id: 'breeze_coast',
            name: 'Ven Biển Khu Đón Gió',
            shortName: 'Ven Biển',
            icon: '🌊',
            difficulty: 'DỄ',
            diffColor: '#27ae60',
            goalDist: 500,
            desc: 'Đường biển thoáng gió, tầm nhìn rộng — lý tưởng để làm nóng chân.',
            obstacleKinds: ['pothole', 'cone'],
            obstacleStepMin: 25,
            obstacleStepVar: 13,
            doubleHazardChance: 0.34,
            tripleHazardChance: 0.08,
            prizes: [250000, 140000, 70000, 40000],
            reps: [2, 1, 0, 0],
            rivals: [
                { key: 'anh_dat', baseSpeed: 21.1, boostSpeed: 28.4 },
                { key: 'nhat_long', baseSpeed: 20.1, boostSpeed: 27.6 },
                { key: 'minh_khoi', baseSpeed: 19.2, boostSpeed: 26.8 }
            ],
            theme: {
                border: '#1b7895',
                skyTop: '#2498ba',
                skyMid: '#37b4d4',
                shore: '#e6d4a8',
                road: '#5c666d',
                roadAlt: '#555f66',
                dash: '#f0d78c',
                curb: '#d9c8b2'
            }
        },
        {
            id: 'district1_night',
            name: 'Đại Lộ Đêm Quận 1',
            shortName: 'Phố Đêm Q1',
            icon: '🌃',
            difficulty: 'TRUNG BÌNH',
            diffColor: '#8e44ad',
            goalDist: 600,
            desc: 'Ánh đèn neon rực rỡ giữa lòng Sài Gòn, tránh rào chắn & vũng nước.',
            obstacleKinds: ['barrier', 'puddle'],
            obstacleStepMin: 23,
            obstacleStepVar: 12,
            doubleHazardChance: 0.44,
            tripleHazardChance: 0.14,
            prizes: [320000, 185000, 95000, 50000],
            reps: [2, 1, 1, 0],
            rivals: [
                { key: 'gia_bao', baseSpeed: 22.1, boostSpeed: 29.4 },
                { key: 'nhat_long', baseSpeed: 21.0, boostSpeed: 28.4 },
                { key: 'anh_dat', baseSpeed: 20.0, boostSpeed: 27.4 }
            ],
            theme: {
                border: '#1b263b',
                skyTop: '#0d1b2a',
                skyMid: '#1b263b',
                shore: '#415a77',
                road: '#2d343d',
                roadAlt: '#272d35',
                dash: '#48dbfb',
                curb: '#f39c12'
            }
        },
        {
            id: 'mekong_dyke',
            name: 'Đường Đê Miền Tây',
            shortName: 'Đê Miền Tây',
            icon: '🌾',
            difficulty: 'TRUNG BÌNH+',
            diffColor: '#d35400',
            goalDist: 650,
            desc: 'Hoàng hôn rực vàng ven sông, coi chừng đống rơm và vũng bùn đồng quê!',
            obstacleKinds: ['hay', 'mud'],
            obstacleStepMin: 22,
            obstacleStepVar: 11,
            doubleHazardChance: 0.48,
            tripleHazardChance: 0.18,
            prizes: [360000, 205000, 110000, 55000],
            reps: [2, 1, 1, 0],
            rivals: [
                { key: 'hai_yen', baseSpeed: 22.6, boostSpeed: 29.8 },
                { key: 'anh_dat', baseSpeed: 21.5, boostSpeed: 28.7 },
                { key: 'minh_khoi', baseSpeed: 20.4, boostSpeed: 27.6 }
            ],
            theme: {
                border: '#935116',
                skyTop: '#e67e22',
                skyMid: '#f5b041',
                shore: '#528246',
                road: '#8d6e53',
                roadAlt: '#82644a',
                dash: '#f9e79f',
                curb: '#5d8a45'
            }
        },
        {
            id: 'dalat_pass',
            name: 'Đèo Thông Đà Lạt',
            shortName: 'Đèo Đà Lạt',
            icon: '🌲',
            difficulty: 'KHÓ',
            diffColor: '#c0392b',
            goalDist: 700,
            desc: 'Đường đèo sương mờ tốc độ cao! Tận dụng núp gió & tăng tốc để vô địch.',
            obstacleKinds: ['rock', 'log'],
            obstacleStepMin: 20,
            obstacleStepVar: 11,
            doubleHazardChance: 0.52,
            tripleHazardChance: 0.24,
            prizes: [420000, 240000, 130000, 60000],
            reps: [3, 2, 1, 0],
            rivals: [
                { key: 'thao_nhi', baseSpeed: 23.4, boostSpeed: 30.6 },
                { key: 'gia_bao', baseSpeed: 22.2, boostSpeed: 29.5 },
                { key: 'hai_yen', baseSpeed: 21.2, boostSpeed: 28.4 }
            ],
            theme: {
                border: '#1e4637',
                skyTop: '#5b6c8f',
                skyMid: '#8ea4c8',
                shore: '#2d5a3f',
                road: '#4a5560',
                roadAlt: '#424c56',
                dash: '#ecf0f1',
                curb: '#a8432e'
            }
        }
    ];

    function getBikeMapById(mapId) {
        return BIKE_RACE_MAPS.find((m) => m.id === mapId) || BIKE_RACE_MAPS[0];
    }

    function hasFreeBikeForRace() {
        return (typeof ownedVehicles !== 'undefined' && ownedVehicles.has('bike')) ||
            (typeof ridingBicycle !== 'undefined' && ridingBicycle);
    }

    function getBikeRaceCardRect(index) {
        const col = index % 2;
        const row = Math.floor(index / 2);
        return {
            x: col === 0 ? 96 : 510,
            y: row === 0 ? 150 : 320,
            w: 394,
            h: 156
        };
    }

    function startBikeRace(directMapId) {
        if (coffeeCart && coffeeCart.isPushed) {
            GameAudio?.playError?.();
            showToast('⚠️ Hãy nhấn [G] đậu Xe Cà Phê trước khi tham gia đua xe đạp!');
            return;
        }
        if (typeof closeAllModals === 'function') closeAllModals();
        activeModal = 'BIKE_RACE';

        if (directMapId) {
            const idx = BIKE_RACE_MAPS.findIndex((m) => m.id === directMapId);
            if (idx >= 0) selectedBikeMapIndex = idx;
            launchBikeRaceMap(BIKE_RACE_MAPS[selectedBikeMapIndex]);
            return;
        }

        bikeRace = {
            phase: 'select',
            selectedIndex: selectedBikeMapIndex
        };
        GameAudio?.playClick?.();
    }

    function launchBikeRaceMap(map) {
        if (!map) map = BIKE_RACE_MAPS[0];
        const hasFreeBike = hasFreeBikeForRace();
        if (!hasFreeBike && playerStats.money < BIKE_RACE_FEE) {
            GameAudio?.playError?.();
            showToast(`🚲 Cần ${fmtMoney(BIKE_RACE_FEE)} phí mượn xe đua (miễn phí nếu bạn đã sở hữu Xe đạp)!`);
            return;
        }
        if (playerStats.energy < BIKE_RACE_ENERGY) {
            GameAudio?.playError?.();
            showToast(`⚡ Cần ít nhất ${BIKE_RACE_ENERGY}⚡ để tham gia chặng ${map.name}!`);
            return;
        }
        if (!hasFreeBike) {
            playerStats.money -= BIKE_RACE_FEE;
            addScreenPopup(110, 56, `-${fmtMoney(BIKE_RACE_FEE)}`, '#e74c3c');
        }

        const idx = BIKE_RACE_MAPS.findIndex((m) => m.id === map.id);
        if (idx >= 0) selectedBikeMapIndex = idx;

        // Tạo vật cản, xu & ô tăng tốc dọc đường đua (4 làn, luôn chừa ít nhất 1 làn thoáng)
        const entities = [];
        const obsKinds = map.obstacleKinds;
        for (let dist = 52; dist <= map.goalDist - 24; dist += map.obstacleStepMin + Math.floor(Math.random() * map.obstacleStepVar)) {
            const usedLanes = new Set();
            const lane = Math.floor(Math.random() * BIKE_RACE_LANE_COUNT);
            usedLanes.add(lane);
            const r = Math.random();
            if (r < 0.48) {
                const kind = obsKinds[Math.floor(Math.random() * obsKinds.length)];
                entities.push({ dist, lane, kind, isObstacle: true, hit: false, aiHits: {} });
            } else if (r < 0.77) {
                entities.push({ dist, lane, kind: 'coin', isObstacle: false, hit: false, aiHits: {} });
            } else {
                entities.push({ dist, lane, kind: 'boost', isObstacle: false, hit: false, aiHits: {} });
            }

            if (Math.random() < map.doubleHazardChance) {
                const avail = [0, 1, 2, 3].filter((l) => !usedLanes.has(l));
                const lane2 = avail[Math.floor(Math.random() * avail.length)];
                usedLanes.add(lane2);
                const isObs2 = Math.random() < 0.58;
                entities.push({
                    dist: dist + 2 + Math.floor(Math.random() * 4),
                    lane: lane2,
                    kind: isObs2 ? obsKinds[Math.floor(Math.random() * obsKinds.length)] : (Math.random() < 0.65 ? 'coin' : 'boost'),
                    isObstacle: isObs2,
                    hit: false,
                    aiHits: {}
                });
            }

            if (Math.random() < map.tripleHazardChance) {
                const avail = [0, 1, 2, 3].filter((l) => !usedLanes.has(l));
                if (avail.length > 1) {
                    const lane3 = avail[Math.floor(Math.random() * avail.length)];
                    const isObs3 = Math.random() < 0.62;
                    entities.push({
                        dist: dist + 5,
                        lane: lane3,
                        kind: isObs3 ? obsKinds[Math.floor(Math.random() * obsKinds.length)] : 'coin',
                        isObstacle: isObs3,
                        hit: false,
                        aiHits: {}
                    });
                }
            }
        }

        // Xếp 3 đối thủ AI ở 3 làn 0, 2, 3 và người chơi xuất phát ở làn 1
        const rivalStartLanes = [0, 2, 3];
        const rivals = map.rivals.map((spec, i) => {
            const prof = BIKE_RIVAL_POOL[spec.key] || BIKE_RIVAL_POOL.anh_dat;
            const startLane = rivalStartLanes[i % rivalStartLanes.length];
            return {
                id: prof.id,
                name: prof.name,
                shortName: prof.shortName,
                tagBg: prof.tagBg,
                bikeColor: prof.bikeColor,
                riderCfg: {
                    genderIndex: prof.genderIndex,
                    outfitIndex: 0,
                    outfits: [{ color: prof.shirt, shadow: prof.shadow, shorts: prof.shorts }],
                    accessoryIndex: 0,
                    accessories: [{ type: prof.accessory }]
                },
                baseSpeed: spec.baseSpeed,
                boostSpeed: spec.boostSpeed,
                dodgeSkill: prof.dodgeSkill,
                boostAggro: prof.boostAggro,
                distance: 0,
                lane: startLane,
                laneY: startLane,
                speed: 17.0,
                boostFuel: 45 + Math.random() * 20,
                boostTimer: 0,
                stunTimer: 0,
                laneCooldown: 12 + Math.floor(Math.random() * 18),
                paceJitter: (Math.random() - 0.5) * 0.7,
                jitterTimer: 90 + Math.random() * 90,
                finished: false,
                finishTime: null
            };
        });

        bikeRace = {
            phase: 'countdown', // select -> countdown -> racing -> finished
            selectedIndex: selectedBikeMapIndex,
            map,
            countdown: 120,     // 2 giây đếm ngược
            elapsedSec: 0,
            distance: 0,
            goalDist: map.goalDist,
            lane: 1,            // 0..3
            laneY: 1,           // vị trí nội suy mượt
            speed: 17.5,        // mét/giây
            boostFuel: 60,      // 0..100
            boostTimer: 0,
            stunTimer: 0,
            drafting: false,
            coins: 0,
            hits: 0,
            entities,
            rivals,
            popups: [],
            standings: [],
            playerRank: 1,
            medal: '',
            score: 0,
            rewardMoney: 0,
            rewardGiven: false,
            isNewBest: false
        };
        GameAudio?.playOpeningCue?.();
    }

    function addBikeRacePopup(text, color, offsetY = 0) {
        if (!bikeRace || !bikeRace.popups) return;
        bikeRace.popups.push({ text, color, life: 48, maxLife: 48, offsetY });
    }

    function triggerBikeBoost() {
        if (!bikeRace || bikeRace.phase !== 'racing') return;
        if (bikeRace.boostFuel >= 30 && bikeRace.boostTimer <= 0 && bikeRace.stunTimer <= 0) {
            bikeRace.boostFuel -= 30;
            bikeRace.boostTimer = 78; // ~1.3s tăng tốc
            addBikeRacePopup('⚡ BỨT TỐC!', '#f1c40f', -16);
            GameAudio?.playBikeWhoosh ? GameAudio.playBikeWhoosh() : GameAudio?.playFestivalHit?.(true);
        }
    }

    function getBikeRaceStandings(race) {
        if (!race || !race.rivals) return [];
        const playerLabel = (typeof playerConfig !== 'undefined' && playerConfig.name)
            ? playerConfig.name.trim() || 'Bạn'
            : 'Bạn';
        const racers = [
            {
                id: 'player',
                isPlayer: true,
                name: `${playerLabel} (Bạn)`,
                shortName: 'BẠN',
                tagBg: '#d35400',
                distance: race.distance,
                finished: race.phase === 'finished',
                finishTime: race.phase === 'finished' ? race.elapsedSec : null
            },
            ...race.rivals.map((rv) => ({
                id: rv.id,
                isPlayer: false,
                name: rv.name,
                shortName: rv.shortName,
                tagBg: rv.tagBg,
                distance: rv.distance,
                finished: rv.finished,
                finishTime: rv.finishTime
            }))
        ];
        racers.sort((a, b) => {
            if (a.finished && b.finished) return a.finishTime - b.finishTime;
            if (a.finished !== b.finished) return a.finished ? -1 : 1;
            return b.distance - a.distance;
        });
        return racers;
    }

    function finishBikeRace() {
        if (!bikeRace || !bikeRace.map) return;
        const map = bikeRace.map;
        bikeRace.phase = 'finished';
        playerStats.energy = Math.max(0, playerStats.energy - BIKE_RACE_ENERGY);
        playerStats.hour = Math.min(GAME_CONFIG.TIME.SLEEP_PENALTY_LIMIT - 0.05, playerStats.hour + 30 / 60);

        const t = Number(bikeRace.elapsedSec.toFixed(1));
        // Ước tính thời gian về đích chuẩn xác cho các đối thủ chưa cán đích
        for (const rv of bikeRace.rivals) {
            if (!rv.finished) {
                const remain = Math.max(0.5, map.goalDist - rv.distance);
                const estSpeed = Math.max(15, rv.baseSpeed * 0.96);
                rv.finished = true;
                rv.finishTime = bikeRace.elapsedSec + remain / estSpeed;
            }
        }

        const standings = getBikeRaceStandings(bikeRace);
        bikeRace.standings = standings;
        const rankIdx = Math.max(0, standings.findIndex((r) => r.isPlayer));
        const rank = rankIdx + 1;
        bikeRace.playerRank = rank;

        const baseParTime = map.goalDist / 16.5;
        const timeScore = Math.max(0, Math.round((baseParTime - t) * 42));
        const rankBonus = [300, 180, 90, 20][rankIdx] || 0;
        const score = Math.max(100, timeScore + rankBonus + bikeRace.coins * 35 - bikeRace.hits * 35);
        bikeRace.score = score;

        const medals = [
            '🥇 VÔ ĐỊCH HẠNG 1/4!',
            '🥈 Á QUÂN HẠNG 2/4!',
            '🥉 HẠNG 3/4 · ĐỔI MÀU HUY CHƯƠNG!',
            '🚲 HẠNG 4/4 · CỐ GẮNG LẦN SAU!'
        ];
        bikeRace.medal = medals[rankIdx] || medals[3];
        const reward = map.prizes[rankIdx] || 40000;
        const repPts = map.reps[rankIdx] || 0;

        // Cập nhật kỷ lục theo từng bản đồ + kỷ lục tổng
        if (!state.bikeMapRecords || typeof state.bikeMapRecords !== 'object') state.bikeMapRecords = {};
        const prevRec = state.bikeMapRecords[map.id] || { bestTime: null, bestRank: 99, wins: 0 };
        bikeRace.isNewBest = prevRec.bestTime === null || t < prevRec.bestTime;
        state.bikeMapRecords[map.id] = {
            bestTime: bikeRace.isNewBest ? t : prevRec.bestTime,
            bestRank: Math.min(prevRec.bestRank || 99, rank),
            wins: (prevRec.wins || 0) + (rank === 1 ? 1 : 0)
        };

        if (map.id === 'breeze_coast') {
            if (state.bestBikeTime === null || t < state.bestBikeTime) state.bestBikeTime = t;
        } else if (state.bestBikeTime === null) {
            state.bestBikeTime = t;
        }
        if (score > state.bestBikeScore) state.bestBikeScore = score;
        if (rank === 1) state.bikeRacesWon += 1;

        // Tránh spam tiền vô hạn: thưởng tiền + danh tiếng 1 lần/ngày, nhưng vẫn được đua phá kỷ lục & chinh phục 4 chặng!
        if (state.bikeRewardDay !== playerStats.day) {
            state.bikeRewardDay = playerStats.day;
            bikeRace.rewardMoney = reward;
            bikeRace.rewardGiven = true;
            playerStats.money += reward;
            if (typeof dailyReport !== 'undefined') dailyReport.revenue += reward;
            if (repPts > 0 && typeof addCityReputationPoints === 'function') {
                addCityReputationPoints(repPts);
            }
            addScreenPopup(110, 56, `+${fmtMoney(reward)}`, '#2ecc71');
            if (rank <= 2) {
                grantBikeBuff();
                if (rank === 1) grantInspirationBuff(`Vô Địch ${map.shortName}`);
            }
            GameAudio?.playUnlock?.();
        } else {
            bikeRace.rewardMoney = 0;
            bikeRace.rewardGiven = false;
            if (rank <= 2) grantBikeBuff();
            GameAudio?.playCoin?.();
        }
    }

    function updateBikeRival(rv, stepDt, dtSec) {
        if (rv.finished) return;
        const map = bikeRace.map;

        rv.jitterTimer -= stepDt;
        if (rv.jitterTimer <= 0) {
            rv.jitterTimer = 75 + Math.random() * 95;
            rv.paceJitter = (Math.random() - 0.5) * 1.1;
        }
        if (rv.stunTimer > 0) rv.stunTimer = Math.max(0, rv.stunTimer - stepDt);
        if (rv.boostTimer > 0) rv.boostTimer = Math.max(0, rv.boostTimer - stepDt);
        if (rv.laneCooldown > 0) rv.laneCooldown = Math.max(0, rv.laneCooldown - stepDt);
        rv.boostFuel = Math.min(100, rv.boostFuel + 0.13 * stepDt);

        // AI né chướng ngại & tìm ô tăng tốc
        if (rv.laneCooldown <= 0 && rv.stunTimer <= 0) {
            let hazardAhead = false;
            for (const ent of bikeRace.entities) {
                if (!ent.isObstacle || ent.aiHits[rv.id]) continue;
                const ahead = ent.dist - rv.distance;
                if (ahead > 2 && ahead < 30 && ent.lane === rv.lane) {
                    hazardAhead = true;
                    break;
                }
            }
            if (hazardAhead && Math.random() < rv.dodgeSkill) {
                // Chọn làn kế cận an toàn nhất
                const candidates = [rv.lane - 1, rv.lane + 1].filter((l) => l >= 0 && l < BIKE_RACE_LANE_COUNT);
                const safe = candidates.filter((cand) => {
                    for (const ent of bikeRace.entities) {
                        if (!ent.isObstacle || ent.aiHits[rv.id]) continue;
                        const ahead = ent.dist - rv.distance;
                        if (ahead > -2 && ahead < 26 && ent.lane === cand) return false;
                    }
                    return true;
                });
                const pick = safe.length ? safe[Math.floor(Math.random() * safe.length)] : candidates[Math.floor(Math.random() * candidates.length)];
                if (typeof pick === 'number') {
                    rv.lane = pick;
                    rv.laneCooldown = 16 + Math.floor(Math.random() * 14);
                }
            } else if (Math.random() < 0.04) {
                // Thỉnh thoảng đảo làn săn boost/xu ở làn bên cạnh
                for (const ent of bikeRace.entities) {
                    if (ent.isObstacle || ent.aiHits[rv.id]) continue;
                    const ahead = ent.dist - rv.distance;
                    if (ahead > 10 && ahead < 28 && Math.abs(ent.lane - rv.lane) === 1 && ent.kind === 'boost') {
                        rv.lane = ent.lane;
                        rv.laneCooldown = 26;
                        break;
                    }
                }
            }
        }

        // AI tự bứt tốc khi bị bỏ lại hoặc vào nước rút 160m cuối
        const inFinalSprint = rv.distance > map.goalDist - 160;
        const behindPlayer = bikeRace.distance - rv.distance > 14;
        if (rv.stunTimer <= 0 && rv.boostTimer <= 0 && rv.boostFuel >= 35) {
            const triggerProb = (inFinalSprint || behindPlayer ? 0.024 : 0.008) * rv.boostAggro * stepDt;
            if (Math.random() < triggerProb) {
                rv.boostFuel -= 30;
                rv.boostTimer = 64;
            }
        }

        // Rubber-banding nhẹ giữ cuộc đua gay cấn nhưng công bằng
        const gapToPlayer = rv.distance - bikeRace.distance;
        let rubberAdj = 0;
        if (gapToPlayer > 36) rubberAdj = -1.1;
        else if (gapToPlayer < -42) rubberAdj = 0.85;

        const targetSpeed = rv.stunTimer > 0
            ? 11.2
            : (rv.boostTimer > 0 ? rv.boostSpeed : rv.baseSpeed + rv.paceJitter + rubberAdj);
        rv.speed += (targetSpeed - rv.speed) * Math.min(1, 0.13 * stepDt);
        rv.laneY += (rv.lane - rv.laneY) * Math.min(1, 0.24 * stepDt);
        rv.distance += rv.speed * dtSec;

        // Va chạm vật thể cho AI (không tiêu thụ mất xu/boost của người chơi)
        for (const ent of bikeRace.entities) {
            if (ent.aiHits[rv.id]) continue;
            if (Math.abs(ent.dist - rv.distance) < 4.0 && Math.abs(ent.lane - rv.laneY) < 0.44) {
                ent.aiHits[rv.id] = true;
                if (ent.isObstacle) {
                    rv.stunTimer = 50;
                    rv.boostTimer = 0;
                } else if (ent.kind === 'boost') {
                    rv.boostFuel = Math.min(100, rv.boostFuel + 28);
                    rv.boostTimer = 58;
                } else if (ent.kind === 'coin') {
                    rv.boostFuel = Math.min(100, rv.boostFuel + 8);
                }
            }
        }

        if (rv.distance >= map.goalDist) {
            rv.distance = map.goalDist;
            rv.finished = true;
            rv.finishTime = bikeRace.elapsedSec;
        }
    }

    function updateBikeRace(stepDt) {
        if (!bikeRace || bikeRace.phase === 'select') return;
        const dtSec = (stepDt * 16.667) / 1000;

        if (bikeRace.phase === 'countdown') {
            bikeRace.countdown -= stepDt;
            if (bikeRace.countdown <= 0) {
                bikeRace.phase = 'racing';
                addBikeRacePopup('XUẤT PHÁT! 🚴', '#2ecc71', -18);
                GameAudio?.playFestivalHit?.(true);
            }
            return;
        }
        if (bikeRace.phase !== 'racing') return;

        bikeRace.elapsedSec += dtSec;
        bikeRace.laneY += (bikeRace.lane - bikeRace.laneY) * Math.min(1, 0.28 * stepDt);

        if (bikeRace.stunTimer > 0) bikeRace.stunTimer = Math.max(0, bikeRace.stunTimer - stepDt);
        if (bikeRace.boostTimer > 0) bikeRace.boostTimer = Math.max(0, bikeRace.boostTimer - stepDt);

        // Cập nhật 3 tay đua AI trước để tính núp gió
        for (const rv of bikeRace.rivals) {
            updateBikeRival(rv, stepDt, dtSec);
        }

        // Cơ chế Núp Gió (Drafting): bám sát phía sau 1 đối thủ cùng làn (5m..17m) -> hồi nhanh thanh Bứt Tốc + nhích tốc độ!
        let isDrafting = false;
        if (bikeRace.stunTimer <= 0) {
            for (const rv of bikeRace.rivals) {
                if (rv.finished) continue;
                const ahead = rv.distance - bikeRace.distance;
                if (ahead >= 4.5 && ahead <= 17.5 && Math.abs(rv.laneY - bikeRace.laneY) < 0.45) {
                    isDrafting = true;
                    break;
                }
            }
        }
        if (isDrafting && !bikeRace.drafting) {
            addBikeRacePopup('💨 NÚP GIÓ +⚡', '#5dade2', -14);
        }
        bikeRace.drafting = isDrafting;

        const fuelRegen = isDrafting ? 0.34 : 0.14;
        bikeRace.boostFuel = Math.min(100, bikeRace.boostFuel + fuelRegen * stepDt);

        const baseCruise = isDrafting ? 22.0 : 20.6;
        const targetSpeed = bikeRace.stunTimer > 0 ? 10.5 : (bikeRace.boostTimer > 0 ? 31.4 : baseCruise);
        bikeRace.speed += (targetSpeed - bikeRace.speed) * Math.min(1, 0.14 * stepDt);
        bikeRace.distance += bikeRace.speed * dtSec;

        // Cập nhật popup nổi
        for (let i = bikeRace.popups.length - 1; i >= 0; i--) {
            bikeRace.popups[i].life -= stepDt;
            if (bikeRace.popups[i].life <= 0) bikeRace.popups.splice(i, 1);
        }

        // Va chạm vật thể cho người chơi
        for (const ent of bikeRace.entities) {
            if (ent.hit) continue;
            if (Math.abs(ent.dist - bikeRace.distance) < 4.2 && Math.abs(ent.lane - bikeRace.laneY) < 0.45) {
                ent.hit = true;
                if (ent.kind === 'coin') {
                    bikeRace.coins += 1;
                    bikeRace.boostFuel = Math.min(100, bikeRace.boostFuel + 10);
                    addBikeRacePopup('+1 ★ · +10⚡', '#f4d03f', -10);
                    GameAudio?.playCoin?.();
                } else if (ent.kind === 'boost') {
                    bikeRace.boostFuel = Math.min(100, bikeRace.boostFuel + 35);
                    bikeRace.boostTimer = 68;
                    addBikeRacePopup('⚡ SIÊU TĂNG TỐC!', '#2ecc71', -18);
                    GameAudio?.playBikeWhoosh ? GameAudio.playBikeWhoosh() : GameAudio?.playFestivalHit?.(true);
                } else {
                    bikeRace.hits += 1;
                    bikeRace.stunTimer = 56;
                    bikeRace.boostTimer = 0;
                    addBikeRacePopup('💥 VA CHẠM!', '#e74c3c', -14);
                    GameAudio?.playError?.();
                }
            }
        }

        // Cập nhật thứ hạng trực tiếp
        const standings = getBikeRaceStandings(bikeRace);
        bikeRace.playerRank = Math.max(1, standings.findIndex((r) => r.isPlayer) + 1);

        if (bikeRace.distance >= bikeRace.goalDist) {
            bikeRace.distance = bikeRace.goalDist;
            finishBikeRace();
        }
    }

    function drawBikeTrackScenery(map, rx, ry, rw, scrollPx) {
        const th = map.theme;
        // Nền trời / nước / núi phần trên (66px)
        pRect(ctx, rx + 2, ry + 2, rw - 4, 42, th.skyTop);
        pRect(ctx, rx + 2, ry + 42, rw - 4, 16, th.skyMid);
        pRect(ctx, rx + 2, ry + 54, rw - 4, 14, th.shore);

        if (map.id === 'breeze_coast') {
            // Sóng biển lấp lánh
            for (let i = 0; i < 10; i++) {
                const wx = rx + ((i * 96 - (scrollPx * 0.25) % 960) + 960) % 960;
                pRect(ctx, wx, ry + 18 + (i % 2) * 14, 28, 3, 'rgba(255,255,255,0.45)');
            }
            // Cây dừa ven biển
            for (let i = 0; i < 6; i++) {
                const px = rx + 40 + ((i * 170 - (scrollPx * 0.45) % 1020) + 1020) % 1020;
                pRect(ctx, px, ry + 18, 8, 42, '#8c5d47');
                pRect(ctx, px - 14, ry + 12, 36, 10, '#4f8a46');
                pRect(ctx, px - 8, ry + 6, 24, 8, '#7bb357');
            }
        } else if (map.id === 'district1_night') {
            // Sao đêm
            for (let s = 0; s < 14; s++) {
                const sx = rx + 20 + ((s * 67) % (rw - 40));
                const sy = ry + 6 + ((s * 17) % 24);
                pRect(ctx, sx, sy, 2, 2, '#f9e79f');
            }
            // Tòa nhà cao tầng neon Quận 1 cuộn chậm
            const neonCols = ['#ff6b6b', '#48dbfb', '#feca57', '#ff9ff3', '#1dd1a1'];
            for (let i = 0; i < 9; i++) {
                const bx = rx - 20 + ((i * 112 - (scrollPx * 0.30) % 1008) + 1008) % 1008;
                const bh = 28 + (i % 3) * 11;
                const bw = 44 + (i % 2) * 16;
                pRect(ctx, bx, ry + 56 - bh, bw, bh, i % 2 === 0 ? '#16243a' : '#213552');
                // Biển neon trên nóc & cửa sổ sáng
                pRect(ctx, bx + 4, ry + 56 - bh + 3, bw - 8, 4, neonCols[i % neonCols.length]);
                for (let wy = ry + 56 - bh + 11; wy < ry + 50; wy += 7) {
                    pRect(ctx, bx + 6, wy, 5, 3, '#f9e79f');
                    pRect(ctx, bx + 18, wy, 5, 3, '#48dbfb');
                    if (bw > 50) pRect(ctx, bx + 32, wy, 5, 3, '#f9e79f');
                }
            }
            // Đèn đường cuộn nhanh hơn
            for (let i = 0; i < 6; i++) {
                const lx = rx + ((i * 165 - (scrollPx * 0.55) % 990) + 990) % 990;
                pRect(ctx, lx, ry + 26, 4, 34, '#7f8c8d');
                pRect(ctx, lx - 6, ry + 24, 16, 4, '#f9e79f');
                pRect(ctx, lx - 10, ry + 28, 24, 6, 'rgba(249, 231, 159, 0.25)');
            }
        } else if (map.id === 'mekong_dyke') {
            // Mặt trời hoàng hôn cố định xa xa
            pRect(ctx, rx + rw - 110, ry + 10, 26, 26, '#fdebd0');
            pRect(ctx, rx + rw - 106, ry + 14, 18, 18, '#fff7dc');
            // Dòng sông lấp lánh ánh chiều & ghe nhỏ
            pRect(ctx, rx + 2, ry + 34, rw - 4, 22, '#c87f3a');
            for (let i = 0; i < 4; i++) {
                const gx = rx + ((i * 240 - (scrollPx * 0.18) % 960) + 960) % 960;
                pRect(ctx, gx, ry + 42, 34, 6, '#5c3828');
                pRect(ctx, gx + 10, ry + 36, 12, 6, '#f2e8cf');
            }
            // Rặng dừa nước & tre ven đê
            for (let i = 0; i < 8; i++) {
                const tx = rx + ((i * 126 - (scrollPx * 0.48) % 1008) + 1008) % 1008;
                pRect(ctx, tx + 6, ry + 30, 5, 28, '#4a6b35');
                pRect(ctx, tx - 6, ry + 24, 28, 12, '#3d7a37');
                pRect(ctx, tx - 2, ry + 18, 20, 8, '#66a847');
            }
        } else if (map.id === 'dalat_pass') {
            // Dãy núi xa
            for (let i = 0; i < 5; i++) {
                const mx = rx - 40 + ((i * 210 - (scrollPx * 0.14) % 1050) + 1050) % 1050;
                pRect(ctx, mx, ry + 26, 120, 30, '#465878');
                pRect(ctx, mx + 24, ry + 14, 72, 16, '#506487');
                pRect(ctx, mx + 44, ry + 6, 32, 10, '#62799e');
            }
            // Sương mù mỏng
            pRect(ctx, rx + 2, ry + 40, rw - 4, 10, 'rgba(235, 245, 255, 0.25)');
            // Rừng thông Đà Lạt & cọc hộ lan đèo
            for (let i = 0; i < 10; i++) {
                const px = rx + ((i * 98 - (scrollPx * 0.46) % 980) + 980) % 980;
                pRect(ctx, px + 7, ry + 42, 5, 18, '#5d4037');
                pRect(ctx, px - 2, ry + 32, 22, 12, '#1e5631');
                pRect(ctx, px + 2, ry + 22, 14, 11, '#266d3e');
                pRect(ctx, px + 5, ry + 14, 8, 9, '#2e854b');
            }
            // Cọc tiêu hộ lan trắng-đỏ
            for (let i = 0; i < 12; i++) {
                const postX = rx + ((i * 80 - (scrollPx * 0.65) % 960) + 960) % 960;
                pRect(ctx, postX, ry + 56, 6, 10, '#ecf0f1');
                pRect(ctx, postX, ry + 58, 6, 3, '#c0392b');
            }
        }
    }

    function drawBikeObstacleEntity(ent, ex, ey) {
        if (ent.kind === 'pothole') {
            pOutlinedRect(ctx, ex - 18, ey - 10, 36, 20, '#363b40');
            pRect(ctx, ex - 12, ey - 5, 24, 10, '#222629');
        } else if (ent.kind === 'cone') {
            pOutlinedRect(ctx, ex - 13, ey - 13, 26, 26, '#e67e22');
            pRect(ctx, ex - 9, ey - 3, 18, 6, '#ffffff');
        } else if (ent.kind === 'barrier') {
            pOutlinedRect(ctx, ex - 18, ey - 12, 36, 24, '#e74c3c');
            pRect(ctx, ex - 14, ey - 6, 8, 12, '#f9e79f');
            pRect(ctx, ex + 4, ey - 6, 8, 12, '#f9e79f');
        } else if (ent.kind === 'puddle') {
            pOutlinedRect(ctx, ex - 20, ey - 9, 40, 18, '#1b4f72');
            pRect(ctx, ex - 14, ey - 4, 28, 8, '#48dbfb');
        } else if (ent.kind === 'hay') {
            pOutlinedRect(ctx, ex - 16, ey - 13, 32, 26, '#d4ac0d');
            pRect(ctx, ex - 12, ey - 5, 24, 4, '#b7950b');
            pRect(ctx, ex - 10, ey + 3, 20, 4, '#f7dc6f');
        } else if (ent.kind === 'mud') {
            pOutlinedRect(ctx, ex - 20, ey - 10, 40, 20, '#5c3d2e');
            pRect(ctx, ex - 13, ey - 5, 26, 10, '#3e2723');
        } else if (ent.kind === 'rock') {
            pOutlinedRect(ctx, ex - 15, ey - 12, 30, 24, '#7f8c8d');
            pRect(ctx, ex - 10, ey - 8, 12, 8, '#bdc3c7');
        } else if (ent.kind === 'log') {
            pOutlinedRect(ctx, ex - 19, ey - 9, 38, 18, '#6e473b');
            pRect(ctx, ex - 15, ey - 4, 30, 4, '#8d5b4c');
        } else if (ent.kind === 'coin') {
            pOutlinedRect(ctx, ex - 11, ey - 11, 22, 22, '#f1c40f');
            ctx.fillStyle = '#7d5a00';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText('★', ex, ey + 5);
        } else if (ent.kind === 'boost') {
            pOutlinedRect(ctx, ex - 15, ey - 12, 30, 24, '#2ecc71');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText('⚡', ex, ey + 5);
        }
    }

    function drawBikeSelectModal() {
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(10, 20, 30, 0.85)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: '🏁 GIẢI ĐUA XE ĐẠP 5AM · CHỌN BẢN ĐỒ & ĐỐI THỦ (4 TAY ĐUA)',
            titleSize: 16.5,
            closeButton: true
        });

        // Thanh thông tin phí + thể lực + số chặng đã chinh phục
        const hasFree = hasFreeBikeForRace();
        const wonMaps = BIKE_RACE_MAPS.filter((m) => (state.bikeMapRecords?.[m.id]?.wins || 0) > 0).length;
        pOutlinedRect(ctx, 96, 108, 808, 32, '#f6ead1');
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(
            `${hasFree ? '🚲 Miễn phí (đã có xe đạp)' : `💰 Phí mượn xe: ${fmtMoney(BIKE_RACE_FEE)}`}   ·   ⚡ Thể lực: -${BIKE_RACE_ENERGY}⚡   ·   👥 4 Tay Đua (Bạn + 3 AI)`,
            110, 129
        );
        ctx.textAlign = 'right';
        ctx.fillStyle = '#8b3a2b';
        ctx.fillText(`🏆 Đã vô địch: ${wonMaps}/${BIKE_RACE_MAPS.length} chặng`, 890, 129);

        // Lưới 2x2 hiển thị 4 bản đồ đua
        const selIdx = bikeRace.selectedIndex ?? selectedBikeMapIndex;
        BIKE_RACE_MAPS.forEach((map, idx) => {
            const rect = getBikeRaceCardRect(idx);
            const isSel = idx === selIdx;
            const rec = state.bikeMapRecords?.[map.id];

            pOutlinedRect(ctx, rect.x, rect.y, rect.w, rect.h, isSel ? '#fff3d1' : '#fcf5e6');
            if (isSel) {
                ctx.strokeStyle = '#e67e22';
                ctx.lineWidth = 3;
                ctx.strokeRect(rect.x + 1.5, rect.y + 1.5, rect.w - 3, rect.h - 3);
            }

            // Banner preview cảnh quan bản đồ
            pRect(ctx, rect.x + 4, rect.y + 4, rect.w - 8, 26, map.theme.skyTop);
            pRect(ctx, rect.x + 4, rect.y + 24, rect.w - 8, 6, map.theme.shore);
            pRect(ctx, rect.x + 4, rect.y + 30, rect.w - 8, 16, map.theme.road);
            for (let d = 0; d < 7; d++) {
                pRect(ctx, rect.x + 14 + d * 54, rect.y + 37, 24, 2, map.theme.dash);
            }

            // Tiêu đề bản đồ & nhãn độ khó
            ctx.textAlign = 'left';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
            ctx.fillText(`${map.icon} ${map.name} (${map.goalDist}m)`, rect.x + 13, rect.y + 23);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`${map.icon} ${map.name} (${map.goalDist}m)`, rect.x + 12, rect.y + 22);

            pOutlinedRect(ctx, rect.x + rect.w - 98, rect.y + 8, 88, 20, map.diffColor);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 11px 'Chakra Petch', sans-serif";
            ctx.fillText(map.difficulty, rect.x + rect.w - 54, rect.y + 22);

            // Mô tả ngắn
            ctx.textAlign = 'left';
            ctx.fillStyle = '#4a3a35';
            ctx.font = "12px 'Chakra Petch', sans-serif";
            ctx.fillText(map.desc, rect.x + 12, rect.y + 66, rect.w - 24);

            // Danh sách 3 đối thủ của bản đồ
            const rivalNames = map.rivals.map((r) => BIKE_RIVAL_POOL[r.key]?.name || r.key).join(', ');
            ctx.fillStyle = '#2c3e50';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText(`👥 Đối thủ: ${rivalNames}`, rect.x + 12, rect.y + 89, rect.w - 24);

            // Thưởng hạng 1 + Kỷ lục cá nhân
            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText(`🥇 Nhất: ${fmtMoney(map.prizes[0])} (+${map.reps[0]}⭐) · 🥈 Nhì: ${fmtMoney(map.prizes[1])}`, rect.x + 12, rect.y + 112, rect.w - 24);

            ctx.fillStyle = rec?.wins > 0 ? '#b9770e' : '#7f8c8d';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            const recText = rec && rec.bestTime !== null
                ? `🏆 Kỷ lục: ${rec.bestTime}s · Tốt nhất: Hạng #${rec.bestRank} (${rec.wins} lần vô địch)`
                : '📋 Chưa chinh phục chặng này — Nhấp để chọn!';
            ctx.fillText(recText, rect.x + 12, rect.y + 137, rect.w - 110);

            if (isSel) {
                pOutlinedRect(ctx, rect.x + rect.w - 94, rect.y + 122, 84, 24, '#e67e22');
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 11px 'Chakra Petch', sans-serif";
                ctx.fillText('▶ ĐANG CHỌN', rect.x + rect.w - 52, rect.y + 138);
            }
        });

        // Nút bắt đầu đua & thoát
        const selMap = BIKE_RACE_MAPS[selIdx] || BIKE_RACE_MAPS[0];
        pOutlinedRect(ctx, 96, 492, 584, 52, '#4f8a46');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 16px 'Chakra Petch', sans-serif";
        ctx.fillText(`🏁 BẮT ĐẦU ĐUA: ${selMap.icon} ${selMap.name.toUpperCase()} (${selMap.goalDist}m) [ENTER / E]`, 388, 524);

        pOutlinedRect(ctx, 696, 492, 208, 52, '#c84b31');
        ctx.fillText('🚪 THOÁT [Q]', 800, 524);
    }

    function drawBikeRaceModal() {
        if (!bikeRace) return;
        if (bikeRace.phase === 'select') {
            drawBikeSelectModal();
            return;
        }
        const map = bikeRace.map;
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(10, 20, 30, 0.85)');
        drawStandardModalFrame({
            x: 70, y: 52, w: 860, h: 546,
            title: `🏁 ${map.icon} ${map.name.toUpperCase()} (${bikeRace.goalDist}m) · 4 TAY ĐUA`,
            titleSize: 16.5,
            closeButton: true
        });

        // 1. HUD đường đua (Hạng trực tiếp + Thời gian + Quãng đường + Xu + Tốc độ + Thanh Bứt Tốc)
        pOutlinedRect(ctx, 96, 104, 808, 32, '#f6ead1');
        const rankColors = ['#d4ac0d', '#7f8c8d', '#b9770e', '#5d6d7e'];
        pOutlinedRect(ctx, 102, 108, 108, 24, rankColors[bikeRace.playerRank - 1] || '#5d6d7e');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`🏆 HẠNG ${bikeRace.playerRank}/4`, 156, 125);

        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(
            `⏱️ ${bikeRace.elapsedSec.toFixed(1)}s  ·  📏 ${Math.floor(bikeRace.distance)}/${bikeRace.goalDist}m  ·  🪙 ${bikeRace.coins}  ·  💨 ${Math.round(bikeRace.speed * 1.8)} km/h`,
            222, 125
        );

        // Thanh Boost
        ctx.textAlign = 'right';
        ctx.fillText(bikeRace.drafting ? '💨 NÚP GIÓ:' : '⚡ BỨT TỐC:', 756, 125);
        pOutlinedRect(ctx, 764, 112, 126, 16, '#3b2b22');
        pRect(
            ctx, 766, 114,
            Math.round((bikeRace.boostFuel / 100) * 122), 12,
            bikeRace.drafting ? '#5dade2' : (bikeRace.boostFuel >= 30 ? '#f39c12' : '#7f8c8d')
        );

        // 2. Thanh Mini-Map tiến độ của cả 4 tay đua (0m -> Đích)
        pOutlinedRect(ctx, 96, 140, 808, 20, '#2c221e');
        pRect(ctx, 108, 149, 764, 3, '#6e5c52');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f0d78c';
        ctx.font = "bold 11px 'Chakra Petch', sans-serif";
        ctx.fillText('🏁', 886, 154);

        for (const rv of bikeRace.rivals) {
            const pct = Math.max(0, Math.min(1, rv.distance / bikeRace.goalDist));
            const dotX = 108 + pct * 764;
            pOutlinedRect(ctx, dotX - 5, 144, 10, 11, rv.tagBg);
        }
        const pPct = Math.max(0, Math.min(1, bikeRace.distance / bikeRace.goalDist));
        const pDotX = 108 + pPct * 764;
        pOutlinedRect(ctx, pDotX - 6, 142, 12, 15, '#f39c12');
        pRect(ctx, pDotX - 3, 145, 6, 9, '#ffffff');

        // 3. Khung cảnh đường đua (4 làn + đối thủ AI + vật cản)
        const rx = 96, ry = 164, rw = 808, rh = 304;
        const roadY = ry + 68;
        const laneH = 57;
        const scrollPx = bikeRace.distance * 24;
        const playerScreenX = rx + 180;
        const pxPerMeter = 16;

        pOutlinedRect(ctx, rx, ry, rw, rh, map.theme.border);

        ctx.save();
        ctx.beginPath();
        ctx.rect(rx + 2, ry + 2, rw - 4, rh - 4);
        ctx.clip();

        // Cảnh quan parallax theo bản đồ
        drawBikeTrackScenery(map, rx, ry, rw, scrollPx);

        // Mặt đường 4 làn (xen kẽ nhẹ cho dễ nhìn)
        for (let l = 0; l < BIKE_RACE_LANE_COUNT; l++) {
            const ly = roadY + l * laneH;
            pRect(ctx, rx + 2, ly, rw - 4, laneH, l % 2 === 0 ? map.theme.road : map.theme.roadAlt);
        }
        // Highlight làn hiện tại của người chơi
        pRect(ctx, rx + 2, roadY + bikeRace.lane * laneH, rw - 4, laneH, 'rgba(255, 234, 167, 0.09)');

        // Vạch chia làn đứt quãng cuộn ngang
        for (let l = 1; l < BIKE_RACE_LANE_COUNT; l++) {
            const ly = roadY + l * laneH;
            for (let dash = -1; dash < 14; dash++) {
                const dx = rx + dash * 68 - (scrollPx % 68);
                if (dx + 34 > rx + 2 && dx < rx + rw - 4) {
                    pRect(ctx, dx, ly - 1, 34, 3, map.theme.dash);
                }
            }
        }
        // Lề đường dưới
        pRect(ctx, rx + 2, roadY + laneH * BIKE_RACE_LANE_COUNT, rw - 4, 8, map.theme.curb);

        // Vạch xuất phát (0m) & mốc cự ly mỗi 100m
        const startX = playerScreenX + (0 - bikeRace.distance) * pxPerMeter;
        if (startX >= rx - 20 && startX <= rx + rw + 20) {
            pRect(ctx, startX, roadY, 6, laneH * BIKE_RACE_LANE_COUNT, 'rgba(255,255,255,0.65)');
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        for (let m = 100; m < bikeRace.goalDist; m += 100) {
            const mxPos = playerScreenX + (m - bikeRace.distance) * pxPerMeter;
            if (mxPos >= rx - 20 && mxPos <= rx + rw + 20) {
                pRect(ctx, mxPos, roadY, 2, laneH * BIKE_RACE_LANE_COUNT, 'rgba(255,255,255,0.22)');
                ctx.fillText(`${m}m`, mxPos + 20, roadY + 14);
            }
        }

        // Vạch đích ca-rô
        const finishX = playerScreenX + (bikeRace.goalDist - bikeRace.distance) * pxPerMeter;
        if (finishX >= rx - 24 && finishX <= rx + rw + 24) {
            const rows = Math.ceil((laneH * BIKE_RACE_LANE_COUNT) / 16);
            for (let row = 0; row < rows; row++) {
                pRect(ctx, finishX, roadY + row * 16, 10, 16, row % 2 === 0 ? '#ffffff' : '#222222');
                pRect(ctx, finishX + 10, roadY + row * 16, 10, 16, row % 2 === 1 ? '#ffffff' : '#222222');
            }
        }

        // Vật cản & vật phẩm
        ctx.textAlign = 'center';
        for (const ent of bikeRace.entities) {
            if (ent.hit) continue;
            const ex = playerScreenX + (ent.dist - bikeRace.distance) * pxPerMeter;
            if (ex < rx - 26 || ex > rx + rw + 26) continue;
            const ey = roadY + ent.lane * laneH + laneH / 2;
            drawBikeObstacleEntity(ent, ex, ey);
        }

        // Vẽ cả 4 tay đua (sắp xếp theo laneY để chiều sâu tự nhiên)
        const drawList = [
            {
                isPlayer: true,
                laneY: bikeRace.laneY,
                screenX: playerScreenX,
                boostTimer: bikeRace.boostTimer,
                stunTimer: bikeRace.stunTimer,
                drafting: bikeRace.drafting,
                bikeColor: '#d35400',
                shortName: 'BẠN',
                tagBg: '#d35400',
                riderCfg: typeof playerConfig !== 'undefined' ? playerConfig : null
            },
            ...bikeRace.rivals.map((rv) => ({
                isPlayer: false,
                laneY: rv.laneY,
                screenX: playerScreenX + (rv.distance - bikeRace.distance) * pxPerMeter,
                boostTimer: rv.boostTimer,
                stunTimer: rv.stunTimer,
                drafting: false,
                bikeColor: rv.bikeColor,
                shortName: rv.shortName,
                tagBg: rv.tagBg,
                riderCfg: rv.riderCfg
            }))
        ];
        drawList.sort((a, b) => a.laneY - b.laneY);

        for (const r of drawList) {
            if (r.screenX < rx - 46 || r.screenX > rx + rw + 46) continue;
            const ryPos = roadY + r.laneY * laneH + laneH / 2 + 2;
            if (r.drafting) {
                pRect(ctx, r.screenX + 18, ryPos - 10, 44, 3, 'rgba(93, 173, 226, 0.7)');
                pRect(ctx, r.screenX + 24, ryPos + 2, 36, 3, 'rgba(93, 173, 226, 0.55)');
            }
            if (r.boostTimer > 0) {
                pRect(ctx, r.screenX - 54, ryPos - 7, 34, 4, '#58d68d');
                pRect(ctx, r.screenX - 44, ryPos + 4, 26, 4, '#f4d03f');
            }
            const blink = r.stunTimer > 0 && Math.floor(tickCount / 4) % 2 === 0;
            if (!blink) {
                if (typeof drawBikeFrame === 'function') {
                    drawBikeFrame(ctx, r.screenX - 18, ryPos - 6, r.bikeColor);
                } else {
                    pOutlinedRect(ctx, r.screenX - 18, ryPos - 10, 36, 20, r.bikeColor);
                }
                if (typeof drawBitmapCharacter === 'function' && r.riderCfg) {
                    drawBitmapCharacter(r.screenX - 16, ryPos - 28, r.riderCfg, 'right', 0, false, 1.22, true);
                }
            }
            // Nhãn tên nhỏ trên đầu mỗi tay đua
            const pillW = r.isPlayer ? 40 : 48;
            pOutlinedRect(ctx, r.screenX - pillW / 2, ryPos - 44, pillW, 14, r.tagBg);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 9.5px 'Chakra Petch', sans-serif";
            ctx.fillText(r.shortName, r.screenX, ryPos - 34);
        }

        // Mũi tên báo vị trí đối thủ ngoài tầm camera (trái / phải)
        for (const rv of bikeRace.rivals) {
            const sx = playerScreenX + (rv.distance - bikeRace.distance) * pxPerMeter;
            const ryPos = roadY + rv.laneY * laneH + laneH / 2;
            const diffM = Math.round(rv.distance - bikeRace.distance);
            if (sx > rx + rw + 12) {
                pOutlinedRect(ctx, rx + rw - 102, ryPos - 10, 96, 18, rv.tagBg);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10px 'Chakra Petch', sans-serif";
                ctx.fillText(`${rv.shortName} +${diffM}m ▶`, rx + rw - 54, ryPos + 3);
            } else if (sx < rx - 12) {
                pOutlinedRect(ctx, rx + 6, ryPos - 10, 96, 18, rv.tagBg);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#ffffff';
                ctx.font = "bold 10px 'Chakra Petch', sans-serif";
                ctx.fillText(`◀ ${rv.shortName} ${diffM}m`, rx + 54, ryPos + 3);
            }
        }

        // Popup nổi khi ăn xu / núp gió / tăng tốc / va chạm
        const playerY = roadY + bikeRace.laneY * laneH + laneH / 2;
        for (const pop of bikeRace.popups) {
            const prog = 1 - pop.life / pop.maxLife;
            ctx.textAlign = 'center';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillStyle = 'rgba(0,0,0,0.65)';
            ctx.fillText(pop.text, playerScreenX + 1, playerY - 46 + pop.offsetY - prog * 24 + 1);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, playerScreenX, playerY - 46 + pop.offsetY - prog * 24);
        }

        ctx.restore();

        // 4. Đếm ngược hoặc Bảng Xếp Hạng Kết Quả (4 Tay Đua)
        if (bikeRace.phase === 'countdown') {
            pOutlinedRect(ctx, 320, 266, 360, 82, 'rgba(255, 246, 229, 0.96)');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#c0392b';
            ctx.font = "bold 24px 'Chakra Petch', sans-serif";
            const sec = Math.ceil(bikeRace.countdown / 60);
            ctx.fillText(sec > 0 ? `🏁 CHUẨN BỊ: ${sec}` : 'XUẤT PHÁT!', 500, 304);
            ctx.fillStyle = '#5c4033';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText('Mẹo: Bám sát sau đối thủ cùng làn để 💨 Núp Gió nạp Bứt Tốc!', 500, 332);
        } else if (bikeRace.phase === 'finished') {
            pOutlinedRect(ctx, 150, 122, 700, 344, 'rgba(255, 246, 229, 0.98)');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#8b3a2b';
            ctx.font = "bold 20px 'Chakra Petch', sans-serif";
            ctx.fillText(bikeRace.medal, 500, 154);

            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText(
                `${map.icon} ${map.name} (${map.goalDist}m)  ·  ⏱️ ${bikeRace.elapsedSec.toFixed(1)}s ${bikeRace.isNewBest ? '(🏆 KỶ LỤC MỚI!)' : ''}  ·  Điểm: ${bikeRace.score}`,
                500, 179
            );

            // Bảng xếp hạng 4 tay đua
            const winTime = bikeRace.standings[0]?.finishTime || bikeRace.elapsedSec;
            const rankIcons = ['🥇 #1', '🥈 #2', '🥉 #3', '🚲 #4'];
            bikeRace.standings.forEach((r, idx) => {
                const rowY = 194 + idx * 34;
                pOutlinedRect(ctx, 178, rowY, 644, 29, r.isPlayer ? '#fce3a2' : '#f7efe0');
                ctx.textAlign = 'left';
                ctx.fillStyle = r.isPlayer ? '#8b3a2b' : PAL.OUTLINE;
                ctx.font = "bold 13px 'Chakra Petch', sans-serif";
                ctx.fillText(rankIcons[idx] || `#${idx + 1}`, 192, rowY + 19);
                ctx.fillText(r.isPlayer ? `⭐ ${r.name}` : r.name, 268, rowY + 19);

                ctx.textAlign = 'right';
                const delta = Math.max(0, (r.finishTime || 0) - winTime);
                const deltaStr = idx === 0 ? 'VỀ NHẤT' : `+${delta.toFixed(1)}s`;
                ctx.fillStyle = idx === 0 ? '#1e8449' : '#6c584c';
                ctx.fillText(`⏱️ ${(r.finishTime || 0).toFixed(1)}s   (${deltaStr})`, 806, rowY + 19);
            });

            // Thưởng & thống kê
            ctx.textAlign = 'center';
            ctx.fillStyle = '#1e8449';
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            const rewardLine = bikeRace.rewardGiven
                ? `💰 Thưởng hạng #${bikeRace.playerRank}: +${fmtMoney(bikeRace.rewardMoney)}${bikeRace.playerRank <= 2 ? ' & Buff 🚴 Chân Cứng Đá Mềm (+15% tốc độ)' : ''}`
                : '🚴 Đã nhận thưởng giải hôm nay rồi · Thành tích & kỷ lục chặng đã được lưu!';
            ctx.fillText(rewardLine, 500, 354, 650);

            ctx.fillStyle = '#5c4033';
            ctx.font = "12.5px 'Chakra Petch', sans-serif";
            ctx.fillText(
                `🪙 Xu ăn được: ${bikeRace.coins}   ·   💥 Va chạm: ${bikeRace.hits}   ·   🏆 Kỷ lục chặng: ${state.bikeMapRecords?.[map.id]?.bestTime ?? bikeRace.elapsedSec.toFixed(1)}s`,
                500, 378
            );

            // 3 Nút hành động: Đua Lại / Đổi Bản Đồ / Thoát
            pOutlinedRect(ctx, 176, 404, 204, 42, '#4f8a46');
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 14px 'Chakra Petch', sans-serif";
            ctx.fillText('🔄 Đua Lại [E]', 278, 430);

            pOutlinedRect(ctx, 398, 404, 204, 42, '#2e86c1');
            ctx.fillText('🗺️ Đổi Bản Đồ [M]', 500, 430);

            pOutlinedRect(ctx, 620, 404, 204, 42, '#c84b31');
            ctx.fillText('🚪 Rời Đường Đua [Q]', 722, 430);
        }

        // 5. Thanh nút điều khiển lớn phía dưới (rất dễ bấm trên Mobile & chuột!)
        pOutlinedRect(ctx, 96, 480, 190, 52, '#ecd3ab');
        ctx.textAlign = 'center';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText('▲ Làn Trên [W/↑]', 191, 511);

        pOutlinedRect(ctx, 302, 480, 190, 52, '#ecd3ab');
        ctx.fillText('▼ Làn Dưới [S/↓]', 397, 511);

        pOutlinedRect(ctx, 508, 480, 232, 52, bikeRace.boostFuel >= 30 ? '#f39c12' : '#95a5a6');
        ctx.fillStyle = '#ffffff';
        ctx.fillText('⚡ BỨT TỐC [SPACE]', 624, 511);

        pOutlinedRect(ctx, 756, 480, 148, 52, '#c84b31');
        ctx.fillText('THOÁT [Q]', 830, 511);
    }

    let bikeRaceDragPointerId = null;

    function handleBikeRacePointerDown(mx, my, pointerId) {
        if (!bikeRace || (bikeRace.phase !== 'countdown' && bikeRace.phase !== 'racing')) return false;
        const roadY = 164 + 68;
        const laneH = 57;
        // Chạm hoặc kéo ngón tay trực tiếp trên 4 làn đường (không trễ click trên điện thoại)
        if (mx >= 96 && mx <= 904 && my >= roadY && my <= roadY + laneH * BIKE_RACE_LANE_COUNT) {
            const nextLane = Math.max(0, Math.min(BIKE_RACE_LANE_COUNT - 1, Math.floor((my - roadY) / laneH)));
            bikeRaceDragPointerId = pointerId ?? 'mouse';
            if (nextLane !== bikeRace.lane) {
                bikeRace.lane = nextLane;
                GameAudio?.playClick?.();
            }
            return true;
        }
        if (mx >= 96 && mx <= 286 && my >= 480 && my <= 532) {
            bikeRace.lane = Math.max(0, bikeRace.lane - 1);
            GameAudio?.playClick?.();
            return true;
        }
        if (mx >= 302 && mx <= 492 && my >= 480 && my <= 532) {
            bikeRace.lane = Math.min(BIKE_RACE_LANE_COUNT - 1, bikeRace.lane + 1);
            GameAudio?.playClick?.();
            return true;
        }
        if (mx >= 508 && mx <= 740 && my >= 480 && my <= 532) {
            triggerBikeBoost();
            return true;
        }
        return false;
    }

    function handleBikeRacePointerMove(mx, my, pointerId) {
        if (!bikeRace || bikeRaceDragPointerId === null) return;
        if (pointerId !== undefined && pointerId !== null && bikeRaceDragPointerId !== 'mouse' && pointerId !== bikeRaceDragPointerId) return;
        if (bikeRace.phase !== 'countdown' && bikeRace.phase !== 'racing') return;
        const roadY = 164 + 68;
        const laneH = 57;
        const nextLane = Math.max(0, Math.min(BIKE_RACE_LANE_COUNT - 1, Math.floor((my - roadY) / laneH)));
        if (nextLane !== bikeRace.lane) {
            bikeRace.lane = nextLane;
            GameAudio?.playClick?.();
        }
    }

    function handleBikeRaceClick(mx, my) {
        if (!bikeRace) return true;
        // Nút đóng X trên tiêu đề
        if (mx >= 888 && mx <= 918 && my >= 62 && my <= 90) {
            bikeRace = null;
            activeModal = null;
            GameAudio?.playModalClose?.();
            return true;
        }

        // Màn hình chọn bản đồ
        if (bikeRace.phase === 'select') {
            for (let i = 0; i < BIKE_RACE_MAPS.length; i++) {
                const r = getBikeRaceCardRect(i);
                if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
                    if (bikeRace.selectedIndex === i) {
                        launchBikeRaceMap(BIKE_RACE_MAPS[i]);
                    } else {
                        bikeRace.selectedIndex = i;
                        selectedBikeMapIndex = i;
                        GameAudio?.playClick?.();
                    }
                    return true;
                }
            }
            if (mx >= 96 && mx <= 680 && my >= 492 && my <= 544) {
                const idx = bikeRace.selectedIndex ?? selectedBikeMapIndex;
                launchBikeRaceMap(BIKE_RACE_MAPS[idx]);
                return true;
            }
            if (mx >= 696 && mx <= 904 && my >= 492 && my <= 544) {
                bikeRace = null;
                activeModal = null;
                GameAudio?.playModalClose?.();
                return true;
            }
            return true;
        }

        // Nút Thoát góc phải dưới
        if (mx >= 756 && mx <= 904 && my >= 480 && my <= 532) {
            bikeRace = null;
            activeModal = null;
            GameAudio?.playModalClose?.();
            return true;
        }

        if (bikeRace.phase === 'finished') {
            if (mx >= 176 && mx <= 380 && my >= 404 && my <= 446) {
                launchBikeRaceMap(bikeRace.map);
                return true;
            }
            if (mx >= 398 && mx <= 602 && my >= 404 && my <= 446) {
                bikeRace = { phase: 'select', selectedIndex: selectedBikeMapIndex };
                GameAudio?.playClick?.();
                return true;
            }
            if (mx >= 620 && mx <= 824 && my >= 404 && my <= 446) {
                bikeRace = null;
                activeModal = null;
                GameAudio?.playModalClose?.();
                return true;
            }
            return true;
        }

        // Làn đường & nút ▲/▼/Bứt tốc khi đang đua đã xử lý tức thì ở pointerdown để nhạy trên điện thoại
        return true;
    }

    // =========================================================================
    // 4. PHA PHIN THỦ CÔNG (3 NHỊP CHUẨN VỊ SÀI GÒN)
    // =========================================================================
    const PHIN_STEPS = [
        { title: 'Bước 1/3 · Ép Nắp Gài & Ủ Cà Phê', hint: 'Canh vạch vào vùng vàng để ủ nở đều bột phin!', zoneStart: 0.36, zoneEnd: 0.64, speed: 0.015 },
        { title: 'Bước 2/3 · Châm Nước Sôi Chuẩn Nhiệt', hint: 'Rót vừa đủ nước để cà phê chiết xuất đậm đà!', zoneStart: 0.38, zoneEnd: 0.62, speed: 0.019 },
        { title: 'Bước 3/3 · Nhỏ Giọt & Đánh Bọt Hoàn Hảo', hint: 'Chốt nhịp cuối tạo lớp bọt mịn thơm lừng!', zoneStart: 0.40, zoneEnd: 0.60, speed: 0.023 }
    ];

    function startPhinBrewMinigame(recipe, isVip, onComplete) {
        activeModal = 'PHIN_BREW';
        const speedMult = (recipe.mentorId ? 1.12 : 1.0) * (isVip ? 1.08 : 1.0);
        phinBrew = {
            recipe,
            isVip: Boolean(isVip),
            onComplete,
            stepIdx: 0,
            cursor: 0.08,
            dir: 1,
            speedMult,
            hits: [],          // ['perfect' | 'good' | 'ok']
            dripLevel: 0,      // 0..1 độ đầy ly cà phê
            feedbackText: '',
            feedbackTimer: 0,
            finished: false,
            finishDelay: 0
        };
        GameAudio?.playBrew?.();
    }

    function triggerPhinStepHit() {
        if (!phinBrew || phinBrew.finished) return;
        const step = PHIN_STEPS[phinBrew.stepIdx];
        const c = phinBrew.cursor;
        const center = (step.zoneStart + step.zoneEnd) / 2;
        const half = (step.zoneEnd - step.zoneStart) / 2;
        const dist = Math.abs(c - center);

        let grade = 'ok';
        if (dist <= half * 0.55) {
            grade = 'perfect';
            phinBrew.feedbackText = '🌟 CHUẨN PHIN VÀNG!';
            GameAudio?.playFestivalHit?.(true);
        } else if (dist <= half * 1.15) {
            grade = 'good';
            phinBrew.feedbackText = '👍 ĐẬM ĐÀ!';
            GameAudio?.playCoin?.();
        } else {
            grade = 'ok';
            phinBrew.feedbackText = '☕ HƠI LỆCH NHỊP';
            GameAudio?.playFestivalHit?.(false);
        }
        phinBrew.hits.push(grade);
        phinBrew.dripLevel = phinBrew.hits.length / PHIN_STEPS.length;
        phinBrew.feedbackTimer = 42;
        phinBrew.stepIdx += 1;

        if (phinBrew.stepIdx >= PHIN_STEPS.length) {
            phinBrew.finished = true;
            phinBrew.finishDelay = 34; // hiển thị kết quả 0.55 giây rồi trả về brewAndSellDrink
        } else {
            phinBrew.cursor = Math.random() < 0.5 ? 0.05 : 0.95;
            phinBrew.dir = phinBrew.cursor < 0.5 ? 1 : -1;
        }
    }

    function updatePhinBrew(stepDt) {
        if (!phinBrew) return;
        if (phinBrew.feedbackTimer > 0) phinBrew.feedbackTimer -= stepDt;
        if (phinBrew.finished) {
            phinBrew.finishDelay -= stepDt;
            if (phinBrew.finishDelay <= 0) {
                const perfectCount = phinBrew.hits.filter((h) => h === 'perfect').length;
                const goodOrBetter = phinBrew.hits.filter((h) => h === 'perfect' || h === 'good').length;
                let quality = 'normal';
                let tipMult = 0;
                let repBonus = 0;
                let energyRefund = 0;
                if (perfectCount >= 2 && goodOrBetter === 3) {
                    quality = 'perfect';
                    tipMult = 0.35;
                    repBonus = 2;
                    energyRefund = 1;
                    state.perfectBrews += 1;
                } else if (goodOrBetter >= 2) {
                    quality = 'good';
                    tipMult = 0.15;
                    repBonus = 1;
                    state.goodBrews += 1;
                }
                state.totalManualBrews += 1;

                const cb = phinBrew.onComplete;
                const recipe = phinBrew.recipe;
                phinBrew = null;
                activeModal = null;
                if (typeof cb === 'function') {
                    cb({ quality, tipMult, repBonus, energyRefund, recipe });
                }
            }
            return;
        }

        const step = PHIN_STEPS[phinBrew.stepIdx];
        phinBrew.cursor += phinBrew.dir * step.speed * phinBrew.speedMult * stepDt;
        if (phinBrew.cursor >= 1) { phinBrew.cursor = 1; phinBrew.dir = -1; }
        if (phinBrew.cursor <= 0) { phinBrew.cursor = 0; phinBrew.dir = 1; }
    }

    function drawPhinBrewModal() {
        if (!phinBrew) return;
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(20, 14, 10, 0.78)');
        drawStandardModalFrame({
            x: 200, y: 100, w: 600, h: 450,
            title: `☕ PHA PHIN THỦ CÔNG · ${phinBrew.recipe.icon} ${phinBrew.recipe.name}`,
            titleSize: 16.5,
            closeButton: true
        });

        // Vẽ minh họa Phin Nhôm & Ly Cà Phê Sài Gòn ở giữa
        const cx = 500, cy = 228;
        // Đĩa lót & ly thủy tinh
        pOutlinedRect(ctx, cx - 44, cy + 54, 88, 10, '#d5c7b2');
        pOutlinedRect(ctx, cx - 32, cy + 4, 64, 52, '#e3f2fd');
        // Mực cà phê nhỏ giọt trong ly
        const coffeeH = Math.round(phinBrew.dripLevel * 42);
        if (coffeeH > 0) {
            pRect(ctx, cx - 29, cy + 53 - coffeeH, 58, coffeeH, '#4a2511');
            pRect(ctx, cx - 29, cy + 53 - coffeeH, 58, 4, '#c89b6e'); // lớp bọt crema
        }
        // Giọt cà phê rơi
        const dropY = cy + 6 + ((tickCount * 2) % 34);
        pRect(ctx, cx - 2, dropY, 4, 7, '#3b1c0c');

        // Thân phin nhôm & nắp phin
        pOutlinedRect(ctx, cx - 40, cy - 3, 80, 9, '#b0bec5');
        pOutlinedRect(ctx, cx - 26, cy - 42, 52, 40, '#cfd8dc');
        pOutlinedRect(ctx, cx - 30, cy - 50, 60, 10, '#90a4ae');
        pOutlinedRect(ctx, cx - 6, cy - 58, 12, 8, '#607d8b');
        // Khói thơm bay lên
        const smokeShift = Math.sin(tickCount * 0.12) * 5;
        pRect(ctx, cx - 14 + smokeShift, cy - 72, 4, 12, 'rgba(255,255,255,0.6)');
        pRect(ctx, cx + 10 - smokeShift, cy - 78, 4, 14, 'rgba(255,255,255,0.5)');

        // Hiển thị 3 chấm kết quả 3 bước
        for (let i = 0; i < 3; i++) {
            const bx = 370 + i * 100;
            const res = phinBrew.hits[i];
            const col = res === 'perfect' ? '#f0b643' : (res === 'good' ? '#4f8a46' : (res === 'ok' ? '#95a5a6' : '#ecd3ab'));
            pOutlinedRect(ctx, bx, 304, 60, 26, col);
            ctx.textAlign = 'center';
            ctx.fillStyle = res ? '#ffffff' : PAL.OUTLINE;
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText(res === 'perfect' ? '🌟 Vàng' : (res === 'good' ? '👍 Đậm' : (res === 'ok' ? '☕ Ổn' : `Nhịp ${i + 1}`)), bx + 30, 322);
        }

        // Tiêu đề bước hiện tại
        const curStep = PHIN_STEPS[Math.min(phinBrew.stepIdx, PHIN_STEPS.length - 1)];
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 15px 'Chakra Petch', sans-serif";
        ctx.fillText(phinBrew.finished ? '✨ ĐANG HOÀN TẤT LY CÀ PHÊ...' : curStep.title, 500, 358);

        ctx.fillStyle = phinBrew.feedbackTimer > 0 ? '#1e8449' : '#5c4033';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(phinBrew.feedbackTimer > 0 ? phinBrew.feedbackText : curStep.hint, 500, 380);

        // Thanh timing
        const barX = 250, barY = 396, barW = 500, barH = 34;
        pOutlinedRect(ctx, barX, barY, barW, barH, '#6e4736');
        const goodStartX = barX + Math.round(curStep.zoneStart * barW);
        const goodW = Math.round((curStep.zoneEnd - curStep.zoneStart) * barW);
        pRect(ctx, goodStartX, barY + 2, goodW, barH - 4, '#4f8a46');
        // Vùng tâm Phin Vàng
        const perfW = Math.round(goodW * 0.52);
        const perfX = goodStartX + Math.round((goodW - perfW) / 2);
        pRect(ctx, perfX, barY + 2, perfW, barH - 4, '#f0b643');

        // Con trỏ di chuyển
        const curX = barX + Math.round(phinBrew.cursor * (barW - 8));
        pOutlinedRect(ctx, curX, barY - 4, 8, barH + 8, '#fffdf5');

        // Nút bấm lớn
        pOutlinedRect(ctx, 320, 452, 360, 56, phinBrew.finished ? '#7f8c8d' : '#c84b31');
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 17px 'Chakra Petch', sans-serif";
        ctx.fillText(phinBrew.finished ? '☕ ĐANG RA MÓN...' : '☕ BẤM CHUẨN NHỊP! [SPACE / E / CHẠM]', 500, 486);

        ctx.fillStyle = '#6e4736';
        ctx.font = "11.5px 'Chakra Petch', sans-serif";
        ctx.fillText('🌟 Phin Vàng (+35% Tip, +2 Uy tín, hoàn 1⚡)  ·  👍 Đậm (+15% Tip)  ·  Không bao giờ lỗ vốn!', 500, 530);
    }

    function handlePhinBrewClick(mx, my) {
        if (!phinBrew) return true;
        if (mx >= 758 && mx <= 788 && my >= 110 && my <= 138) {
            phinBrew = null;
            activeModal = null;
            GameAudio?.playModalClose?.();
            return true;
        }
        triggerPhinStepHit();
        return true;
    }

    // =========================================================================
    // VẼ CÁC MỐC TRÊN BẢN ĐỒ THẾ GIỚI & PHÁT HIỆN TƯƠNG TÁC
    // =========================================================================
    function drawWorldMarkers(c) {
        if (typeof currentZone === 'undefined') return;

        // 1. Quầy Vé Số Kiến Thiết tại Hẻm 54
        if (currentZone === LOTTERY_STALL.zone) {
            const s = LOTTERY_STALL;
            pOutlinedRect(c, s.x, s.y, s.w, s.h, '#f0b643');
            pRect(c, s.x + 4, s.y + 4, s.w - 8, 12, '#c84b31');
            pRect(c, s.x + 6, s.y + 19, s.w - 12, 18, '#fffdf5');
            c.textAlign = 'center';
            c.fillStyle = '#ffffff';
            c.font = "bold 9px 'Chakra Petch', sans-serif";
            c.fillText('VÉ SỐ', s.x + s.w / 2, s.y + 13);
            c.fillStyle = '#c84b31';
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.fillText('🎟️10k', s.x + s.w / 2, s.y + 32);
        }

        // 2. Các Bến Câu Cá theo khu vực
        for (const spot of FISHING_SPOTS) {
            if (spot.zone !== currentZone) continue;
            pOutlinedRect(c, spot.x - 24, spot.y - 10, 48, 22, '#9f7248');
            pRect(c, spot.x - 20, spot.y - 6, 40, 14, '#c29263');
            // Biển gỗ nhỏ
            pOutlinedRect(c, spot.x - 42, spot.y - 34, 84, 20, '#fff6e5');
            c.textAlign = 'center';
            c.fillStyle = '#1b4f72';
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.fillText('🎣 Câu Cá', spot.x, spot.y - 20);
        }

        // 3. Cổng Giải Đua Xe Đạp Ven Biển tại Khu Đón Gió
        if (currentZone === BIKE_RACE_GATE.zone) {
            const g = BIKE_RACE_GATE;
            pOutlinedRect(c, g.x - 62, g.y - 22, 124, 24, '#117864');
            pRect(c, g.x - 58, g.y - 19, 116, 18, '#f0b643');
            c.textAlign = 'center';
            c.fillStyle = PAL.OUTLINE;
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillText('🏁 Đua Xe Đạp [E]', g.x, g.y - 6);
        }

        // 4. Các điểm giải trí đối kháng mới (Cờ Ca-rô, Rang Cà Phê, Chèo Ghe, Phi Tiêu)
        window.GameMinigamesExtra?.drawWorldMarkers?.(c);
    }

    function findStreetInteractable(zone, px, py) {
        if (zone === LOTTERY_STALL.zone &&
            Math.hypot(px - (LOTTERY_STALL.x + 23), py - (LOTTERY_STALL.y + 24)) < 68) {
            return {
                type: 'LOTTERY_STALL',
                label: '🎟️ Quầy Vé Số Kiến Thiết Sài Gòn (10.000đ) · Nhấn [E] hoặc Click'
            };
        }
        if (zone === BIKE_RACE_GATE.zone &&
            Math.hypot(px - BIKE_RACE_GATE.x, py - BIKE_RACE_GATE.y) < 76) {
            return {
                type: 'BIKE_RACE',
                label: '🏁 Giải Đua Xe Đạp 5AM (4 Bản Đồ · Đua Cùng Đối Thủ) · Nhấn [E] hoặc Click'
            };
        }
        for (const spot of FISHING_SPOTS) {
            if (spot.zone === zone && Math.hypot(px - spot.x, py - spot.y) < 76) {
                return {
                    type: 'FISHING_SPOT',
                    data: spot,
                    label: `🎣 ${spot.name} · Nhấn [E] hoặc Click để thả cần câu cá`
                };
            }
        }
        const extraInter = window.GameMinigamesExtra?.findStreetInteractable?.(zone, px, py);
        if (extraInter) return extraInter;
        return null;
    }

    function handleStreetWorldClick(zone, worldX, worldY) {
        if (zone === LOTTERY_STALL.zone &&
            worldX >= LOTTERY_STALL.x - 14 && worldX <= LOTTERY_STALL.x + LOTTERY_STALL.w + 14 &&
            worldY >= LOTTERY_STALL.y - 18 && worldY <= LOTTERY_STALL.y + LOTTERY_STALL.h + 14) {
            openLotteryModal();
            return true;
        }
        if (zone === BIKE_RACE_GATE.zone &&
            Math.abs(worldX - BIKE_RACE_GATE.x) <= 72 && Math.abs(worldY - BIKE_RACE_GATE.y) <= 32) {
            startBikeRace();
            return true;
        }
        for (const spot of FISHING_SPOTS) {
            if (spot.zone === zone && Math.hypot(worldX - spot.x, worldY - spot.y) <= 58) {
                startFishing(spot);
                return true;
            }
        }
        if (window.GameMinigamesExtra?.handleStreetWorldClick?.(zone, worldX, worldY)) {
            return true;
        }
        return false;
    }

    // =========================================================================
    // VẼ BADGE BUFF TRÊN HUD & TAB SỔ TAY GIẢI TRÍ
    // =========================================================================
    function drawActiveBuffBadges() {
        const badges = [];
        if (hasInspirationBuff()) {
            badges.push({ text: '✨ Cảm Hứng (+12% giá, -1⚡)', bg: '#f6d57a', fg: '#5a3210' });
        }
        if (hasBikeBuff()) {
            badges.push({ text: '🚴 Chân Cứng (+15% tốc độ)', bg: '#b6e2d3', fg: '#134e4a' });
        }
        if (!badges.length) return;
        let y = (typeof activeDeliveryOrder !== 'undefined' && activeDeliveryOrder ? 152 : 118) + (typeof vipRushTimer !== 'undefined' && vipRushTimer > 0 ? 32 : 0);
        badges.forEach((b) => {
            pOutlinedRect(ctx, 14, y, 232, 24, b.bg);
            ctx.textAlign = 'left';
            ctx.fillStyle = b.fg;
            ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
            ctx.fillText(b.text, 22, y + 16, 218);
            y += 28;
        });
    }

    function drawHandbookFunTab() {
        ensureLotteryForToday();
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(16, 14, 20, 0.78)');
        pRect(ctx, 108, 92, 796, 480, 'rgba(12, 10, 14, 0.45)');
        pOutlinedRect(ctx, 100, 85, 800, 480, '#7c4734');
        pOutlinedRect(ctx, 114, 96, 384, 458, '#fff5df');
        pOutlinedRect(ctx, 502, 96, 384, 458, '#fff5df');
        pRect(ctx, 496, 94, 8, 462, '#9e6c4f');
        drawStandardModalHeader({
            x: 100, y: 85, w: 800,
            title: '🎮 GIẢI TRÍ, THÀNH TÍCH & SỔ SƯU TẬP 5AM',
            titleAlign: 'left',
            titleSize: 16.5,
            closeButton: false
        });
        pOutlinedRect(ctx, 808, 104, 64, 30, '#c84b31');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText('Đóng [Q]', 840, 123);

        // Trang trái: Buff, Vé Số, Đua Xe Đạp, Pha Phin
        ctx.textAlign = 'left';
        ctx.fillStyle = '#8b3a2b';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText('✨ PHONG ĐỘ & THÀNH TÍCH', 132, 158);
        pRect(ctx, 132, 165, 344, 2, '#d9b98c');

        const inspStatus = hasInspirationBuff() ? 'ĐANG KÍCH HOẠT (+12% giá, -1⚡)' : 'Chưa kích hoạt (Câu cá hiếm / Đua xe / Trúng số)';
        const bikeStatus = hasBikeBuff() ? 'ĐANG KÍCH HOẠT (+15% tốc độ)' : 'Chưa kích hoạt (Đua xe Khu Đón Gió)';
        const blocks = [
            { h: '1. Buff Đang Có', lines: [`• ✨ Cảm Hứng: ${inspStatus}`, `• 🚴 Chân Cứng: ${bikeStatus}`] },
            {
                h: '2. 🎟️ Vé Số Kiến Thiết (16:30 trên Tivi)',
                lines: [
                    `• Vé hôm nay: ${state.lotteryTickets.length ? state.lotteryTickets.map((t) => `[${t.num}]`).join(' ') : 'Chưa mua (Cô Ba / Quầy Hẻm 54)'}`,
                    `• Tổng trúng: ${fmtMoney(state.lotteryTotalWon)} (${state.lotteryWinsCount} lần trúng)`
                ]
            },
            {
                h: '3. 🏁 Giải Đua Xe Đạp 5AM (4 Bản Đồ · 4 Tay Đua)',
                lines: [
                    `• Đã vô địch: ${BIKE_RACE_MAPS.filter((m) => (state.bikeMapRecords?.[m.id]?.wins || 0) > 0).length}/${BIKE_RACE_MAPS.length} chặng  ·  Tổng lần Hạng #1: ${state.bikeRacesWon}`,
                    `• Điểm cao nhất: ${state.bestBikeScore}  ·  Kỷ lục Ven Biển: ${state.bestBikeTime !== null ? state.bestBikeTime + 's' : 'Chưa đua'}`
                ]
            },
            {
                h: '4. ☕ Nghệ Thuật Pha Phin Thủ Công',
                lines: [
                    `• Chế độ hiện tại: ${state.manualBrewMode ? '🔥 Đang BẬT (+35% Tip)' : '⚡ Pha Nhanh'}`,
                    `• Ly Phin Vàng: ${state.perfectBrews}  ·  Ly Đậm Đà: ${state.goodBrews}`
                ]
            },
            {
                h: '5. 🎮 4 Trò Đối Kháng Mới (Có Đối Thủ AI)',
                lines: window.GameMinigamesExtra?.getSummaryLines?.() || [
                    '• ♟️ Cờ Ca-rô (Trà Đạo/CV) · 🔥 Rang Cà Phê (Quán/Hẻm 54)',
                    '• 🚣 Chèo Ghe (Chợ Kênh/Miền Tây) · 🎯 Phi Tiêu (Bia Q.1)'
                ]
            }
        ];

        let ly = 184;
        blocks.forEach((b) => {
            ctx.fillStyle = '#5c382c';
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(b.h, 132, ly);
            ly += 18;
            ctx.fillStyle = '#4a3a35';
            ctx.font = "11.5px 'Chakra Petch', sans-serif";
            b.lines.forEach((ln) => {
                ctx.fillText(ln, 132, ly, 348);
                ly += 17;
            });
            ly += 8;
        });

        // Trang phải: Bộ Sưu Tập Cá & Giỏ Cá
        const caughtSpeciesCount = Object.keys(state.fishCollection).length;
        ctx.fillStyle = '#1b4f72';
        ctx.font = "bold 14px 'Chakra Petch', sans-serif";
        ctx.fillText(`🎣 SỔ SƯU TẬP CÁ (${caughtSpeciesCount}/${FISH_SPECIES.length} loài)`, 520, 158);
        pRect(ctx, 520, 165, 344, 2, '#9ec5d6');

        const bagVal = state.fishBag.reduce((s, f) => s + f.price, 0);
        ctx.fillStyle = '#2e6b3e';
        ctx.font = "bold 12px 'Chakra Petch', sans-serif";
        ctx.fillText(`🧺 Giỏ hiện có: ${state.fishBag.length} con (~${fmtMoney(bagVal)}) · Tổng đã câu: ${state.totalFishCaught}`, 520, 184, 348);

        FISH_SPECIES.forEach((sp, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const cx = 520 + col * 176;
            const cy = 198 + row * 52;
            const rec = state.fishCollection[sp.id];
            pOutlinedRect(ctx, cx, cy, 168, 46, rec ? (RARITY_META[sp.rarity]?.bg || '#f6ead1') : '#ece3d2');
            ctx.textAlign = 'left';
            ctx.fillStyle = rec ? PAL.OUTLINE : '#8c7b6b';
            ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
            ctx.fillText(rec ? `${sp.icon} ${sp.name}` : `❓ ???`, cx + 7, cy + 19, 154);
            ctx.font = "10.5px 'Chakra Petch', sans-serif";
            ctx.fillStyle = rec ? '#5c4033' : '#9c8c7c';
            ctx.fillText(
                rec ? `x${rec.count} · Max ${rec.maxCm}cm` : `Khu: ${sp.habitat[0] === 'pond' ? 'Hồ Sen' : sp.habitat[0] === 'canal' ? 'Chợ Kênh' : sp.habitat[0] === 'river' ? 'Miền Tây' : 'Biển'}`,
                cx + 7, cy + 36, 154
            );
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#5c4033';
        ctx.font = "11px 'Chakra Petch', sans-serif";
        ctx.fillText('Mẹo: Bán cá tại Tiệm Cá Chợ Kênh hoặc Ốc & Lẩu Đêm Q.1 được +25% giá!', 694, 536, 352);
    }

    // =========================================================================
    // 5. INTRO ĐIỆN ẢNH CHO 10 LỄ HỘI KHI BƯỚC VÀO CÔNG VIÊN
    // =========================================================================
    const FESTIVAL_INTROS = {
        'Tết Nguyên Đán': {
            icon: '🧧',
            bannerBg: '#b82525',
            bannerBorder: '#f6c945',
            wash: 'rgba(240, 170, 45, 0.14)',
            effect: 'apricot_confetti',
            subtitle: 'Khai Xuân Phố Hẻm · Quảng Trường Công Viên',
            narration: 'Mùng Tết Sài Gòn nắng ấm rực rỡ! Tiếng rao lô tô rộn ràng hòa cùng sắc mai vàng khắp Quảng trường Công Viên.',
            speakerId: 'chu_tu',
            speakerFallback: 'Chú Tư Thành',
            quote: 'Năm mới phát tài nghe con! Ghé hô lô tô lấy hên đầu năm hay mở quầy cà phê khai xuân đều đắt khách lắm đó!'
        },
        'Hội hoa xuân': {
            icon: '🌸',
            bannerBg: '#a63e6c',
            bannerBorder: '#ffd97d',
            wash: 'rgba(255, 192, 210, 0.14)',
            effect: 'spring_petals',
            subtitle: 'Đường Hoa Rực Sắc · Quảng Trường Công Viên',
            narration: 'Công Viên hôm nay hóa thành đường hoa rực rỡ, hương hoa lan và hoa giấy thoang thoảng dọc lối đi quanh Hồ Sen.',
            speakerId: 'co_mai',
            speakerFallback: 'Cô Mai',
            quote: 'Hoa nở đúng độ đẹp nhất năm rồi! Vào xếp hoa chung với bà con hoặc pha vài ly trà mát cho khách du xuân nha!'
        },
        'Hội bánh mì Sài Gòn': {
            icon: '🥖',
            bannerBg: '#9e5422',
            bannerBorder: '#f4c762',
            wash: 'rgba(235, 168, 80, 0.15)',
            effect: 'warm_steam',
            subtitle: 'Hương Vị Trứ Danh · Quảng Trường Công Viên',
            narration: 'Mùi vỏ bánh mì giòn rụm quyện hương pate, bơ tỏi nướng thơm lừng lan tỏa khắp một góc Công Viên!',
            speakerId: 'phuong_vy',
            speakerFallback: 'Phương Vy',
            quote: 'Bánh mì nóng mà có thêm ly cà phê sữa đá Sài Gòn nữa là đúng bài luôn! Vào chuyền giỏ bánh hay mở quầy bán ngay đi!'
        },
        'Lễ 30/4': {
            icon: '🚩',
            bannerBg: '#b72323',
            bannerBorder: '#f7d147',
            wash: 'rgba(230, 120, 60, 0.12)',
            effect: 'flags_confetti',
            subtitle: 'Nắng Tháng Tư Rực Rỡ · Quảng Trường Công Viên',
            narration: 'Nắng tháng Tư trong vắt trên đại lộ Sài Gòn! Không khí ngày hội tưng bừng cờ hoa và tiếng reo hò cổ vũ.',
            speakerId: 'anh_hung',
            speakerFallback: 'Anh Hưng',
            quote: 'Hôm nay cả phố xuống Công Viên cổ vũ đua tiếp sức đông nghẹt luôn! Sẵn sàng nhập cuộc chưa chủ quán?'
        },
        'Hội sách đường phố': {
            icon: '📚',
            bannerBg: '#3c5a73',
            bannerBorder: '#e8c47a',
            wash: 'rgba(210, 185, 130, 0.13)',
            effect: 'book_leaves',
            subtitle: 'Góc Đọc Dưới Tán Cây · Quảng Trường Công Viên',
            narration: 'Mùi giấy mới và những trang ký sự Sài Gòn xưa trải dài khắp lối đi rợp bóng cây xanh mát.',
            speakerId: 'duc_anh',
            speakerFallback: 'Đức Anh',
            quote: 'Nhiều đầu sách hiếm vừa lên kệ lắm! Chuyền sách cùng mọi người rồi làm một ly cà phê đen ngồi đọc thì hết ý.'
        },
        'Ngày hội thả diều': {
            icon: '🪁',
            bannerBg: '#23749e',
            bannerBorder: '#f7d154',
            wash: 'rgba(130, 210, 245, 0.13)',
            effect: 'kites',
            subtitle: 'Đón Gió Hồ Sen · Quảng Trường Công Viên',
            narration: 'Gió chiều lồng lộng thổi qua mặt Hồ Sen, bầu trời Công Viên rợp bóng những cánh diều sáo đủ sắc màu!',
            speakerId: 'thao_nhi',
            speakerFallback: 'Thảo Nhi',
            quote: 'Gió hôm nay đẹp mê ly luôn! Mau ra thả diều đón gió hoặc dựng quầy bán trà cam sả giải nhiệt cho khách nhé!'
        },
        'Quốc khánh 2/9': {
            icon: '⭐',
            bannerBg: '#a91e1e',
            bannerBorder: '#ffd54f',
            wash: 'rgba(220, 85, 65, 0.13)',
            effect: 'fireworks',
            subtitle: 'Tưng Bừng Trống Hội · Quảng Trường Công Viên',
            narration: 'Tiếng trống hội vang dội cả Công Viên trong ngày Quốc Khánh 2/9, dòng người nô nức đổ về quảng trường đón lễ.',
            speakerId: 'chu_tu',
            speakerFallback: 'Chú Tư Thành',
            quote: 'Nghe tiếng trống mà rạo rực cả lòng! Góp vui một nhịp trống hay pha cà phê phục vụ bà con đón lễ nào!'
        },
        'Tết Trung Thu': {
            icon: '🏮',
            bannerBg: '#7a2c54',
            bannerBorder: '#ffd166',
            wash: 'rgba(65, 36, 92, 0.24)',
            effect: 'lanterns',
            subtitle: 'Đêm Rằm Phá Cỗ · Quảng Trường Công Viên',
            narration: 'Trăng Rằm tháng Tám sáng vành vạnh, ánh đèn lồng ông sao lung linh và tiếng trống lân rộn rã khắp Công Viên!',
            speakerId: 'ba_sau',
            speakerFallback: 'Bà Sáu',
            quote: 'Tùng dinh dinh! Trăng năm nay tròn đẹp quá chừng, vào gõ trống rước đèn hay pha trà sen đón khách đi con!'
        },
        'Hội cà phê Sài Gòn': {
            icon: '☕',
            bannerBg: '#4e2c1a',
            bannerBorder: '#f0b643',
            wash: 'rgba(168, 102, 48, 0.16)',
            effect: 'coffee_aroma',
            subtitle: 'Sân Khấu Đỉnh Cao Barista · Quảng Trường Công Viên',
            narration: 'Hương hạt Robusta rang mộc lan tỏa khắp Công Viên — đây chính là sân khấu lớn nhất năm của giới pha chế Sài Gòn!',
            speakerId: 'ong_bay',
            speakerFallback: 'Ông Bảy',
            quote: 'Ngày hội của dân cà phê mình tới rồi đó! Trổ tài canh giọt phin cho cả thành phố nể tay nghề đi nào!'
        },
        'Noel': {
            icon: '🎄',
            bannerBg: '#1c5d41',
            bannerBorder: '#e85d5d',
            wash: 'rgba(150, 200, 240, 0.17)',
            effect: 'snow',
            subtitle: 'Giáng Sinh Se Lạnh · Quảng Trường Công Viên',
            narration: 'Sài Gòn cuối năm se se lạnh, tiếng chuông Giáng Sinh và ánh đèn Noel thắp sáng rực cả Quảng trường Công Viên!',
            speakerId: 'ky_duyen',
            speakerFallback: 'Kỳ Duyên',
            quote: 'Giáng Sinh an lành nha! Trời se lạnh thế này mà có ly bạc xỉu nóng vừa chuyền hộp quà vừa nghe nhạc thì ấm phải biết!'
        }
    };

    function spawnFestivalParticles(effect) {
        const list = [];
        if (effect === 'kites') {
            const cols = ['#e74c3c', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22'];
            for (let i = 0; i < 6; i++) {
                list.push({
                    x: 80 + i * 165,
                    y: 120 + (i % 3) * 58,
                    vx: 0.7 + (i % 3) * 0.25,
                    vy: 0,
                    size: 16 + (i % 2) * 5,
                    color: cols[i % cols.length],
                    phase: i * 1.15
                });
            }
            return list;
        }
        if (effect === 'fireworks') {
            const cols = ['#ffd54f', '#ff5252', '#40c4ff', '#69f0ae', '#ffab40'];
            for (let b = 0; b < 4; b++) {
                const cx = 180 + b * 210;
                const cy = 150 + (b % 2) * 70;
                const col = cols[b % cols.length];
                for (let k = 0; k < 14; k++) {
                    const ang = (Math.PI * 2 * k) / 14;
                    list.push({
                        cx, cy, x: cx, y: cy,
                        vx: Math.cos(ang) * (1.5 + (k % 3) * 0.55),
                        vy: Math.sin(ang) * (1.5 + (k % 3) * 0.55),
                        life: b * 22,
                        maxLife: 76,
                        color: col,
                        size: 5
                    });
                }
            }
            return list;
        }
        const palettes = {
            apricot_confetti: ['#ffd54f', '#ffca28', '#e53935', '#ffeb3b', '#ff7043'],
            spring_petals:    ['#ffd54f', '#ff80ab', '#f48fb1', '#ff4081', '#fff176'],
            warm_steam:       ['rgba(255,248,230,0.65)', 'rgba(255,224,160,0.55)', '#f6c86e'],
            flags_confetti:   ['#e53935', '#ffd54f', '#ffeb3b', '#ff5252'],
            book_leaves:      ['#fff5dc', '#e8d5a8', '#c8a85c', '#9db86b'],
            lanterns:         ['#ff5252', '#ffca28', '#ff9800', '#ffe082'],
            coffee_aroma:     ['rgba(255,240,215,0.55)', '#8d5524', '#f0b643', '#5c3317'],
            snow:             ['#ffffff', '#e1f5fe', '#b3e5fc']
        };
        const pal = palettes[effect] || palettes.apricot_confetti;
        const count = effect === 'snow' ? 58 : 42;
        for (let i = 0; i < count; i++) {
            const rising = effect === 'warm_steam' || effect === 'coffee_aroma';
            list.push({
                x: Math.random() * 1000,
                y: Math.random() * 650,
                vx: (Math.random() - 0.5) * (effect === 'snow' ? 0.8 : 1.3),
                vy: rising ? -(0.55 + Math.random() * 0.95) : (0.7 + Math.random() * 1.4),
                size: 4 + Math.floor(Math.random() * 6),
                color: pal[i % pal.length],
                phase: Math.random() * Math.PI * 2,
                rot: Math.random() * Math.PI * 2
            });
        }
        return list;
    }

    function wrapCanvasText(c, text, maxWidth) {
        const words = String(text || '').split(/\s+/);
        const lines = [];
        let cur = '';
        for (const w of words) {
            const test = cur ? cur + ' ' + w : w;
            if (c.measureText(test).width > maxWidth && cur) {
                lines.push(cur);
                cur = w;
            } else {
                cur = test;
            }
        }
        if (cur) lines.push(cur);
        return lines;
    }

    function maybeStartFestivalIntro() {
        if (typeof playerStats === 'undefined' || typeof currentZone === 'undefined') return false;
        if (currentZone !== 'PARK') return false;
        if (typeof indoorShop !== 'undefined' && indoorShop) return false;
        if (typeof grandOpeningScene !== 'undefined' && grandOpeningScene) return false;
        if (typeof busScene !== 'undefined' && busScene) return false;
        if (playerStats.hour < 9 || playerStats.hour >= 21) return false;
        if (typeof weddingAvailable === 'function' && weddingAvailable()) return false;
        const fest = typeof getTodayFestival === 'function' ? getTodayFestival() : null;
        if (!fest) return false;
        if (state.festivalIntroSeenDay === playerStats.day) return false;

        const cfg = FESTIVAL_INTROS[fest.name] || {
            icon: '🎉',
            bannerBg: '#8b3a2b',
            bannerBorder: '#f0b643',
            wash: 'rgba(240, 182, 67, 0.14)',
            effect: 'apricot_confetti',
            subtitle: 'Ngày Hội Sài Gòn · Quảng Trường Công Viên',
            narration: `Không khí ${fest.name} rộn ràng khắp Quảng trường Công Viên!`,
            speakerId: 'chu_tu',
            speakerFallback: 'Chú Tư Thành',
            quote: `Vào quảng trường tham gia "${fest.game}" cùng bà con hoặc mở quầy cà phê lễ hội nhé!`
        };

        let speakerNpc = null;
        if (typeof storyNPCs !== 'undefined' && Array.isArray(storyNPCs)) {
            speakerNpc = storyNPCs.find((n) => n.id === cfg.speakerId) || null;
        }
        if (!speakerNpc && typeof getFestivalAttendees === 'function') {
            speakerNpc = getFestivalAttendees(fest)[0] || null;
        }

        state.festivalIntroSeenDay = playerStats.day;
        if (typeof closeAllModals === 'function') closeAllModals();
        activeModal = 'FESTIVAL_INTRO';
        festivalIntro = {
            festival: fest,
            cfg,
            speakerNpc,
            step: 0,           // 0: Lời dẫn không khí -> 1: NPC chào đón
            timer: 0,          // frames trong bước hiện tại
            totalTime: 0,
            letterbox: 0,      // trượt dần tới 54px
            particles: spawnFestivalParticles(cfg.effect)
        };
        GameAudio?.playOpeningCue?.();
        return true;
    }

    function advanceFestivalIntro(forceClose = false) {
        if (!festivalIntro) return;
        if (forceClose || festivalIntro.step >= 1) {
            const festName = festivalIntro.festival?.name || 'Lễ hội';
            festivalIntro = null;
            activeModal = null;
            GameAudio?.playClick?.();
            if (typeof showToast === 'function') {
                showToast(`🎉 Chào mừng đến với ${festName}! Ra giữa Quảng trường nhấn [E] để chơi hoặc mở quầy cà phê!`, 260);
            }
            return;
        }
        festivalIntro.step = 1;
        festivalIntro.timer = 0;
        if (GameAudio?.playDialogue) GameAudio.playDialogue(true);
        else GameAudio?.playFestivalHit?.(true);
    }

    function updateFestivalIntro(stepDt) {
        if (!festivalIntro) return;
        festivalIntro.timer += stepDt;
        festivalIntro.totalTime += stepDt;
        festivalIntro.letterbox = Math.min(54, festivalIntro.letterbox + 3.2 * stepDt);

        const eff = festivalIntro.cfg.effect;
        for (const p of festivalIntro.particles) {
            if (eff === 'kites') {
                p.phase += 0.05 * stepDt;
                p.x += p.vx * stepDt;
                p.y += Math.sin(p.phase) * 0.45 * stepDt;
                if (p.x > 1060) p.x = -60;
            } else if (eff === 'fireworks') {
                p.life += stepDt;
                if (p.life > p.maxLife) {
                    p.life = 0;
                    p.x = p.cx;
                    p.y = p.cy;
                } else if (p.life > 0) {
                    p.x += p.vx * stepDt;
                    p.y += p.vy * stepDt + 0.02 * p.life * 0.05;
                }
            } else {
                p.phase += 0.045 * stepDt;
                p.x += (p.vx + Math.sin(p.phase) * 0.45) * stepDt;
                p.y += p.vy * stepDt;
                if (p.vy > 0 && p.y > 665) { p.y = -12; p.x = Math.random() * 1000; }
                if (p.vy < 0 && p.y < -16) { p.y = 660; p.x = Math.random() * 1000; }
                if (p.x < -20) p.x = 1020;
                if (p.x > 1020) p.x = -20;
            }
        }

        // Tự động chuyển từ Bước 0 sang Bước 1 sau ~3.6 giây nếu người chơi không bấm
        if (festivalIntro.step === 0 && festivalIntro.timer > 215) {
            advanceFestivalIntro(false);
        }
    }

    function drawFestivalIntroDecorations(fi) {
        const eff = fi.cfg.effect;
        const t = fi.totalTime;

        // Phủ ánh sáng không khí lễ hội
        pRect(ctx, 0, 0, canvas.width, canvas.height, fi.cfg.wash);

        // Trang trí nền trên cao theo từng lễ hội
        if (eff === 'flags_confetti') {
            // Dây cờ đỏ sao vàng tung bay
            ctx.strokeStyle = '#3b2416';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 74);
            ctx.quadraticCurveTo(500, 114, 1000, 74);
            ctx.stroke();
            for (let i = 0; i < 15; i++) {
                const fx = 40 + i * 65;
                const fy = 82 + Math.sin((i / 14) * Math.PI) * 26;
                const sway = Math.sin(t * 0.08 + i) * 3;
                pOutlinedRect(ctx, fx + sway, fy, 26, 18, '#d62828');
                pRect(ctx, fx + sway + 10, fy + 6, 6, 6, '#ffd54f');
            }
        } else if (eff === 'lanterns') {
            // Vầng trăng tròn rằm tháng Tám + dây đèn lồng phát sáng
            ctx.save();
            ctx.fillStyle = 'rgba(255, 232, 130, 0.22)';
            ctx.beginPath();
            ctx.arc(870, 140, 56, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff3b0';
            ctx.beginPath();
            ctx.arc(870, 140, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            for (let i = 0; i < 8; i++) {
                const lx = 78 + i * 116;
                const ly = 86 + Math.sin((i / 7) * Math.PI) * 22;
                const sway = Math.sin(t * 0.06 + i * 0.8) * 4;
                pRect(ctx, lx + 8, 54, 2, ly - 54, '#f0c869');
                pOutlinedRect(ctx, lx + sway, ly, 20, 26, i % 2 === 0 ? '#e53935' : '#ff9800');
                pRect(ctx, lx + sway + 4, ly + 4, 12, 18, '#ffe082');
                pRect(ctx, lx + sway + 8, ly + 26, 4, 8, '#ffd54f');
            }
        } else if (eff === 'snow') {
            // Dây đèn Noel nhấp nháy
            const bulbs = ['#e74c3c', '#2ecc71', '#f1c40f', '#3498db'];
            for (let i = 0; i < 18; i++) {
                const bx = 26 + i * 55;
                const by = 64 + Math.sin(i * 0.6) * 8;
                const col = bulbs[(i + Math.floor(t / 14)) % bulbs.length];
                pRect(ctx, bx, by, 8, 8, col);
            }
        }

        // Vẽ các hạt chuyển động
        for (const p of fi.particles) {
            if (eff === 'kites') {
                // Cánh diều hình thoi + đuôi dải lụa uốn lượn
                ctx.save();
                ctx.fillStyle = p.color;
                ctx.strokeStyle = PAL.OUTLINE;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y - p.size);
                ctx.lineTo(p.x + p.size * 0.85, p.y);
                ctx.lineTo(p.x, p.y + p.size);
                ctx.lineTo(p.x - p.size * 0.85, p.y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.strokeStyle = '#fff6e5';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(p.x - p.size * 0.4, p.y + p.size * 0.7);
                for (let s = 1; s <= 4; s++) {
                    ctx.lineTo(p.x - p.size * 0.4 - s * 10, p.y + p.size * 0.7 + s * 6 + Math.sin(p.phase + s) * 4);
                }
                ctx.stroke();
                ctx.restore();
            } else if (eff === 'fireworks') {
                if (p.life > 0 && p.life < p.maxLife) {
                    const alpha = Math.max(0, 1 - p.life / p.maxLife);
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    pRect(ctx, p.x, p.y, p.size, p.size, p.color);
                    ctx.restore();
                }
            } else if (eff === 'warm_steam' || eff === 'coffee_aroma') {
                pRect(ctx, p.x, p.y, p.size + 3, p.size + 3, p.color);
            } else if (eff === 'book_leaves') {
                pOutlinedRect(ctx, p.x, p.y, p.size + 4, p.size + 1, p.color);
            } else {
                pRect(ctx, p.x, p.y, p.size, p.size, p.color);
            }
        }
    }

    function drawFestivalIntroModal() {
        if (!festivalIntro) return;
        const fi = festivalIntro;
        const cfg = fi.cfg;
        const lb = Math.round(fi.letterbox);

        drawFestivalIntroDecorations(fi);

        // Viền đen điện ảnh (Letterbox trên & dưới)
        pRect(ctx, 0, 0, canvas.width, lb, '#15100e');
        pRect(ctx, 0, canvas.height - lb, canvas.width, lb, '#15100e');
        pRect(ctx, 0, lb, canvas.width, 3, cfg.bannerBorder);
        pRect(ctx, 0, canvas.height - lb - 3, canvas.width, 3, cfg.bannerBorder);

        // Nút Bỏ qua góc phải trên
        pOutlinedRect(ctx, 846, 10, 138, 34, '#c84b31');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText('BỎ QUA [Q]', 915, 32);

        // Biển tiêu đề Lễ hội trượt mượt vào đầu màn hình
        const slide = Math.min(1, fi.totalTime / 24);
        const bannerY = Math.round(74 - (1 - slide) * 44);
        pRect(ctx, 216, bannerY + 6, 574, 86, 'rgba(18, 12, 10, 0.45)');
        pOutlinedRect(ctx, 210, bannerY, 580, 86, cfg.bannerBg, cfg.bannerBorder);
        pOutlinedRect(ctx, 218, bannerY + 7, 564, 72, cfg.bannerBg, '#fff3d6');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff5d6';
        ctx.font = "bold 24px 'Chakra Petch', sans-serif";
        ctx.fillText(`${cfg.icon} ${fi.festival.name.toUpperCase()} ${cfg.icon}`, 500, bannerY + 42, 540);
        ctx.fillStyle = '#ffe599';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillText(`${cfg.subtitle}  ·  Trò chơi: ${fi.festival.game}`, 500, bannerY + 66, 540);

        // Hộp dẫn chuyện / NPC chào đón phía dưới
        const boxX = 120, boxY = 428, boxW = 760, boxH = 152;
        pRect(ctx, boxX + 5, boxY + 5, boxW, boxH, 'rgba(15, 10, 8, 0.48)');
        pOutlinedRect(ctx, boxX, boxY, boxW, boxH, '#ecd3ab');
        pOutlinedRect(ctx, boxX + 8, boxY + 8, boxW - 16, boxH - 16, '#fff6e5');

        if (fi.step === 0) {
            ctx.textAlign = 'left';
            ctx.fillStyle = cfg.bannerBg;
            ctx.font = "bold 14.5px 'Chakra Petch', sans-serif";
            ctx.fillText(`${cfg.icon} KHÔNG KHÍ NGÀY HỘI SÀI GÒN (09:00 – 21:00)`, boxX + 26, boxY + 36);
            pRect(ctx, boxX + 26, boxY + 44, 380, 2, '#d9b98c');

            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 15.5px 'Chakra Petch', sans-serif";
            const lines = wrapCanvasText(ctx, cfg.narration, boxW - 56);
            lines.slice(0, 3).forEach((ln, idx) => {
                ctx.fillText(ln, boxX + 26, boxY + 74 + idx * 24);
            });
        } else {
            // Khung chân dung NPC chào đón bên trái
            pOutlinedRect(ctx, boxX + 22, boxY + 20, 96, 112, '#f3e4c4');
            if (fi.speakerNpc && typeof drawBitmapCharacter === 'function') {
                drawBitmapCharacter(boxX + 44, boxY + 34, fi.speakerNpc, 'down', 0, false, 1.95);
            } else {
                ctx.textAlign = 'center';
                ctx.font = "bold 36px 'Chakra Petch', sans-serif";
                ctx.fillText(cfg.icon, boxX + 70, boxY + 86);
            }

            const spName = fi.speakerNpc?.name || cfg.speakerFallback;
            const spRole = fi.speakerNpc?.role ? ` · ${fi.speakerNpc.role}` : '';
            ctx.textAlign = 'left';
            ctx.fillStyle = cfg.bannerBg;
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            ctx.fillText(`💬 ${spName}${spRole}`, boxX + 136, boxY + 36, boxW - 164);
            pRect(ctx, boxX + 136, boxY + 44, 340, 2, '#d9b98c');

            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 15px 'Chakra Petch', sans-serif";
            const lines = wrapCanvasText(ctx, `“${cfg.quote}”`, boxW - 164);
            lines.slice(0, 3).forEach((ln, idx) => {
                ctx.fillText(ln, boxX + 136, boxY + 72 + idx * 23);
            });
        }

        // Gợi ý bấm tiếp góc phải dưới hộp thoại
        const pulse = Math.floor(fi.totalTime / 18) % 2 === 0;
        ctx.textAlign = 'right';
        ctx.fillStyle = pulse ? '#c84b31' : '#7a5a48';
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText(
            fi.step === 0 ? '▶ Nhấn [E / Space / Click] để tiếp' : '▶ Nhấn [E / Space / Click] để vào Quảng trường!',
            boxX + boxW - 22,
            boxY + boxH - 18
        );
    }

    function handleFestivalIntroClick(mx, my) {
        if (!festivalIntro) return true;
        if (mx >= 846 && mx <= 984 && my >= 10 && my <= 44) {
            advanceFestivalIntro(true);
            return true;
        }
        advanceFestivalIntro(false);
        return true;
    }

    // =========================================================================
    // ĐỒNG BỘ VÒNG LẶP GAME, INPUT, NGÀY MỚI & SAVE/LOAD
    // =========================================================================
    function updateFrame(stepDt) {
        ensureLotteryForToday();
        if (window.GameMinigamesExtra?.isOpen?.()) {
            window.GameMinigamesExtra.updateFrame(stepDt);
            return;
        }
        if (activeModal === 'FISHING') updateFishing(stepDt);
        else if (activeModal === 'BIKE_RACE') updateBikeRace(stepDt);
        else if (activeModal === 'PHIN_BREW') updatePhinBrew(stepDt);
        else if (activeModal === 'FESTIVAL_INTRO') updateFestivalIntro(stepDt);
    }

    function drawModal() {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            window.GameMinigamesExtra.drawModal();
            return;
        }
        if (activeModal === 'LOTTERY') drawLotteryModal();
        else if (activeModal === 'FISHING') drawFishingModal();
        else if (activeModal === 'BIKE_RACE') drawBikeRaceModal();
        else if (activeModal === 'PHIN_BREW') drawPhinBrewModal();
        else if (activeModal === 'FESTIVAL_INTRO') drawFestivalIntroModal();
    }

    function handleKeyDown(e) {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            return window.GameMinigamesExtra.handleKeyDown(e);
        }
        if (!activeModal) return false;
        const low = e.key.toLowerCase();
        if (activeModal === 'FESTIVAL_INTRO') {
            if (!e.repeat) {
                if (low === 'q' || e.key === 'Escape') {
                    advanceFestivalIntro(true);
                } else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    advanceFestivalIntro(false);
                }
            }
            return true;
        }
        if (low === 'q' || e.key === 'Escape') {
            activeModal = null;
            fishing = null;
            fishingHoldInput = false;
            bikeRace = null;
            phinBrew = null;
            festivalIntro = null;
            GameAudio?.playModalClose?.();
            return true;
        }
        if (activeModal === 'LOTTERY') {
            if (!e.repeat && (low === 'e' || e.key === 'Enter' || e.key === ' ')) {
                if (state.lotteryDraw && state.lotteryTickets.some((t) => !t.checked)) {
                    checkAndClaimLotteryTickets(false);
                } else {
                    buyLotteryTicket();
                }
            }
            return true;
        }
        if (activeModal === 'FISHING' && fishing) {
            if (e.key === ' ' || low === 'e' || e.key === 'ArrowUp' || low === 'w') {
                e.preventDefault();
                if (fishing.phase === 'bite' && !e.repeat) {
                    fishing.phase = 'reeling';
                    fishing.barPos = 36;
                    fishing.barVel = 1.6;
                    fishing.progress = 34;
                    fishingHoldInput = true;
                    GameAudio?.playFestivalHit?.(true);
                } else if (fishing.phase === 'reeling') {
                    fishingHoldInput = true;
                } else if (fishing.phase === 'result' && !e.repeat) {
                    startFishing(fishing.spot);
                }
            }
            return true;
        }
        if (activeModal === 'BIKE_RACE' && bikeRace) {
            if (bikeRace.phase === 'select') {
                if (!e.repeat) {
                    let idx = bikeRace.selectedIndex ?? selectedBikeMapIndex;
                    if (low === 'a' || e.key === 'ArrowLeft') idx = (idx + BIKE_RACE_MAPS.length - 1) % BIKE_RACE_MAPS.length;
                    else if (low === 'd' || e.key === 'ArrowRight') idx = (idx + 1) % BIKE_RACE_MAPS.length;
                    else if (low === 'w' || e.key === 'ArrowUp') idx = (idx + 2) % BIKE_RACE_MAPS.length;
                    else if (low === 's' || e.key === 'ArrowDown') idx = (idx + 2) % BIKE_RACE_MAPS.length;
                    else if (e.key >= '1' && e.key <= String(BIKE_RACE_MAPS.length)) idx = Number(e.key) - 1;
                    else if (low === 'e' || e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        launchBikeRaceMap(BIKE_RACE_MAPS[idx]);
                        return true;
                    } else {
                        return true;
                    }
                    bikeRace.selectedIndex = idx;
                    selectedBikeMapIndex = idx;
                    GameAudio?.playClick?.();
                }
                return true;
            }
            if (bikeRace.phase === 'finished') {
                if (!e.repeat && (low === 'e' || e.key === ' ' || e.key === 'Enter')) {
                    e.preventDefault();
                    launchBikeRaceMap(bikeRace.map);
                } else if (!e.repeat && (low === 'm' || e.key === 'Tab')) {
                    e.preventDefault();
                    bikeRace = { phase: 'select', selectedIndex: selectedBikeMapIndex };
                    GameAudio?.playClick?.();
                }
                return true;
            }
            if (!e.repeat && (low === 'w' || e.key === 'ArrowUp')) {
                bikeRace.lane = Math.max(0, bikeRace.lane - 1);
                GameAudio?.playClick?.();
            } else if (!e.repeat && (low === 's' || e.key === 'ArrowDown')) {
                bikeRace.lane = Math.min(BIKE_RACE_LANE_COUNT - 1, bikeRace.lane + 1);
                GameAudio?.playClick?.();
            } else if (!e.repeat && (e.key === ' ' || low === 'd' || e.key === 'ArrowRight')) {
                e.preventDefault();
                triggerBikeBoost();
            }
            return true;
        }
        if (activeModal === 'PHIN_BREW' && phinBrew) {
            if (!e.repeat && (e.key === ' ' || low === 'e' || e.key === 'Enter')) {
                e.preventDefault();
                triggerPhinStepHit();
            }
            return true;
        }
        return true;
    }

    function handleKeyUp(e) {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            return window.GameMinigamesExtra.handleKeyUp(e);
        }
        const low = e.key.toLowerCase();
        if (activeModal === 'FISHING' && (e.key === ' ' || low === 'e' || e.key === 'ArrowUp' || low === 'w')) {
            fishingHoldInput = false;
            return true;
        }
        return false;
    }

    function handlePointerDown(mx, my, pointerId) {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            return window.GameMinigamesExtra.handlePointerDown(mx, my, pointerId);
        }
        if (!activeModal) return false;
        if (activeModal === 'FISHING') return handleFishingPointerDown(mx, my);
        if (activeModal === 'BIKE_RACE') return handleBikeRacePointerDown(mx, my, pointerId);
        return false;
    }

    function handlePointerMove(mx, my, pointerId) {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            window.GameMinigamesExtra.handlePointerMove?.(mx, my, pointerId);
            return;
        }
        if (activeModal === 'BIKE_RACE') handleBikeRacePointerMove(mx, my, pointerId);
    }

    function handlePointerUp(pointerId) {
        fishingHoldInput = false;
        if (pointerId === null || pointerId === undefined || bikeRaceDragPointerId === 'mouse' || pointerId === bikeRaceDragPointerId) {
            bikeRaceDragPointerId = null;
        }
        window.GameMinigamesExtra?.handlePointerUp?.(pointerId);
    }

    function handleClick(mx, my) {
        if (window.GameMinigamesExtra?.isOpen?.()) {
            return window.GameMinigamesExtra.handleClick(mx, my);
        }
        if (!activeModal) return false;
        if (activeModal === 'LOTTERY') return handleLotteryClick(mx, my);
        if (activeModal === 'FISHING') return true; // đã xử lý ở pointerdown để kéo mượt
        if (activeModal === 'BIKE_RACE') return handleBikeRaceClick(mx, my);
        if (activeModal === 'PHIN_BREW') return handlePhinBrewClick(mx, my);
        if (activeModal === 'FESTIVAL_INTRO') return handleFestivalIntroClick(mx, my);
        return true;
    }

    // Tự động dò vé số chưa dò khi người chơi đi ngủ qua ngày mới (không bao giờ bị mất thưởng!)
    function onBeforeNextDay() {
        const news = [];
        if (state.lotteryTickets.some((t) => !t.checked)) {
            if (!state.lotteryDraw) generateLotteryDrawForDay(state.lotteryDay);
            const res = checkAndClaimLotteryTickets(true);
            if (res.totalWon > 0) {
                news.push(`🎟️ Trúng vé số hôm qua (${res.bestTier}): +${fmtMoney(res.totalWon)}`);
            } else if (res.checkedCount > 0) {
                news.push(`🎱 Kết quả vé số hôm qua ĐB [${state.lotteryDraw.special}] (chưa trúng)`);
            }
        }
        return news;
    }

    function onStartNewDay(newDay) {
        state.lotteryDay = newDay;
        state.lotteryTickets = [];
        state.lotteryDraw = null;
        tvRollAnim = 0;
    }

    function closeAll() {
        activeModal = null;
        fishing = null;
        fishingHoldInput = false;
        bikeRace = null;
        phinBrew = null;
        festivalIntro = null;
        window.GameMinigamesExtra?.closeAll?.();
    }

    function exportData() {
        return {
            manualBrewMode: Boolean(state.manualBrewMode),
            perfectBrews: state.perfectBrews || 0,
            goodBrews: state.goodBrews || 0,
            totalManualBrews: state.totalManualBrews || 0,
            lotteryDay: state.lotteryDay,
            lotteryTickets: state.lotteryTickets.map((t) => ({ ...t })),
            lotteryDraw: state.lotteryDraw ? { ...state.lotteryDraw, seconds: [...state.lotteryDraw.seconds] } : null,
            lotteryTotalWon: state.lotteryTotalWon || 0,
            lotteryWinsCount: state.lotteryWinsCount || 0,
            lotteryLastSummary: state.lotteryLastSummary || '',
            fishBag: state.fishBag.map((f) => ({ ...f })),
            fishCollection: Object.fromEntries(Object.entries(state.fishCollection).map(([k, v]) => [k, { ...v }])),
            totalFishCaught: state.totalFishCaught || 0,
            fishSoldRevenue: state.fishSoldRevenue || 0,
            bestBikeTime: state.bestBikeTime,
            bestBikeScore: state.bestBikeScore || 0,
            bikeRacesWon: state.bikeRacesWon || 0,
            bikeRewardDay: state.bikeRewardDay || 0,
            bikeMapRecords: state.bikeMapRecords && typeof state.bikeMapRecords === 'object'
                ? Object.fromEntries(Object.entries(state.bikeMapRecords).map(([k, v]) => [k, { ...v }]))
                : {},
            inspirationDay: state.inspirationDay || 0,
            bikeBuffDay: state.bikeBuffDay || 0,
            festivalIntroSeenDay: state.festivalIntroSeenDay || 0,
            extra: window.GameMinigamesExtra?.exportData?.() || null
        };
    }

    function importData(data) {
        state = createDefaultState();
        if (!data || typeof data !== 'object') return;
        state.manualBrewMode = Boolean(data.manualBrewMode);
        state.perfectBrews = Number(data.perfectBrews) || 0;
        state.goodBrews = Number(data.goodBrews) || 0;
        state.totalManualBrews = Number(data.totalManualBrews) || 0;
        state.lotteryDay = Number(data.lotteryDay) || (typeof playerStats !== 'undefined' ? playerStats.day : 1);
        state.lotteryTickets = Array.isArray(data.lotteryTickets) ? data.lotteryTickets.map((t) => ({ ...t })) : [];
        state.lotteryDraw = data.lotteryDraw && Array.isArray(data.lotteryDraw.seconds)
            ? { ...data.lotteryDraw, seconds: [...data.lotteryDraw.seconds] } : null;
        state.lotteryTotalWon = Number(data.lotteryTotalWon) || 0;
        state.lotteryWinsCount = Number(data.lotteryWinsCount) || 0;
        state.lotteryLastSummary = data.lotteryLastSummary || '';
        state.fishBag = Array.isArray(data.fishBag) ? data.fishBag.map((f) => ({ ...f })) : [];
        state.fishCollection = data.fishCollection && typeof data.fishCollection === 'object'
            ? Object.fromEntries(Object.entries(data.fishCollection).map(([k, v]) => [k, { count: Number(v.count) || 1, maxCm: Number(v.maxCm) || 10 }]))
            : {};
        state.totalFishCaught = Number(data.totalFishCaught) || 0;
        state.fishSoldRevenue = Number(data.fishSoldRevenue) || 0;
        state.bestBikeTime = typeof data.bestBikeTime === 'number' ? data.bestBikeTime : null;
        state.bestBikeScore = Number(data.bestBikeScore) || 0;
        state.bikeRacesWon = Number(data.bikeRacesWon) || 0;
        state.bikeRewardDay = Number(data.bikeRewardDay) || 0;
        state.bikeMapRecords = data.bikeMapRecords && typeof data.bikeMapRecords === 'object'
            ? Object.fromEntries(Object.entries(data.bikeMapRecords).map(([k, v]) => [k, {
                bestTime: typeof v?.bestTime === 'number' ? v.bestTime : null,
                bestRank: Number(v?.bestRank) || 99,
                wins: Number(v?.wins) || 0
            }]))
            : {};
        state.inspirationDay = Number(data.inspirationDay) || 0;
        state.bikeBuffDay = Number(data.bikeBuffDay) || 0;
        state.festivalIntroSeenDay = Number(data.festivalIntroSeenDay) || 0;
        window.GameMinigamesExtra?.importData?.(data.extra || null);
    }

    function reset() {
        state = createDefaultState();
        closeAll();
        window.GameMinigamesExtra?.reset?.();
    }

    // Export Public API
    window.GameMinigames = {
        isOpen: () => Boolean(activeModal || window.GameMinigamesExtra?.isOpen?.()),
        getActiveModal: () => activeModal || window.GameMinigamesExtra?.getActiveGame?.() || null,
        closeAll,
        reset,
        exportData,
        importData,

        // Lifecycle & input
        updateFrame,
        drawModal,
        handleKeyDown,
        handleKeyUp,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        handleClick,
        onBeforeNextDay,
        onStartNewDay,

        // World markers & interactions
        drawWorldMarkers,
        findStreetInteractable,
        handleStreetWorldClick,
        drawActiveBuffBadges,
        drawHandbookFunTab,

        // 1. Lottery
        openLotteryModal,
        buyLotteryTicket,
        drawTVLotteryStrip,
        handleTVLotteryClick,
        getLotteryTicketsToday: () => state.lotteryTickets.length,
        getLotteryMaxTickets: () => LOTTERY_MAX_TICKETS,

        // 2. Fishing
        startFishing,
        sellAllFish,
        getFishBagCount: () => state.fishBag.length,
        getFishBagValue: () => state.fishBag.reduce((s, f) => s + (f.price || 0), 0),

        // 3. Bike Race
        startBikeRace,

        // 4. Extra Rival Minigames (Caro, Roast, Boat, Darts)
        startCaroGame: () => window.GameMinigamesExtra?.startCaroGame?.(),
        startRoastGame: () => window.GameMinigamesExtra?.startRoastGame?.(),
        startBoatRace: () => window.GameMinigamesExtra?.startBoatRace?.(),
        startDartsGame: () => window.GameMinigamesExtra?.startDartsGame?.(),
        launchExtraByType: (t) => window.GameMinigamesExtra?.launchByType?.(t),

        // 5. Manual Phin Brewing
        isManualBrewMode: () => Boolean(state.manualBrewMode),
        toggleManualBrewMode: () => {
            state.manualBrewMode = !state.manualBrewMode;
            GameAudio?.playClick?.();
            return state.manualBrewMode;
        },
        startPhinBrewMinigame,

        // 5. Festival Park Intro
        maybeStartFestivalIntro,

        // Buff multipliers & helpers
        hasInspirationBuff,
        hasBikeBuff,
        grantInspirationBuff,
        grantBikeBuff,
        getBrewPriceMultiplier,
        getBrewEnergyBonusSave,
        getMoveSpeedMultiplier
    };
})();
