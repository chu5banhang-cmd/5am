// interiors_night.js - Nội Thất Chi Tiết Đợt 5 (Quận 1 Phố Đêm, Văn Phòng, Chợ Kênh, Thuê Xe Đạp)
// và Đợt 6 (Toàn bộ 13 Mặt Bằng Quán Của Người Chơi thay đổi trực quan theo ngành & nâng cấp!)

(function () {
    'use strict';
    if (!window.GameInteriors) return;
    const GI = window.GameInteriors;
    const D = GI.draw;

    // =========================================================================
    // ĐỢT 5 — QUẬN 1 PHỐ ĐÊM, VĂN PHÒNG, CHỢ KÊNH & THUÊ XE ĐẠP
    // =========================================================================

    // --- 1. SKYLINE CLUB & LOUNGE + NEON MƯA ĐÊM CLUB (1440 x 940) ---
    function drawClubVipBooth(c, x, y) {
        pRect(c, x + 4, y + 84, 174, 12, 'rgba(0,0,0,0.34)');
        // Ghế sofa bọc nhung đỏ-tím chữ U
        pOutlinedRect(c, x, y, 176, 32, '#7b1e4a');
        pRect(c, x + 6, y + 6, 164, 18, '#a12a63');
        pOutlinedRect(c, x, y + 66, 176, 30, '#7b1e4a');
        pRect(c, x + 6, y + 72, 164, 16, '#a12a63');
        // Bàn VIP có nến & ly cocktail
        pOutlinedRect(c, x + 36, y + 34, 104, 30, '#3c1d52', '#b84dff');
        pRect(c, x + 42, y + 38, 92, 22, '#4e276b');
        pRect(c, x + 84, y + 44, 8, 8, '#ffd54f'); // nến sáng
        pRect(c, x + 56, y + 43, 8, 10, '#00e5ff');
        pRect(c, x + 114, y + 43, 8, 10, '#ff2e93');
    }

    GI.registerShop({
        id: 'NIGHTLIFE_CLUB',
        match: (shop) => Boolean(shop && shop.nightlife),
        width: 1440,
        height: 940,
        spawn: { x: 702, y: 824, dir: 'up' },
        exitZone: { x: 644, y: 866, w: 152, h: 48 },
        guideCounter: { x: 1090, y: 266 },
        bounds: { minX: 28, maxX: 1412, minY: 112, maxY: 918 },
        visitorSpots: [
            // 4 vị trí quẩy nhảy trên sàn LED (di chuyển nhịp nhàng theo nhạc!)
            { x: 526, y: 496, dir: 'down', isSeated: false, action: 'dance', rangeX: 30 },
            { x: 878, y: 496, dir: 'down', isSeated: false, action: 'dance', rangeX: 30 },
            { x: 564, y: 636, dir: 'down', isSeated: false, action: 'dance', rangeX: 34 },
            { x: 842, y: 636, dir: 'down', isSeated: false, action: 'dance', rangeX: 34 },
            // 4 vị trí ghế Sofa VIP nâng ly cocktail trò chuyện
            { x: 148, y: 462, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🥂' },
            { x: 1188, y: 462, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍸' },
            { x: 148, y: 668, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🥂' },
            { x: 1188, y: 668, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍸' }
        ],
        placeVisitorOverride(npc, shop) {
            if (shop.name.includes('SKYLINE') && npc.id === 'ky_duyen') {
                return { x: 386, y: 174, dir: 'down', isSeated: false, action: 'sing' };
            }
            if (!shop.name.includes('SKYLINE') && npc.id === 'dj_ken') {
                return { x: 386, y: 162, dir: 'down', isSeated: false, action: 'dj' };
            }
            return null;
        },
        shopkeepers: [
            {
                id: 'bartender_minh',
                name: 'Bartender Minh',
                x: 1072, y: 184, defaultDir: 'down', genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#1b1a22', 0, 'none', 'plain', '#1d1e26', '#101116'],
                shirt: '#1d1e26', shadow: '#101116', shorts: '#15151a', accessory: 'none',
                phase: 0.4, action: 'bartend', patrolRange: 92
            }
        ],
        getAmbientActors(shop) {
            const visitors = getShopVisitors(shop);
            const hasKyDuyen = shop.name.includes('SKYLINE') && visitors.some((n) => n.id === 'ky_duyen');
            const hasDjKen = !shop.name.includes('SKYLINE') && visitors.some((n) => n.id === 'dj_ken');
            const actors = [
                // 3 khách quẩy nền luôn nhảy nhót sôi động trên sàn LED
                {
                    x: 472, y: 562, dir: 'down', genderIndex: 1,
                    shirt: '#d81b60', shadow: '#880e4f', shorts: '#1c1826',
                    action: 'dance', rangeX: 28, phase: 0.6
                },
                {
                    x: 926, y: 562, dir: 'down', genderIndex: 0,
                    shirt: '#00acc1', shadow: '#006064', shorts: '#1a2029',
                    action: 'dance', rangeX: 28, phase: 2.1
                },
                {
                    x: 698, y: 454, dir: 'down', genderIndex: 1,
                    shirt: '#f0b643', shadow: '#b57f1d', shorts: '#211c26',
                    action: 'dance', rangeX: 34, phase: 3.4
                }
            ];
            if (shop.name.includes('SKYLINE') && !hasKyDuyen) {
                actors.push({
                    x: 386, y: 174, dir: 'down', genderIndex: 1,
                    shirt: '#c0392b', shadow: '#7b241c', shorts: '#1c1624',
                    action: 'sing', phase: 0.9
                });
            } else if (!shop.name.includes('SKYLINE') && !hasDjKen) {
                actors.push({
                    x: 386, y: 162, dir: 'down', genderIndex: 0,
                    shirt: '#8e44ad', shadow: '#5b2c6f', shorts: '#181a22',
                    accessory: 'cap', action: 'dj', phase: 0.3
                });
            }
            return actors;
        },
        colliders: [
            // Sân khấu biểu diễn Acoustic / Bàn DJ góc Tây-Bắc
            { x: 108, y: 112, w: 590, h: 196 },
            // Quầy Bar pha chế dài góc Đông-Bắc
            { x: 856, y: 112, w: 468, h: 192 },
            // 4 khu Sofa VIP hai bên sàn nhảy
            { x: 86, y: 446, w: 178, h: 98 },
            { x: 86, y: 652, w: 178, h: 98 },
            { x: 1176, y: 446, w: 178, h: 98 },
            { x: 1176, y: 652, w: 178, h: 98 }
        ],
        onEnter(shop) {
            GI.setShopBubble(
                shop.name.includes('SKYLINE') ? 'Chào mừng tới Skyline! Tối nay có đêm nhạc Acoustic cực cháy!' : 'Yo! Nhạc DJ đang lên, qua Quầy Bar làm ly Soda Tắc mát lạnh nhé!',
                1090, 180, 230
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1456, 956, 'rgba(0,0,0,0.55)');
            pOutlinedRect(c, 0, 0, 1440, 940, '#361c4d');
            pRect(c, 10, 8, 1420, 104, '#1f142e');
            pRect(c, 10, 82, 1420, 26, '#3d1e5c');
            pRect(c, 10, 80, 1420, 4, '#00e5ff');

            // Đèn dây neon chớp theo nhịp dọc trần
            const beat = Math.floor(performance.now() / 190);
            const neonCols = ['#ff2e93', '#00e5ff', '#ffe600', '#b84dff'];
            for (let x = 36; x < 1404; x += 48) {
                pRect(c, x, 104, 10, 8, neonCols[(Math.floor(x / 48) + beat) % neonCols.length]);
            }

            pOutlinedRect(c, 504, 14, 432, 60, '#ff2e93');
            pOutlinedRect(c, 510, 20, 420, 48, '#2b1240');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#00f7ff';
            c.fillText(`🍸 ${shop.name}`, 720, 42, 400);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffd1e8';
            c.fillText(`Phố Đêm Quận 1 · Mở cửa ${shopHoursLabel(shop)}`, 720, 61);
            c.restore();

            // Sàn đá tối + Sàn nhảy LED đổi màu giữa trung tâm!
            pRect(c, 16, 112, 1408, 812, '#1f172b');
            for (let y = 112; y < 924; y += 36) pRect(c, 16, y, 1408, 1, 'rgba(255,255,255,0.05)');
            for (let x = 16; x < 1424; x += 44) pRect(c, x, 112, 1, 812, 'rgba(255,255,255,0.05)');

            const floorCols = ['rgba(255,46,147,0.26)', 'rgba(0,229,255,0.22)', 'rgba(184,77,255,0.26)', 'rgba(255,230,0,0.18)'];
            for (let ry = 410; ry < 746; ry += 42) {
                for (let rx = 412; rx < 1028; rx += 56) {
                    const ti = (Math.floor(rx / 56) + Math.floor(ry / 42) + beat) % floorCols.length;
                    pRect(c, rx + 2, ry + 2, 52, 38, floorCols[ti]);
                }
            }
            pOutlinedRect(c, 408, 406, 624, 344, 'rgba(0,0,0,0)', '#b84dff');

            pOutlinedRect(c, 648, 866, 144, 42, '#6a2e98');
            pRect(c, 656, 872, 128, 30, '#ff2e93');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffffff';
            c.fillText('🚪 RA PHỐ ĐÊM [Q / E]', 720, 892);
            c.restore();

            pRect(c, 8, 112, 14, 820, '#361c4d');
            pRect(c, 1418, 112, 14, 820, '#361c4d');
            pRect(c, 8, 924, 640, 14, '#361c4d');
            pRect(c, 792, 924, 640, 14, '#361c4d');
        },
        buildRenderables(shop) {
            const items = [];
            const visitors = getShopVisitors(shop);
            const hasKyDuyen = shop.name.includes('SKYLINE') && visitors.some((n) => n.id === 'ky_duyen');

            // 1. Sân khấu lớn bên trái (sortY = 165 để Kỳ Duyên đứng ở y=174 -> sortY=212 hiện ĐÈ TRÊN mặt sân khấu!)
            items.push({
                sortY: 165,
                draw: (c) => {
                    pRect(c, 112, 300, 586, 14, 'rgba(0,0,0,0.4)');
                    pOutlinedRect(c, 108, 134, 590, 174, '#4a2168');
                    pRect(c, 114, 140, 578, 152, '#2d1445');
                    pOutlinedRect(c, 108, 134, 42, 162, '#8c1d4c'); // rèm trái
                    pOutlinedRect(c, 656, 134, 42, 162, '#8c1d4c'); // rèm phải
                    // Loa thùng lớn hai góc sân khấu
                    for (const lx of [162, 600]) {
                        pOutlinedRect(c, lx, 150, 42, 68, '#1b1b22');
                        pRect(c, lx + 10, 160, 22, 22, '#455a64');
                        pRect(c, lx + 10, 188, 22, 22, '#455a64');
                    }
                    pOutlinedRect(c, 356, 296, 96, 14, '#7b3fa0'); // bậc thang sân khấu

                    if (hasKyDuyen) {
                        // Vòng ánh sáng spotlight vàng + chân micro cho Kỳ Duyên
                        c.save();
                        c.globalAlpha = 0.24;
                        c.fillStyle = '#ffe082';
                        c.beginPath();
                        c.ellipse(404, 224, 72, 28, 0, 0, Math.PI * 2);
                        c.fill();
                        c.restore();
                        pRect(c, 428, 198, 4, 38, '#cfd8dc');
                        pRect(c, 424, 194, 12, 6, '#eceff1');
                        const noteFloat = Math.sin(performance.now() / 240) * 5;
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 14px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe099';
                        c.fillText('♪ ♫ ♪', 462, 184 + noteFloat);
                        c.fillText('🎤 Sân Khấu Acoustic · Kỳ Duyên', 404, 282);
                        c.restore();
                    } else {
                        // Bàn DJ cực ngầu với 2 mâm xoay + cột sóng âm nhảy theo nhịp beat!
                        const eqBeat = performance.now() * 0.012;
                        pOutlinedRect(c, 314, 192, 180, 56, '#1a2026', '#00e5ff');
                        pOutlinedRect(c, 336, 202, 36, 36, '#37474f');
                        pOutlinedRect(c, 436, 202, 36, 36, '#37474f');
                        // Vạch đĩa xoay chuyển động trên 2 mâm
                        const spin = Math.floor(eqBeat) % 2;
                        pRect(c, 344 + spin * 10, 218, 12, 3, '#ff2e93');
                        pRect(c, 444 + (1 - spin) * 10, 218, 12, 3, '#00e5ff');
                        // 5 cột sóng âm equalizer nhảy lên xuống
                        for (let b = 0; b < 5; b++) {
                            const bh = 6 + Math.round(Math.abs(Math.sin(eqBeat + b * 1.1)) * 18);
                            pRect(c, 384 + b * 8, 234 - bh, 5, bh, b % 2 ? '#ff2e93' : '#00e5ff');
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#00f7ff';
                        c.fillText('🎧 BÀN DJ & SÂN KHẤU PHỐ ĐÊM', 404, 282);
                        c.restore();
                    }
                }
            });

            // 2. Quầy Bar dài góc phải (sortY = 304 để Bartender đứng ở y = 184 -> sortY = 222 nằm phía sau quầy!)
            items.push({
                sortY: 304,
                draw: (c) => {
                    pRect(c, 860, 298, 464, 14, 'rgba(0,0,0,0.34)');
                    pOutlinedRect(c, 856, 234, 468, 70, '#6a2e98');
                    pRect(c, 862, 238, 456, 18, '#b84dff');
                    pRect(c, 862, 258, 456, 40, '#3a1a59');
                    // Hàng chai rượu phát sáng phía trên
                    const bCols = ['#00e5ff', '#ff2e93', '#ffe600', '#76ff03', '#ff9100'];
                    for (let i = 0; i < 10; i++) {
                        pOutlinedRect(c, 886 + i * 42, 224, 12, 22, bCols[i % bCols.length]);
                    }
                    // 5 ghế bar cao trước quầy
                    for (let i = 0; i < 5; i++) {
                        pOutlinedRect(c, 898 + i * 86, 310, 28, 16, '#d81b60');
                    }
                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12.5px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#fff3d6';
                    c.fillText('🍸 Quầy Bar Cocktail & Đồ Uống [E]', 1090, 284);
                    c.restore();
                }
            });

            // 4 khu VIP Lounge
            items.push({ sortY: 542, draw: (c) => drawClubVipBooth(c, 86, 446) });
            items.push({ sortY: 748, draw: (c) => drawClubVipBooth(c, 86, 652) });
            items.push({ sortY: 542, draw: (c) => drawClubVipBooth(c, 1176, 446) });
            items.push({ sortY: 748, draw: (c) => drawClubVipBooth(c, 1176, 652) });
            return items;
        },
        drawLighting(c) {
            const beat = Math.floor(performance.now() / 200);
            const pal = ['#ff2e93', '#00e5ff', '#ffe600', '#b84dff'];
            const sway = Math.sin(performance.now() / 360) * 140;
            c.save();
            c.globalAlpha = 0.14;
            c.fillStyle = pal[beat % pal.length];
            c.beginPath();
            c.moveTo(420, 112);
            c.lineTo(540 + sway, 760);
            c.lineTo(700 + sway, 760);
            c.closePath();
            c.fill();
            c.fillStyle = pal[(beat + 2) % pal.length];
            c.beginPath();
            c.moveTo(1020, 112);
            c.lineTo(740 - sway, 760);
            c.lineTo(900 - sway, 760);
            c.closePath();
            c.fill();
            c.restore();
        },
        getInteractables(shop) {
            const list = [
                {
                    id: 'club_bar', type: 'SHOP_COUNTER', x: 1090, y: 318, radius: 130,
                    clickRect: { x: 856, y: 170, w: 468, h: 150 },
                    hintX: 1090, hintY: 156, hint: '🍸 Quầy Bar [E]',
                    label: '🍸 Quầy Bar Phố Đêm · Nhấn [E] gọi đồ uống hoặc xem thông tin quán',
                    action: () => useShopCounter()
                }
            ];
            const kyDuyen = shop.name.includes('SKYLINE') ? getShopVisitors(shop).find((n) => n.id === 'ky_duyen') : null;
            if (kyDuyen) {
                list.push({
                    id: 'stage_ky_duyen', type: 'NPC', x: 404, y: 318, radius: 120,
                    clickRect: { x: 320, y: 150, w: 170, h: 160 },
                    hintX: 404, hintY: 140, hint: '🎤 Kỳ Duyên [E]',
                    label: '🎤 Ca sĩ Kỳ Duyên đang hát Acoustic · Nhấn [E] trò chuyện & cổ vũ!',
                    action: () => openNPCDialogue(kyDuyen)
                });
            }
            const djKen = !shop.name.includes('SKYLINE') ? getShopVisitors(shop).find((n) => n.id === 'dj_ken') : null;
            if (djKen) {
                list.push({
                    id: 'stage_dj_ken', type: 'NPC', x: 404, y: 318, radius: 120,
                    clickRect: { x: 320, y: 150, w: 170, h: 160 },
                    hintX: 404, hintY: 140, hint: '🎧 DJ Ken [E]',
                    label: '🎧 DJ Ken đang chơi nhạc cháy sân khấu · Nhấn [E] trò chuyện!',
                    action: () => openNPCDialogue(djKen)
                });
            }
            list.push({
                id: 'dance_floor', type: 'SHOP_PROP', x: 720, y: 580, radius: 125,
                clickRect: { x: 560, y: 470, w: 320, h: 220 },
                hintX: 720, hintY: 525, hint: '💃 Quẩy nhạc [E]',
                label: '💃 Sàn Nhảy LED Phố Đêm · Nhấn [E] nhún nhảy theo nhịp nhạc cùng đám đông!',
                action: () => {
                    GI.triggerPlayerDance(320);
                    GameAudio?.playClick();
                    showToast('💃 Bạn hòa mình vào nhịp nhạc sôi động trên sàn LED Quận 1!', 180);
                }
            });
            return list;
        }
    });

    // --- 2. QUÁN NƯỚNG & ỐC & LẨU ĐÊM BỜ KÈ (1320 x 880) ---
    function drawNightFoodTable(c, x, y, isHotpot) {
        pRect(c, x + 4, y + 66, 146, 10, 'rgba(0,0,0,0.24)');
        for (const gx of [x + 20, x + 94]) {
            pOutlinedRect(c, gx, y - 20, 28, 18, '#8c5a3c');
            pOutlinedRect(c, gx, y + 68, 28, 18, '#8c5a3c');
        }
        pOutlinedRect(c, x, y, 146, 66, '#6d4c41');
        pRect(c, x + 5, y + 5, 136, 56, '#d9b58c');
        const flame = (Math.floor(tickCount / 10) % 2) === 0 ? '#ff9800' : '#ff5722';
        if (isHotpot) {
            pOutlinedRect(c, x + 48, y + 14, 50, 38, '#546e7a'); // nồi lẩu inox
            pRect(c, x + 54, y + 20, 38, 26, '#e65100'); // nước lẩu chua cay
            pRect(c, x + 62, y + 26, 10, 8, '#ffab91');
            pRect(c, x + 76, y + 32, 10, 8, '#81c784');
        } else {
            pOutlinedRect(c, x + 46, y + 14, 54, 38, '#263238'); // bếp nướng than hồng
            pRect(c, x + 52, y + 20, 42, 26, flame);
            pRect(c, x + 56, y + 24, 34, 4, '#cfd8dc');
            pRect(c, x + 56, y + 34, 34, 4, '#cfd8dc');
        }
        pOutlinedRect(c, x + 16, y + 22, 16, 22, '#f0c343'); // ly bia vàng
        pOutlinedRect(c, x + 114, y + 22, 16, 22, '#f0c343');
    }

    GI.registerShop({
        id: 'NIGHT_BBQ_HOTPOT',
        match: (shop) => Boolean(shop && shop.name && (shop.name.includes('QUÁN NƯỚNG') || shop.name.includes('ỐC') || shop.name.includes('LẨU'))),
        width: 1320,
        height: 880,
        spawn: { x: 642, y: 766, dir: 'up' },
        exitZone: { x: 584, y: 808, w: 152, h: 48 },
        guideCounter: { x: 660, y: 266 },
        bounds: { minX: 28, maxX: 1292, minY: 112, maxY: 858 },
        visitorSpots: [
            { x: 186, y: 400, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🍻' },
            { x: 1036, y: 400, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍻' },
            { x: 186, y: 588, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🍺' },
            { x: 1036, y: 588, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍺' }
        ],
        shopkeepers: [
            {
                id: 'anh_dung_bep_dem',
                name: 'Anh Dũng (Bếp Đêm)',
                x: 642, y: 182, defaultDir: 'down', genderIndex: 0,
                look: [1.04, 1.0, 'crop', '#2a2220', 1, 'none', 'plain', '#963420', '#692113'],
                shirt: '#963420', shadow: '#692113', shorts: '#212529', accessory: 'none',
                phase: 0.8, action: 'bartend', patrolRange: 72
            }
        ],
        ambientActors: [
            { x: 244, y: 400, dir: 'down', isSeated: true, genderIndex: 0, shirt: '#3b78b8', shadow: '#26507d', action: 'clink', talkDir: 'left', drinkIcon: '🍻', phase: 1.4 },
            { x: 1094, y: 588, dir: 'down', isSeated: true, genderIndex: 1, shirt: '#e5a93c', shadow: '#a67621', action: 'clink', talkDir: 'left', drinkIcon: '🍺', phase: 2.7 }
        ],
        colliders: [
            { x: 422, y: 112, w: 476, h: 192 },
            { x: 76, y: 124, w: 236, h: 80 },
            { x: 1008, y: 124, w: 236, h: 80 },
            { x: 154, y: 404, w: 148, h: 104 },
            { x: 154, y: 592, w: 148, h: 104 },
            { x: 1018, y: 404, w: 148, h: 104 },
            { x: 1018, y: 592, w: 148, h: 104 }
        ],
        onEnter(shop) {
            GI.setShopBubble(
                shop.name.includes('NƯỚNG') ? 'Xiên nướng sa tế than hồng mới lên vỉ thơm lừng, vô ngồi đi bạn!' : 'Ốc xào sả & lẩu hải sản tươi sống sủi bọt nè, ăn là ghiền!',
                660, 178, 230
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1336, 896, 'rgba(0,0,0,0.48)');
            pOutlinedRect(c, 0, 0, 1320, 880, '#4a231c');
            pRect(c, 10, 8, 1300, 104, '#3a1f1d');
            pRect(c, 10, 82, 1300, 26, '#6e2c1f');
            for (let x = 36; x < 1284; x += 52) {
                pRect(c, x, 100, 8, 8, (x / 52) % 2 ? '#ffd54f' : '#ff7043');
            }
            pOutlinedRect(c, 444, 14, 432, 60, '#2a120e');
            pOutlinedRect(c, 450, 20, 420, 48, '#8c2d19');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe082';
            c.fillText(`🔥 ${shop.name}`, 660, 42, 400);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffddc1';
            c.fillText(`Ẩm thực đêm Quận 1 · Mở cửa ${shopHoursLabel(shop)}`, 660, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1288, 752, '#695750', '#5e4d47');

            pOutlinedRect(c, 588, 808, 144, 42, '#8c2d19');
            pRect(c, 596, 814, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ ĐÊM [Q / E]', 660, 834);
            c.restore();

            pRect(c, 8, 112, 14, 760, '#4a231c');
            pRect(c, 1298, 112, 14, 760, '#4a231c');
            pRect(c, 8, 864, 580, 14, '#4a231c');
            pRect(c, 732, 864, 580, 14, '#4a231c');
        },
        buildRenderables(shop) {
            const isHotpot = shop.name.includes('ỐC') || shop.name.includes('LẨU');
            return [
                {
                    sortY: 304,
                    draw: (c) => {
                        pOutlinedRect(c, 422, 232, 476, 70, '#4a231c');
                        pRect(c, 428, 236, 464, 18, '#ffccbc');
                        pRect(c, 428, 256, 464, 40, '#7c3020');
                        // Bếp lửa mở rực đỏ trên quầy
                        pOutlinedRect(c, 456, 224, 140, 24, '#263238');
                        pRect(c, 462, 228, 128, 14, '#ff5722');
                        pOutlinedRect(c, 730, 224, 140, 24, '#263238');
                        pRect(c, 736, 228, 128, 14, isHotpot ? '#ff9800' : '#ff5722');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe082';
                        c.fillText(isHotpot ? '🍲 Quầy Ốc & Lẩu Hải Sản [E]' : '🍖 Quầy Bếp Nướng Than Hồng [E]', 660, 282);
                        c.restore();
                    }
                },
                {
                    sortY: 204,
                    draw: (c) => {
                        // Bể kính hải sản sủi bọt / Tủ ướp thịt
                        pOutlinedRect(c, 76, 124, 236, 80, '#2b5b73');
                        pRect(c, 84, 132, 220, 64, isHotpot ? '#4fa4b8' : '#e3f2fd');
                        for (let i = 0; i < 6; i++) {
                            pRect(c, 98 + i * 34, 152 + (i % 2) * 14, 16, 10, isHotpot ? '#e65100' : '#c84b31');
                        }
                    }
                },
                {
                    sortY: 204,
                    draw: (c) => {
                        // Thùng bia ướp đá & tủ nước ngọt
                        pOutlinedRect(c, 1008, 124, 236, 80, '#1e4d38');
                        pRect(c, 1016, 132, 220, 64, '#b2dfdb');
                        for (let i = 0; i < 7; i++) {
                            pOutlinedRect(c, 1026 + i * 29, 144, 16, 36, i % 2 ? '#2e7d32' : '#f0b643');
                        }
                    }
                },
                { sortY: 492, draw: (c) => drawNightFoodTable(c, 156, 422, isHotpot) },
                { sortY: 680, draw: (c) => drawNightFoodTable(c, 156, 610, isHotpot) },
                { sortY: 492, draw: (c) => drawNightFoodTable(c, 1020, 422, isHotpot) },
                { sortY: 680, draw: (c) => drawNightFoodTable(c, 1020, 610, isHotpot) }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 660, 260, 215, 105);
            D.drawWarmLampPool(c, 228, 460, 145, 95);
            D.drawWarmLampPool(c, 1092, 460, 145, 95);
            D.drawWarmLampPool(c, 228, 645, 145, 95);
            D.drawWarmLampPool(c, 1092, 645, 145, 95);
        },
        getInteractables(shop) {
            const list = [
                {
                    id: 'nightfood_counter', type: 'SHOP_COUNTER', x: 660, y: 314, radius: 130,
                    clickRect: { x: 422, y: 170, w: 476, h: 144 },
                    hintX: 660, hintY: 152, hint: '🔥 Gọi món [E]',
                    label: '🔥 Quầy Bếp Đêm · Nhấn [E] gọi đồ nướng / ốc lẩu nóng hổi hồi nhiều thể lực!',
                    action: () => useShopCounter()
                }
            ];
            if (shop && (shop.name.includes('ỐC') || shop.name.includes('LẨU'))) {
                const fishCount = window.GameMinigames?.getFishBagCount?.() || 0;
                list.push({
                    id: 'nightfood_fish_buy', type: 'SHOP_PROP', x: 960, y: 314, radius: 95,
                    clickRect: { x: 904, y: 214, w: 112, h: 100 },
                    hintX: 960, hintY: 196, hint: '🐟 Thu mua cá +25% [E]',
                    label: fishCount > 0
                        ? `🐟 Bếp Ốc Đêm thu mua Giỏ Cá (${fishCount} con) giá +25% · Nhấn [E] bán ngay!`
                        : '🐟 Bếp Ốc Đêm thu mua cá câu tươi sống giá +25% (Hiện giỏ cá đang trống)',
                    action: () => window.GameMinigames?.sellAllFish(1.25, 'Quán Ốc & Lẩu Đêm Bờ Kè')
                });
            }
            return list;
        }
    });

    // --- 3. BIA SÂN THƯỢNG (1320 x 880) ---
    GI.registerShop({
        id: 'BIA_SAN_THUONG',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('BIA SÂN THƯỢNG')),
        width: 1320,
        height: 880,
        spawn: { x: 642, y: 766, dir: 'up' },
        exitZone: { x: 584, y: 808, w: 152, h: 48 },
        guideCounter: { x: 660, y: 266 },
        bounds: { minX: 28, maxX: 1292, minY: 112, maxY: 858 },
        visitorSpots: [
            { x: 204, y: 454, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🍺' },
            { x: 1044, y: 454, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍻' },
            { x: 204, y: 636, dir: 'down', isSeated: true, action: 'clink', talkDir: 'right', drinkIcon: '🍺' },
            { x: 1044, y: 636, dir: 'down', isSeated: true, action: 'clink', talkDir: 'left', drinkIcon: '🍻' }
        ],
        shopkeepers: [
            {
                id: 'bartender_khoa',
                name: 'Anh Khoa (Sân Thượng)',
                x: 642, y: 182, defaultDir: 'down', genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#26242c', 1, 'none', 'plain', '#3d4f6b', '#26344a'],
                shirt: '#3d4f6b', shadow: '#26344a', shorts: '#212529', accessory: 'none',
                phase: 1.1, action: 'bartend', patrolRange: 76
            }
        ],
        ambientActors: [
            { x: 256, y: 454, dir: 'down', isSeated: true, genderIndex: 1, shirt: '#b6637e', shadow: '#7d3e53', action: 'clink', talkDir: 'left', drinkIcon: '🍻', phase: 0.7 },
            { x: 1096, y: 636, dir: 'down', isSeated: true, genderIndex: 0, shirt: '#4f8a46', shadow: '#30592a', action: 'clink', talkDir: 'left', drinkIcon: '🍺', phase: 2.3 }
        ],
        colliders: [
            { x: 442, y: 112, w: 436, h: 190 },
            { x: 146, y: 444, w: 162, h: 86 },
            { x: 146, y: 626, w: 162, h: 86 },
            { x: 1012, y: 444, w: 162, h: 86 },
            { x: 1012, y: 626, w: 162, h: 86 }
        ],
        onEnter() {
            GI.setShopBubble('Gió sân thượng Quận 1 mát rượi! Làm đĩa đậu phộng rang chill ngắm đêm nhé!', 660, 178, 220);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1336, 896, 'rgba(0,0,0,0.52)');
            pOutlinedRect(c, 0, 0, 1320, 880, '#2c3e50');
            // Bầu trời đêm Sài Gòn đầy sao & cao ốc xa xa phía trên lan can!
            pRect(c, 10, 8, 1300, 104, '#131d33');
            for (let sx = 38; sx < 1280; sx += 76) {
                pRect(c, sx, 22 + (sx % 3) * 14, 3, 3, '#fff3b0');
                pRect(c, sx + 28, 62, 34, 48, '#1e2c47'); // bóng cao ốc xa xa
                pRect(c, sx + 36, 72, 6, 6, '#ffe082');
                pRect(c, sx + 48, 84, 6, 6, '#80deea');
            }
            // Lan can kính sân thượng + dây đèn bóng tròn vàng ấm
            pRect(c, 10, 96, 1300, 14, '#546e7a');
            for (let x = 32; x < 1288; x += 58) {
                pRect(c, x, 92, 8, 8, '#ffd54f');
            }

            pOutlinedRect(c, 462, 16, 396, 56, '#1a2538');
            pOutlinedRect(c, 468, 22, 384, 44, '#2c3e50');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 16.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe082';
            c.fillText('🍺 BIA SÂN THƯỢNG · ROOFTOP Q.1', 660, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#d6eaf8';
            c.fillText(`Ngắm Đêm Sài Gòn · Mở cửa ${shopHoursLabel(shop)}`, 660, 59);
            c.restore();

            // Sàn gỗ deck sân thượng
            D.drawWoodPlankFloor(c, 16, 112, 1288, 752, '#5a504b', '#514742', 'rgba(20,16,14,0.28)');

            pOutlinedRect(c, 588, 808, 144, 42, '#37474f');
            pRect(c, 596, 814, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 XUỐNG PHỐ [Q / E]', 660, 834);
            c.restore();

            pRect(c, 8, 112, 14, 760, '#2c3e50');
            pRect(c, 1298, 112, 14, 760, '#2c3e50');
            pRect(c, 8, 864, 580, 14, '#2c3e50');
            pRect(c, 732, 864, 580, 14, '#2c3e50');
        },
        buildRenderables() {
            const drawRooftopTable = (c, x, y) => {
                pOutlinedRect(c, x, y, 162, 68, '#5c3828');
                pRect(c, x + 6, y + 6, 150, 56, '#8c5a3c');
                pOutlinedRect(c, x + 28, y + 20, 16, 22, '#f0c343');
                pOutlinedRect(c, x + 118, y + 20, 16, 22, '#f0c343');
                pOutlinedRect(c, x + 64, y + 24, 34, 20, '#d99a4e'); // đĩa đậu phộng rang
            };
            return [
                {
                    sortY: 302,
                    draw: (c) => {
                        pOutlinedRect(c, 442, 232, 436, 68, '#37474f');
                        pRect(c, 448, 236, 424, 18, '#cfd8dc');
                        pRect(c, 448, 256, 424, 38, '#5c3828');
                        // 3 vòi rót bia đồng sáng bóng
                        for (const vx of [510, 550, 590]) {
                            pOutlinedRect(c, vx, 212, 12, 26, '#e0b354');
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe082';
                        c.fillText('🍺 Quầy Bia Tươi Sân Thượng [E]', 660, 280);
                        c.restore();
                    }
                },
                { sortY: 512, draw: (c) => drawRooftopTable(c, 146, 444) },
                { sortY: 694, draw: (c) => drawRooftopTable(c, 146, 626) },
                { sortY: 512, draw: (c) => drawRooftopTable(c, 1012, 444) },
                { sortY: 694, draw: (c) => drawRooftopTable(c, 1012, 626) },
                {
                    sortY: 224,
                    draw: (c) => {
                        // Bảng Phi Tiêu Quán Bia trên tường bên phải quầy
                        pOutlinedRect(c, 962, 138, 76, 86, '#3e2723');
                        c.beginPath();
                        c.arc(1000, 180, 28, 0, Math.PI * 2);
                        c.fillStyle = '#1e2229';
                        c.fill();
                        c.beginPath();
                        c.arc(1000, 180, 20, 0, Math.PI * 2);
                        c.fillStyle = '#f4e8c8';
                        c.fill();
                        c.beginPath();
                        c.arc(1000, 180, 12, 0, Math.PI * 2);
                        c.fillStyle = '#27ae60';
                        c.fill();
                        c.beginPath();
                        c.arc(1000, 180, 5, 0, Math.PI * 2);
                        c.fillStyle = '#e74c3c';
                        c.fill();
                    }
                }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 660, 260, 210, 105);
            D.drawWarmLampPool(c, 228, 480, 155, 95);
            D.drawWarmLampPool(c, 1092, 480, 155, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'rooftop_counter', type: 'SHOP_COUNTER', x: 660, y: 312, radius: 125,
                    clickRect: { x: 442, y: 170, w: 436, h: 140 },
                    hintX: 660, hintY: 152, hint: '🍺 Quầy bia [E]',
                    label: '🍺 Quầy Bia Sân Thượng · Nhấn [E] gọi Đậu phộng rang (+20⚡)',
                    action: () => useShopCounter()
                },
                {
                    id: 'rooftop_darts', type: 'SHOP_PROP', x: 1000, y: 274, radius: 108,
                    clickRect: { x: 954, y: 132, w: 92, h: 118 },
                    hintX: 1000, hintY: 122, hint: '🎯 Phi tiêu [E]',
                    label: '🎯 Bảng Phi Tiêu Sân Thượng (Đấu 5 Lượt vs Anh Hưng / Đức Anh / Kỳ Duyên) · Nhấn [E]!',
                    action: () => window.GameMinigames?.startDartsGame?.()
                }
            ];
        }
    });

    // --- 4. NHÀ HÁT LỚN QUẬN 1 (1380 x 920) ---
    GI.registerShop({
        id: 'NHA_HAT_LON',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('NHÀ HÁT')),
        width: 1380,
        height: 920,
        spawn: { x: 672, y: 804, dir: 'up' },
        exitZone: { x: 614, y: 846, w: 152, h: 48 },
        guideCounter: { x: 690, y: 270 },
        bounds: { minX: 28, maxX: 1352, minY: 112, maxY: 898 },
        visitorSpots: [
            { x: 256, y: 452, dir: 'up', isSeated: true, action: 'applaud' },
            { x: 1056, y: 452, dir: 'up', isSeated: true, action: 'applaud' },
            { x: 356, y: 582, dir: 'up', isSeated: true, action: 'applaud' },
            { x: 956, y: 582, dir: 'up', isSeated: true, action: 'applaud' }
        ],
        shopkeepers: [
            {
                id: 'co_nhung_nha_hat',
                name: 'Ca Sĩ Nhà Hát',
                x: 672, y: 196, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#2b1b1e', 0, 'none', 'plain', '#8c1d4c', '#5e1131'],
                shirt: '#8c1d4c', shadow: '#5e1131', shorts: '#21161c', accessory: 'none',
                phase: 0.2, action: 'sing'
            },
            {
                id: 'nghe_si_piano',
                name: 'Nghệ Sĩ Piano',
                x: 326, y: 224, defaultDir: 'up', genderIndex: 0, isSeated: true,
                look: [1.0, 1.0, 'crop', '#222024', 0, 'none', 'plain', '#1f2229', '#121418'],
                shirt: '#1f2229', shadow: '#121418', shorts: '#181a1f', accessory: 'none',
                phase: 1.5, action: 'piano'
            }
        ],
        ambientActors: [
            { x: 174, y: 452, dir: 'up', isSeated: true, genderIndex: 0, shirt: '#34495e', shadow: '#1f2c38', action: 'applaud', phase: 0.5 },
            { x: 940, y: 452, dir: 'up', isSeated: true, genderIndex: 1, shirt: '#a85573', shadow: '#73354b', action: 'applaud', phase: 1.9 },
            { x: 462, y: 712, dir: 'up', isSeated: true, genderIndex: 0, shirt: '#5c4033', shadow: '#3a261d', action: 'applaud', phase: 2.8 }
        ],
        colliders: [
            // Sân khấu lớn phía trên
            { x: 160, y: 112, w: 1060, h: 196 },
            // 3 hàng ghế nhung đỏ hai bên lối thảm đỏ giữa (lối giữa rộng 240px!)
            { x: 118, y: 446, w: 430, h: 48 },
            { x: 832, y: 446, w: 430, h: 48 },
            { x: 118, y: 576, w: 430, h: 48 },
            { x: 832, y: 576, w: 430, h: 48 },
            { x: 118, y: 706, w: 430, h: 48 },
            { x: 832, y: 706, w: 430, h: 48 }
        ],
        onEnter() {
            GI.setShopBubble('Chào mừng quý khách tới Nhà Hát Sài Gòn! Sân khấu đêm nay đã sẵn sàng.', 690, 210, 220);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1396, 936, 'rgba(0,0,0,0.52)');
            pOutlinedRect(c, 0, 0, 1380, 920, '#4a1220');
            pRect(c, 10, 8, 1360, 104, '#3d1624');
            pRect(c, 10, 82, 1360, 26, '#7a1d30');
            pRect(c, 10, 80, 1360, 4, '#d4af37');

            pOutlinedRect(c, 492, 14, 396, 60, '#d4af37');
            pOutlinedRect(c, 498, 20, 384, 48, '#6b1b30');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f5d782';
            c.fillText('🎭 NHÀ HÁT LỚN SÀI GÒN', 690, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f8d7e0';
            c.fillText(`Sân Khấu Giao Hưởng & Kịch Nói · Mở ${shopHoursLabel(shop)}`, 690, 61);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1348, 792, '#4f202a', '#451b24', 'rgba(20,8,12,0.28)');
            // Thảm nhung đỏ trải dài giữa khán phòng
            pRect(c, 616, 316, 148, 530, '#9c2238');
            pRect(c, 624, 316, 4, 530, '#d4af37');
            pRect(c, 752, 316, 4, 530, '#d4af37');

            pOutlinedRect(c, 618, 846, 144, 42, '#7a1d30');
            pRect(c, 626, 852, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ ĐÊM [Q / E]', 690, 872);
            c.restore();

            pRect(c, 8, 112, 14, 800, '#4a1220');
            pRect(c, 1358, 112, 14, 800, '#4a1220');
            pRect(c, 8, 904, 610, 14, '#4a1220');
            pRect(c, 762, 904, 610, 14, '#4a1220');
        },
        buildRenderables() {
            const items = [];
            // Sân khấu lớn + Đàn Piano Grand + rèm nhung đỏ (sortY = 180 để Cô Nhung đứng ở y=214 hiện phía trước rèm sau!)
            items.push({
                sortY: 180,
                draw: (c) => {
                    pOutlinedRect(c, 160, 120, 1060, 184, '#7a1d30', '#d4af37');
                    pRect(c, 168, 128, 1044, 166, '#561826');
                    pOutlinedRect(c, 160, 120, 76, 184, '#a3223a');
                    pOutlinedRect(c, 1144, 120, 76, 184, '#a3223a');
                    // Đại dương cầm Grand Piano đen bóng góc trái sân khấu
                    pOutlinedRect(c, 286, 162, 118, 78, '#1a1c20');
                    pRect(c, 294, 218, 102, 14, '#ffffff'); // phím đàn trắng
                    for (let kx = 302; kx < 388; kx += 12) pRect(c, kx, 218, 6, 8, '#1a1c20');
                    pOutlinedRect(c, 632, 296, 116, 14, '#c28748'); // bậc thang sân khấu
                }
            });
            // 6 dãy ghế nhung đỏ khán phòng
            const seatRows = [446, 576, 706];
            seatRows.forEach((ry) => {
                for (const startX of [118, 832]) {
                    items.push({
                        sortY: ry + 46,
                        draw: (c) => {
                            for (let sx = startX; sx < startX + 410; sx += 54) {
                                pOutlinedRect(c, sx, ry, 44, 44, '#8c1d33');
                                pRect(c, sx + 6, ry + 6, 32, 18, '#c23650');
                                pRect(c, sx + 6, ry + 26, 32, 12, '#a3223a');
                            }
                        }
                    });
                }
            });
            return items;
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 690, 220, 260, 115);
            D.drawWarmLampPool(c, 690, 580, 240, 180);
        },
        getInteractables() {
            return [
                {
                    id: 'theater_stage', type: 'SHOP_COUNTER', x: 690, y: 320, radius: 130,
                    clickRect: { x: 480, y: 150, w: 420, h: 165 },
                    hintX: 690, hintY: 144, hint: '🎭 Sân khấu [E]',
                    label: '🎭 Sân Khấu Nhà Hát Lớn · Nhấn [E] xem lịch diễn',
                    action: () => useShopCounter()
                }
            ];
        }
    });

    // --- 5. NGÂN HÀNG VIETBANK 24/7 (1300 x 860) ---
    GI.registerShop({
        id: 'VIETBANK_247',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('VIETBANK')),
        width: 1300,
        height: 860,
        spawn: { x: 632, y: 746, dir: 'up' },
        exitZone: { x: 574, y: 788, w: 152, h: 48 },
        guideCounter: { x: 650, y: 266 },
        bounds: { minX: 28, maxX: 1272, minY: 112, maxY: 838 },
        visitorSpots: [
            { x: 244, y: 562, dir: 'down', isSeated: true },
            { x: 1016, y: 562, dir: 'down', isSeated: true }
        ],
        shopkeepers: [
            {
                id: 'chi_ngan_bank',
                name: 'Chị Ngân (VietBank)',
                x: 632, y: 180, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#1f1a18', 0, 'none', 'plain', '#1d5e4f', '#123d33'],
                shirt: '#1d5e4f', shadow: '#123d33', shorts: '#1d242b', accessory: 'none', phase: 0.1
            }
        ],
        colliders: [
            { x: 382, y: 112, w: 536, h: 192 },
            // Cửa hầm két sắt khổng lồ bên trái & 3 máy ATM bên phải
            { x: 76, y: 124, w: 156, h: 136 },
            { x: 1076, y: 128, w: 152, h: 128 },
            // 2 dãy ghế chờ ngân hàng
            { x: 162, y: 556, w: 230, h: 44 },
            { x: 908, y: 556, w: 230, h: 44 }
        ],
        onEnter() {
            GI.setShopBubble(
                bankDebt > 0 ? `Dư nợ hiện tại ${moneyLabel(bankDebt)}. Thanh toán đúng hạn để tăng điểm tín dụng nhé!` : 'VietBank sẵn sàng hỗ trợ vay vốn khởi nghiệp với lãi suất ưu đãi!',
                650, 176, 240
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1316, 876, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1300, 860, '#164237');
            pRect(c, 10, 8, 1280, 104, '#e0ede8');
            pRect(c, 10, 82, 1280, 26, '#1f5c4d');
            pRect(c, 10, 80, 1280, 4, '#f4d03f');

            pOutlinedRect(c, 456, 14, 388, 60, '#12382f');
            pOutlinedRect(c, 462, 20, 376, 48, '#1f5c4d');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f4d03f';
            c.fillText('🏦 NGÂN HÀNG VIETBANK 24/7', 650, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#d4efdf';
            c.fillText(`Vay Vốn Khởi Nghiệp · Tín Dụng: ${creditScore}đ · Mở ${shopHoursLabel(shop)}`, 650, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1268, 732, '#e6efec', '#d6e5df');
            D.drawOrnateRug(c, 520, 380, 260, 360, '#1f5c4d', '#589c8a', '#f4d03f');

            pOutlinedRect(c, 578, 788, 144, 42, '#1f5c4d');
            pRect(c, 586, 794, 128, 30, '#f4d03f');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 650, 814);
            c.restore();

            pRect(c, 8, 112, 14, 740, '#164237');
            pRect(c, 1278, 112, 14, 740, '#164237');
            pRect(c, 8, 844, 570, 14, '#164237');
            pRect(c, 722, 844, 570, 14, '#164237');
        },
        buildRenderables() {
            return [
                {
                    sortY: 304,
                    draw: (c) => {
                        pOutlinedRect(c, 382, 232, 536, 70, '#164237');
                        pRect(c, 388, 236, 524, 18, '#e8f5f1');
                        pRect(c, 388, 256, 524, 40, '#1f5c4d');
                        // 3 tấm kính ngăn quầy giao dịch
                        for (const gx of [404, 576, 748]) {
                            pOutlinedRect(c, gx, 204, 144, 34, 'rgba(180,230,235,0.45)', '#2e6b5e');
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#f4d03f';
                        c.fillText('💳 Quầy Giao Dịch & Vay Vốn VietBank [E]', 650, 282);
                        c.restore();
                    }
                },
                {
                    sortY: 260,
                    draw: (c) => {
                        // Cửa hầm két sắt thép khổng lồ
                        pOutlinedRect(c, 76, 124, 156, 136, '#37474f');
                        pOutlinedRect(c, 96, 142, 116, 100, '#546e7a');
                        pOutlinedRect(c, 132, 168, 44, 44, '#cfd8dc', '#263238'); // bánh xoay khóa két
                        pRect(c, 150, 174, 8, 32, '#37474f');
                        pRect(c, 138, 186, 32, 8, '#37474f');
                    }
                },
                {
                    sortY: 256,
                    draw: (c) => {
                        // 3 máy ATM phát sáng
                        for (let i = 0; i < 3; i++) {
                            const ax = 1080 + i * 50;
                            pOutlinedRect(c, ax, 132, 42, 118, '#164237');
                            pRect(c, ax + 6, 144, 30, 28, '#80deea');
                            pRect(c, ax + 8, 182, 26, 8, '#f4d03f');
                            pRect(c, ax + 10, 200, 22, 18, '#cfd8dc');
                        }
                    }
                },
                { sortY: 600, draw: (c) => { pOutlinedRect(c, 162, 556, 230, 44, '#1f5c4d'); pRect(c, 170, 564, 214, 28, '#589c8a'); } },
                { sortY: 600, draw: (c) => { pOutlinedRect(c, 908, 556, 230, 44, '#1f5c4d'); pRect(c, 916, 564, 214, 28, '#589c8a'); } }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 650, 260, 230, 100);
            D.drawWarmLampPool(c, 1152, 200, 115, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'bank_counter', type: 'SHOP_COUNTER', x: 650, y: 312, radius: 135,
                    clickRect: { x: 382, y: 170, w: 536, h: 142 },
                    hintX: 650, hintY: 152, hint: '💰 Vay vốn [E]',
                    label: '🏦 Quầy VietBank · Nhấn [E] mở hồ sơ Vay Vốn Khởi Nghiệp',
                    action: () => useShopCounter()
                },
                {
                    id: 'bank_atm', type: 'SHOP_PROP', x: 1152, y: 266, radius: 98,
                    clickRect: { x: 1076, y: 128, w: 152, h: 128 },
                    hintX: 1152, hintY: 116, hint: '🏧 ATM [E]',
                    label: '🏧 Trụ ATM VietBank 24/7 · Nhấn [E] tra cứu số dư & hạn mức vay',
                    action: () => {
                        const limit = 5000000 + creditScore * 400000 + Math.min(10000000, customerReputation * 100000);
                        GameAudio?.playClick();
                        showToast(`🏧 VietBank ATM: Tiền mặt ${moneyLabel(playerStats.money)} · Nợ ${moneyLabel(bankDebt)} · Hạn mức duyệt vay tối đa ${moneyLabel(limit)}.`, 260);
                    }
                }
            ];
        }
    });

    // --- 6. CAO ỐC SAIGON TOWER & VĂN PHÒNG (1320 x 880) ---
    GI.registerShop({
        id: 'OFFICE_TOWER',
        match: (shop) => Boolean(shop && shop.name && (shop.name.includes('SAIGON TOWER') || shop.name.includes('VĂN PHÒNG'))),
        width: 1320,
        height: 880,
        spawn: { x: 642, y: 766, dir: 'up' },
        exitZone: { x: 584, y: 808, w: 152, h: 48 },
        guideCounter: { x: 660, y: 262 },
        bounds: { minX: 28, maxX: 1292, minY: 112, maxY: 858 },
        visitorSpots: [
            { x: 204, y: 446, dir: 'down', isSeated: true },
            { x: 1044, y: 446, dir: 'down', isSeated: true },
            { x: 204, y: 630, dir: 'down', isSeated: true }
        ],
        shopkeepers: [
            {
                id: 'chi_linh_le_tan',
                name: 'Chị Linh (Lễ Tân)',
                x: 642, y: 180, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#1f1b1a', 0, 'none', 'plain', '#2c3e50', '#1a252f'],
                shirt: '#2c3e50', shadow: '#1a252f', shorts: '#181c20', accessory: 'none', phase: 0.5
            }
        ],
        colliders: [
            { x: 452, y: 112, w: 416, h: 188 },
            // 4 cụm bàn làm việc có máy tính
            { x: 134, y: 432, w: 210, h: 86 },
            { x: 134, y: 616, w: 210, h: 86 },
            { x: 976, y: 432, w: 210, h: 86 },
            { x: 976, y: 616, w: 210, h: 86 }
        ],
        onEnter() {
            GI.setShopBubble('Chào anh/chị! Dân văn phòng sáng nào cũng thèm cà phê đậm để chạy KPI lắm đó!', 660, 176, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1336, 896, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1320, 880, '#2c3e50');
            pRect(c, 10, 8, 1300, 104, '#dce4ea');
            pRect(c, 10, 82, 1300, 26, '#34495e');
            D.drawIndoorWindow(c, 128, 18, 112, 56, '#2c3e50');
            D.drawIndoorWindow(c, 1080, 18, 112, 56, '#2c3e50');

            // 2 Cửa thang máy inox trên tường
            for (const ex of [284, 944]) {
                pOutlinedRect(c, ex, 18, 86, 88, '#455a64');
                pRect(c, ex + 8, 26, 33, 76, '#b0bec5');
                pRect(c, ex + 45, 26, 33, 76, '#b0bec5');
            }

            pOutlinedRect(c, 464, 14, 392, 60, '#1b2631');
            pOutlinedRect(c, 470, 20, 380, 48, '#294866');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#85c1e9';
            c.fillText(`🏢 ${shop.name}`, 660, 42, 360);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ebf5fb';
            c.fillText(`Sảnh Công Sở & Tài Chính · Mở ${shopHoursLabel(shop)}`, 660, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1288, 752, '#dfe6ec', '#d1dce4');

            pOutlinedRect(c, 588, 808, 144, 42, '#2c3e50');
            pRect(c, 596, 814, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 660, 834);
            c.restore();

            pRect(c, 8, 112, 14, 760, '#2c3e50');
            pRect(c, 1298, 112, 14, 760, '#2c3e50');
            pRect(c, 8, 864, 580, 14, '#2c3e50');
            pRect(c, 732, 864, 580, 14, '#2c3e50');
        },
        buildRenderables() {
            const drawWorkstation = (c, x, y) => {
                pOutlinedRect(c, x, y, 210, 84, '#546e7a');
                pRect(c, x + 6, y + 6, 198, 72, '#cfd8dc');
                for (const mx of [x + 26, x + 126]) {
                    pOutlinedRect(c, mx, y + 14, 54, 34, '#263238');
                    pRect(c, mx + 5, y + 19, 44, 22, '#80deea');
                    pOutlinedRect(c, mx + 8, y + 54, 38, 12, '#eceff1');
                }
            };
            return [
                {
                    sortY: 300,
                    draw: (c) => {
                        pOutlinedRect(c, 452, 232, 416, 68, '#2c3e50');
                        pRect(c, 458, 236, 404, 18, '#eceff1');
                        pRect(c, 458, 256, 404, 38, '#34495e');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#85c1e9';
                        c.fillText('🏢 Quầy Lễ Tân Tòa Nhà [E]', 660, 280);
                        c.restore();
                    }
                },
                { sortY: 516, draw: (c) => drawWorkstation(c, 134, 432) },
                { sortY: 700, draw: (c) => drawWorkstation(c, 134, 616) },
                { sortY: 516, draw: (c) => drawWorkstation(c, 976, 432) },
                { sortY: 700, draw: (c) => drawWorkstation(c, 976, 616) }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 128, 18, 112, 165);
            D.drawWindowSunShaft(c, 1080, 18, 112, 165);
        },
        getInteractables() {
            return [
                {
                    id: 'office_counter', type: 'SHOP_COUNTER', x: 660, y: 310, radius: 120,
                    clickRect: { x: 452, y: 170, w: 416, h: 138 },
                    hintX: 660, hintY: 152, hint: '🏢 Lễ tân [E]',
                    label: '🏢 Quầy Lễ Tân · Nhấn [E] hỏi thăm tình hình khu văn phòng',
                    action: () => useShopCounter()
                }
            ];
        }
    });

    // --- 7. CƠM TRƯA VĂN PHÒNG & 5 TIỆM CHỢ KÊNH (GẠO, HỦ TIẾU, VEN KÊNH, CÁ, CHÈ) ---
    GI.registerShop({
        id: 'COM_TRUA_AND_CANAL',
        match: (shop) => Boolean(shop && shop.name && (
            shop.name.includes('CƠM TRƯA') || shop.name.includes('TIỆM GẠO') ||
            shop.name.includes('HỦ TIẾU') || shop.name.includes('VEN KÊNH') ||
            shop.name.includes('TIỆM CÁ') || shop.name.includes('TIỆM CHÈ')
        )),
        width: 1220,
        height: 840,
        spawn: { x: 592, y: 726, dir: 'up' },
        exitZone: { x: 534, y: 768, w: 152, h: 48 },
        guideCounter: { x: 610, y: 260 },
        bounds: { minX: 28, maxX: 1192, minY: 112, maxY: 818 },
        visitorSpots: [
            { x: 222, y: 420, dir: 'down', isSeated: true },
            { x: 904, y: 420, dir: 'down', isSeated: true },
            { x: 222, y: 604, dir: 'down', isSeated: true }
        ],
        getShopkeepers(shop) {
            const cfg = shop.name.includes('CƠM TRƯA') ? ['Cô Năm (Cơm Trưa)', 1, '#c8644b'] :
                shop.name.includes('TIỆM GẠO') ? ['Chú Sáu (Tiệm Gạo)', 0, '#6e8c68'] :
                shop.name.includes('HỦ TIẾU') ? ['Chú Tiều (Hủ Tiếu)', 0, '#d99a4e'] :
                shop.name.includes('VEN KÊNH') ? ['Dì Mười (Ven Kênh)', 1, '#4f8a7c'] :
                shop.name.includes('TIỆM CÁ') ? ['Chị Tư (Tiệm Cá)', 1, '#3b78b8'] :
                ['Cô Hai (Tiệm Chè)', 1, '#b6637e'];
            return [{
                id: 'sk_' + shop.name, name: cfg[0], x: 592, y: 176, defaultDir: 'down',
                genderIndex: cfg[1],
                look: [1.0, 1.0, cfg[1] ? 'bun' : 'crop', '#3b2c26', 1, 'none', 'plain', cfg[2], '#3e2c25'],
                shirt: cfg[2], shadow: '#3e2c25', shorts: '#2e3438', accessory: 'none', phase: 0.6
            }];
        },
        colliders: [
            { x: 392, y: 112, w: 436, h: 188 },
            { x: 76, y: 124, w: 230, h: 78 },
            { x: 914, y: 124, w: 230, h: 78 },
            { x: 162, y: 422, w: 146, h: 98 },
            { x: 162, y: 604, w: 146, h: 98 },
            { x: 912, y: 422, w: 146, h: 98 },
            { x: 912, y: 604, w: 146, h: 98 }
        ],
        onEnter(shop) {
            const greet = shop.name.includes('CƠM TRƯA') ? 'Cơm sườn nướng vừa quạt than xong, ăn no làm việc nhé!' :
                shop.name.includes('HỦ TIẾU') ? 'Hủ tiếu Nam Vang nước lèo hầm xương ngọt thanh nè cháu!' :
                shop.name.includes('TIỆM CHÈ') ? 'Chè đậu xanh nước cốt dừa mát lạnh giải nhiệt đây!' :
                shop.name.includes('TIỆM CÁ') ? 'Bánh mì chả cá nóng giòn mới chiên xong nè!' :
                'Chào cháu ghé sạp Chợ Kênh! Hôm nay cần mua gì nè?';
            GI.setShopBubble(greet, 610, 172, 230);
        },
        drawBase(c, shop) {
            const isChe = shop.name.includes('CHÈ');
            const isCa = shop.name.includes('TIỆM CÁ');
            pRect(c, -8, -8, 1236, 856, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1220, 840, '#5c4033');
            pRect(c, 10, 8, 1200, 104, isChe ? '#fceef5' : isCa ? '#e3f2f7' : '#f2e3c9');
            pRect(c, 10, 82, 1200, 26, isChe ? '#a85573' : isCa ? '#2b7a9b' : '#7a5238');
            D.drawIndoorWindow(c, 118, 18, 92, 54);
            D.drawIndoorWindow(c, 1010, 18, 92, 54);

            pOutlinedRect(c, 412, 14, 396, 60, '#3e2723');
            pOutlinedRect(c, 418, 20, 384, 48, isChe ? '#8c3b5a' : isCa ? '#1f5c7a' : '#7a442d');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText(`🍜 ${shop.name}`, 610, 42, 368);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f5e8d5';
            c.fillText(`Đặc sản bình dân Sài Gòn · Mở ${shopHoursLabel(shop)}`, 610, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1188, 712, isCa ? '#d8e6ea' : '#e6d7be', isCa ? '#c8dae0' : '#d9c6a8');

            pOutlinedRect(c, 538, 768, 144, 42, '#6d4c41');
            pRect(c, 546, 774, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 610, 794);
            c.restore();

            pRect(c, 8, 112, 14, 720, '#5c4033');
            pRect(c, 1198, 112, 14, 720, '#5c4033');
            pRect(c, 8, 824, 530, 14, '#5c4033');
            pRect(c, 682, 824, 530, 14, '#5c4033');
        },
        buildRenderables(shop) {
            const isChe = shop.name.includes('CHÈ');
            const isGao = shop.name.includes('GẠO');
            const isCanalMarket = shop.name.includes('VEN KÊNH');
            const trayCols = isChe
                ? ['#81c784', '#f48fb1', '#ffe082', '#ce93d8', '#fff59d', '#80deea']
                : isGao
                    ? ['#fffdf5', '#f5ebd8', '#e6d2b5', '#d9b38c', '#fffdf5', '#f5ebd8']
                    : ['#c84b31', '#e5a93c', '#5e9c49', '#d97248', '#f5dd8c', '#8c5a3c'];

            const drawCanalTable = (c, x, y) => {
                pOutlinedRect(c, x + 20, y - 18, 28, 16, '#8c5a3c');
                pOutlinedRect(c, x + 94, y - 18, 28, 16, '#8c5a3c');
                pOutlinedRect(c, x + 20, y + 66, 28, 16, '#8c5a3c');
                pOutlinedRect(c, x + 94, y + 66, 28, 16, '#8c5a3c');
                pOutlinedRect(c, x, y, 144, 64, '#7c4d34');
                pRect(c, x + 5, y + 5, 134, 54, '#f3e5cf');
                pOutlinedRect(c, x + 26, y + 18, 30, 28, '#fff8e1', '#5d4037');
                pRect(c, x + 31, y + 23, 20, 18, trayCols[0]);
                pOutlinedRect(c, x + 84, y + 18, 30, 28, '#fff8e1', '#5d4037');
                pRect(c, x + 89, y + 23, 20, 18, trayCols[1]);
            };

            return [
                {
                    sortY: 300,
                    draw: (c) => {
                        pOutlinedRect(c, 392, 230, 436, 70, '#5c3828');
                        pOutlinedRect(c, 402, 214, 416, 36, '#e3f2f5', '#546e7a'); // tủ kính món ăn / nồi chè / thúng gạo
                        for (let i = 0; i < 6; i++) {
                            pOutlinedRect(c, 414 + i * 66, 222, 52, 22, trayCols[i % trayCols.length]);
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe099';
                        c.fillText(`🍽️ Quầy ${shop.name} [E]`, 610, 280);
                        c.restore();
                    }
                },
                { sortY: 202, draw: (c) => D.drawProduceCrateIsland(c, 76, 124, 230, 78, isCanalMarket ? 'fruit' : 'grocery') },
                { sortY: 202, draw: (c) => D.drawProduceCrateIsland(c, 914, 124, 230, 78, isGao ? 'grocery' : 'fruit') },
                { sortY: 504, draw: (c) => drawCanalTable(c, 162, 438) },
                { sortY: 686, draw: (c) => drawCanalTable(c, 162, 620) },
                { sortY: 504, draw: (c) => drawCanalTable(c, 912, 438) },
                { sortY: 686, draw: (c) => drawCanalTable(c, 912, 620) }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 118, 18, 92, 160);
            D.drawWindowSunShaft(c, 1010, 18, 92, 160);
            D.drawWarmLampPool(c, 610, 260, 195, 95);
        },
        getInteractables(shop) {
            const list = [
                {
                    id: 'canal_counter', type: 'SHOP_COUNTER', x: 610, y: 310, radius: 125,
                    clickRect: { x: 392, y: 168, w: 436, h: 142 },
                    hintX: 610, hintY: 150, hint: '🍽️ Mua món [E]',
                    label: `🍽️ Quầy ${shop.name} · Nhấn [E] để xem thực đơn & mua hàng`,
                    action: () => useShopCounter()
                }
            ];
            if (shop && shop.name.includes('TIỆM CÁ')) {
                const fishCount = window.GameMinigames?.getFishBagCount?.() || 0;
                list.push({
                    id: 'canal_fish_buy', type: 'SHOP_PROP', x: 865, y: 310, radius: 96,
                    clickRect: { x: 815, y: 210, w: 108, h: 100 },
                    hintX: 865, hintY: 192, hint: '🐟 Bán cá +25% [E]',
                    label: fishCount > 0
                        ? `🐟 Tiệm Cá Chợ Kênh thu mua Giỏ Cá (${fishCount} con) giá +25% · Nhấn [E] bán ngay!`
                        : '🐟 Tiệm Cá Chợ Kênh thu mua cá câu tươi sống giá +25% (Hiện giỏ cá đang trống)',
                    action: () => window.GameMinigames?.sellAllFish(1.25, 'Tiệm Cá Chợ Kênh')
                });
            }
            return list;
        }
    });

    // --- 8. TRẠM THUÊ XE ĐẠP VEN BIỂN (1220 x 820) ---
    GI.registerShop({
        id: 'THUE_XE_DAP',
        match: (shop) => Boolean(shop && (shop.bikes || (shop.name && shop.name.includes('XE ĐẠP')))),
        width: 1220,
        height: 820,
        spawn: { x: 592, y: 710, dir: 'up' },
        exitZone: { x: 534, y: 748, w: 152, h: 48 },
        guideCounter: { x: 610, y: 260 },
        bounds: { minX: 28, maxX: 1192, minY: 112, maxY: 798 },
        visitorSpots: [
            { x: 416, y: 468, dir: 'left', isSeated: false },
            { x: 774, y: 468, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'anh_dat_xe_dap',
                name: 'Anh Đạt (Trạm Xe Đạp)',
                x: 592, y: 178, defaultDir: 'down', genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#2a221e', 2, 'none', 'plain', '#117864', '#0b4f41'],
                shirt: '#117864', shadow: '#0b4f41', shorts: '#2e3842', accessory: 'cap', phase: 0.9
            }
        ],
        colliders: [
            { x: 422, y: 112, w: 376, h: 186 },
            { x: 86, y: 318, w: 236, h: 80 },
            { x: 86, y: 508, w: 236, h: 80 },
            { x: 898, y: 318, w: 236, h: 80 },
            { x: 898, y: 508, w: 236, h: 80 }
        ],
        onEnter() {
            GI.setShopBubble('Chỉ 20.000đ/lượt đạp xe hóng gió biển ven bờ kè cực mát luôn bạn ơi!', 610, 174, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1236, 836, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1220, 820, '#117864');
            pRect(c, 10, 8, 1200, 104, '#e6f5f2');
            pRect(c, 10, 82, 1200, 26, '#148f77');
            D.drawIndoorWindow(c, 126, 18, 96, 54, '#117864');
            D.drawIndoorWindow(c, 998, 18, 96, 54, '#117864');

            pOutlinedRect(c, 424, 14, 372, 60, '#0b5345');
            pOutlinedRect(c, 430, 20, 360, 48, '#148f77');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#fff3b0';
            c.fillText('🚲 TRẠM THUÊ XE ĐẠP ĐÓN GIÓ', 610, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#d1f2eb';
            c.fillText(`20.000đ/lượt · Chạy siêu nhanh đường biển · Mở ${shopHoursLabel(shop)}`, 610, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1188, 692, '#dfecea', '#cfe3e0');

            pOutlinedRect(c, 538, 748, 144, 42, '#117864');
            pRect(c, 546, 754, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA ĐƯỜNG BIỂN [Q / E]', 610, 774);
            c.restore();

            pRect(c, 8, 112, 14, 700, '#117864');
            pRect(c, 1198, 112, 14, 700, '#117864');
            pRect(c, 8, 804, 530, 14, '#117864');
            pRect(c, 682, 804, 530, 14, '#117864');
        },
        buildRenderables() {
            const drawBikeRack = (c, x, y, cols) => {
                pOutlinedRect(c, x, y + 48, 236, 26, '#546e7a');
                for (let i = 0; i < 3; i++) {
                    const bx = x + 16 + i * 74;
                    pOutlinedRect(c, bx, y + 26, 18, 18, '#263238');
                    pOutlinedRect(c, bx + 40, y + 26, 18, 18, '#263238');
                    pRect(c, bx + 8, y + 24, 42, 5, cols[i % cols.length]);
                    pRect(c, bx + 22, y + 12, 5, 16, cols[i % cols.length]);
                    pRect(c, bx + 42, y + 10, 5, 20, '#cfd8dc');
                }
            };
            return [
                {
                    sortY: 298,
                    draw: (c) => {
                        pOutlinedRect(c, 422, 232, 376, 66, '#0e6251');
                        pRect(c, 428, 236, 364, 16, '#d1f2eb');
                        pRect(c, 428, 254, 364, 38, '#148f77');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#fff3b0';
                        c.fillText('🚲 Quầy Thuê / Trả Xe Đạp (20k) [E]', 610, 278);
                        c.restore();

                        // Bảng đăng ký Giải Đua Xe Đạp Ven Biển
                        pOutlinedRect(c, 810, 214, 80, 62, '#117864');
                        pRect(c, 815, 219, 70, 52, '#fff6e5');
                        pRect(c, 815, 219, 70, 16, '#f0b643');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 9.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = PAL.OUTLINE;
                        c.fillText('🏁 ĐUA XE', 850, 231);
                        c.fillStyle = '#c84b31';
                        c.fillText('500m', 850, 249);
                        c.fillStyle = '#1e8449';
                        c.fillText('250k [E]', 850, 264);
                        c.restore();
                    }
                },
                { sortY: 398, draw: (c) => drawBikeRack(c, 86, 318, ['#c84b31', '#3b78b8', '#e5a93c']) },
                { sortY: 588, draw: (c) => drawBikeRack(c, 86, 508, ['#4f8a46', '#9c27b0', '#e67e22']) },
                { sortY: 398, draw: (c) => drawBikeRack(c, 898, 318, ['#2980b9', '#d35400', '#16a085']) },
                { sortY: 588, draw: (c) => drawBikeRack(c, 898, 508, ['#c0392b', '#27ae60', '#f39c12']) }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 126, 18, 96, 165);
            D.drawWindowSunShaft(c, 998, 18, 96, 165);
        },
        getInteractables() {
            return [
                {
                    id: 'bike_counter', type: 'SHOP_COUNTER', x: 610, y: 306, radius: 118,
                    clickRect: { x: 422, y: 170, w: 376, h: 136 },
                    hintX: 610, hintY: 152, hint: '🚲 Thuê xe [E]',
                    label: '🚲 Quầy Thuê Xe Đạp · Nhấn [E] thuê xe 20.000đ chạy vi vu Khu Đón Gió!',
                    action: () => useShopCounter()
                },
                {
                    id: 'bike_race_board', type: 'SHOP_PROP', x: 848, y: 306, radius: 95,
                    clickRect: { x: 798, y: 210, w: 104, h: 96 },
                    hintX: 848, hintY: 192, hint: '🏁 Đua xe đạp [E]',
                    label: '🏁 Giải Đua Xe Đạp 5AM · 4 Bản Đồ & 3 Đối Thủ AI (Thưởng tới 420k & Buff Tốc Độ) · Nhấn [E] thi đấu!',
                    action: () => window.GameMinigames?.startBikeRace()
                }
            ];
        }
    });

    // =========================================================================
    // ĐỢT 6 — TẤT CẢ 13 MẶT BẰNG QUÁN CỦA NGƯỜI CHƠI (1360 x 900)
    // ĐỒ ĐẠC & NHÂN VIÊN THAY ĐỔI TRỰC QUAN THEO LOẠI HÌNH & GÓI NÂNG CẤP!
    // =========================================================================
    function drawPlayerCafeTable(c, x, y, deluxe = false) {
        pRect(c, x + 4, y + 60, 124, 10, 'rgba(0,0,0,0.22)');
        if (deluxe) {
            // Sofa da ấm áp khi đã nâng cấp Bàn Ghế (seating)
            pOutlinedRect(c, x + 8, y - 24, 108, 22, '#5c3828');
            pRect(c, x + 14, y - 19, 96, 12, '#a66341');
            pOutlinedRect(c, x + 8, y + 66, 108, 22, '#5c3828');
            pRect(c, x + 14, y + 71, 96, 12, '#a66341');
        } else {
            for (const gx of [x + 18, x + 78]) {
                pOutlinedRect(c, gx, y - 18, 26, 16, '#8c5a3c');
                pOutlinedRect(c, gx, y + 66, 26, 16, '#8c5a3c');
            }
        }
        pOutlinedRect(c, x, y, 124, 62, '#6e432c');
        pRect(c, x + 5, y + 5, 114, 52, deluxe ? '#d9b58c' : '#c89e72');
        // Ly cà phê phin & chậu hoa mini trên bàn
        pOutlinedRect(c, x + 24, y + 18, 16, 18, '#ffffff');
        pRect(c, x + 27, y + 22, 10, 10, '#5c3317');
        pOutlinedRect(c, x + 82, y + 18, 16, 18, '#ffffff');
        pRect(c, x + 85, y + 22, 10, 10, '#c88b5a');
        if (deluxe) {
            pOutlinedRect(c, x + 54, y + 22, 16, 16, '#537765');
            pRect(c, x + 57, y + 16, 10, 8, '#f0c343');
        }
    }

    // =========================================================================
    // HỆ THỐNG KHÁCH RA VÀO THỰC TẾ TRONG QUÁN CỦA NGƯỜI CHƠI (ĐỒNG BỘ DOANH THU)
    // =========================================================================
    const SHOP_CUSTOMER_PROFILES = [
        { name: 'Anh Minh', genderIndex: 0, look: [1.0, 1.0, 'short', '#241b18', 0, 'none', 'plain', '#3d7ea6', '#285775'], shirt: '#3d7ea6', shadow: '#285775', shorts: '#2e343b', accessory: 'none' },
        { name: 'Chị Hương', genderIndex: 1, look: [0.95, 1.0, 'long', '#332018', 0, 'none', 'plain', '#d97b66', '#9e503f'], shirt: '#d97b66', shadow: '#9e503f', shorts: '#3c2f34', accessory: 'none' },
        { name: 'Bạn Khánh', genderIndex: 0, look: [0.98, 1.0, 'spiky', '#1f1918', 0, 'none', 'plain', '#5c946e', '#3c6b4b'], shirt: '#5c946e', shadow: '#3c6b4b', shorts: '#2b3036', accessory: 'cap' },
        { name: 'Chị Thảo', genderIndex: 1, look: [0.94, 1.0, 'bun', '#2c1e18', 0, 'none', 'plain', '#e3b23c', '#a87d1e'], shirt: '#e3b23c', shadow: '#a87d1e', shorts: '#3a3532', accessory: 'none' },
        { name: 'Chú Hùng', genderIndex: 0, look: [1.02, 1.0, 'short', '#4e4642', 0, 'none', 'plain', '#8d6e63', '#5d4037'], shirt: '#8d6e63', shadow: '#5d4037', shorts: '#2f2c2a', accessory: 'none' },
        { name: 'Bạn Linh', genderIndex: 1, look: [0.93, 1.0, 'bob', '#261a16', 0, 'none', 'plain', '#9b72aa', '#6a4878'], shirt: '#9b72aa', shadow: '#6a4878', shorts: '#2d2b36', accessory: 'none' },
        { name: 'Anh Tuấn', genderIndex: 0, look: [1.0, 1.0, 'part', '#1c1817', 0, 'none', 'plain', '#c85a32', '#8e3b1e'], shirt: '#c85a32', shadow: '#8e3b1e', shorts: '#262b30', accessory: 'none' },
        { name: 'Cô Mai', genderIndex: 1, look: [0.95, 1.0, 'bun', '#3b2d28', 0, 'none', 'plain', '#4f9d9d', '#326d6d'], shirt: '#4f9d9d', shadow: '#326d6d', shorts: '#2f3538', accessory: 'none' }
    ];

    const SHOP_ORDER_ICONS = {
        cafe: '☕',
        bakery: '🥐',
        florist: '💐',
        restaurant: '🍜',
        fashion: '👗',
        lounge: '🍸',
        coworking: '💻'
    };

    const SHOP_ENJOY_EMOTES = {
        cafe: ['☕', '😋', '✨'],
        bakery: ['🥐', '😋', '💛'],
        florist: ['💐', '🌸', '✨'],
        restaurant: ['🍜', '😋', '🔥'],
        fashion: ['👗', '✨', '🛍️'],
        lounge: ['🍸', '🎶', '✨'],
        coworking: ['💻', '☕', '💡']
    };

    const liveShopState = {
        rentalId: null,
        customers: [],
        popups: [],
        spawnTimer: 90,
        nextId: 1
    };

    function getPlayerShopSeats(hasSeating) {
        const seats = [
            { id: 'L1T', x: 184, y: 392, dir: 'down', aisleX: 340 },
            { id: 'L1B', x: 184, y: 522, dir: 'up', aisleX: 340 },
            { id: 'R1T', x: 1146, y: 392, dir: 'down', aisleX: 1000 },
            { id: 'R1B', x: 1146, y: 522, dir: 'up', aisleX: 1000 }
        ];
        if (hasSeating) {
            seats.push(
                { id: 'L2T', x: 184, y: 588, dir: 'down', aisleX: 340 },
                { id: 'L2B', x: 184, y: 718, dir: 'up', aisleX: 340 },
                { id: 'R2T', x: 1146, y: 588, dir: 'down', aisleX: 1000 },
                { id: 'R2B', x: 1146, y: 718, dir: 'up', aisleX: 1000 }
            );
        }
        return seats;
    }

    function getShopTrafficConfig(biz) {
        if (!biz || biz.pending || biz.rentOverdue) {
            return { open: false, maxCount: 0, spawnInterval: 999, dailyNet: 0, orderAvg: 0 };
        }
        const isLounge = biz.type?.id === 'lounge';
        const isOpenHours = isLounge ? (playerStats.hour >= 14 || playerStats.hour < 2) : (playerStats.hour >= 5 && playerStats.hour < 22);
        if (!isOpenHours) {
            return { open: false, maxCount: 0, spawnInterval: 999, dailyNet: 0, orderAvg: 0 };
        }
        const dailyNet = typeof getBusinessEstimatedDailyNet === 'function' ? getBusinessEstimatedDailyNet(biz) : 0;
        const hasSeating = Boolean(biz.upgrades?.seating);
        const hasAwning = Boolean(biz.upgrades?.awning);
        const repBonus = customerReputation >= 65 ? 1 : 0;
        const revTier = Math.min(3, Math.floor(dailyNet / 260000));
        const baseMax = (dailyNet > 0 || biz.hasStaff) ? 3 : 2;
        const maxCount = Math.min(hasSeating ? 7 : 5, baseMax + revTier + (hasSeating ? 1 : 0) + (hasAwning ? 1 : 0) + repBonus);
        const spawnInterval = Math.max(110, 290 - revTier * 40 - (hasAwning ? 25 : 0) - (biz.hasStaff ? 20 : 0));
        const ordersPerDay = Math.max(7, Math.min(16, 7 + Math.floor(dailyNet / 160000)));
        const orderAvg = dailyNet > 0 ? Math.max(15000, Math.round((dailyNet / ordersPerDay) / 1000) * 1000) : 0;
        return { open: true, maxCount, spawnInterval, dailyNet, orderAvg };
    }

    function pickFreeCounterX() {
        const slots = [496, 566, 636, 706, 776, 842];
        const used = new Set(liveShopState.customers
            .filter((c) => c.state === 'entering' || c.state === 'ordering')
            .map((c) => c.counterSlot));
        const free = slots.filter((sx) => !used.has(sx));
        return free.length ? free[Math.floor(Math.random() * free.length)] : slots[Math.floor(Math.random() * slots.length)];
    }

    function pickFreeSeat(hasSeating) {
        const seats = getPlayerShopSeats(hasSeating);
        const taken = new Set(liveShopState.customers.map((c) => c.seatId).filter(Boolean));
        const free = seats.filter((s) => !taken.has(s.id));
        return free.length ? free[Math.floor(Math.random() * free.length)] : null;
    }

    function spawnLiveShopCustomer(biz, prePlaced = false) {
        const profile = SHOP_CUSTOMER_PROFILES[Math.floor(Math.random() * SHOP_CUSTOMER_PROFILES.length)];
        const hasSeating = Boolean(biz?.upgrades?.seating);
        const counterSlot = pickFreeCounterX();
        const typeId = biz?.type?.id || 'cafe';
        const icon = SHOP_ORDER_ICONS[typeId] || '☕';
        const emotes = SHOP_ENJOY_EMOTES[typeId] || ['☕', '✨'];

        const cust = {
            id: liveShopState.nextId++,
            profile,
            x: 660 + Math.round((Math.random() - 0.5) * 60),
            y: 836,
            dir: 'up',
            animFrame: 0,
            animTick: 0,
            speed: 1.55 + Math.random() * 0.45,
            state: 'entering',
            waypoints: [{ x: counterSlot, y: 334 }],
            counterSlot,
            seatId: null,
            seatDir: 'down',
            timer: 0,
            icon,
            emote: emotes[Math.floor(Math.random() * emotes.length)],
            paid: false
        };

        if (prePlaced) {
            const seat = pickFreeSeat(hasSeating);
            if (seat && Math.random() < 0.68) {
                cust.x = seat.x;
                cust.y = seat.y;
                cust.dir = seat.dir;
                cust.seatId = seat.id;
                cust.seatDir = seat.dir;
                cust.state = 'seated';
                cust.waypoints = [];
                cust.timer = 220 + Math.random() * 340;
                cust.paid = true;
            } else {
                cust.x = counterSlot;
                cust.y = 334;
                cust.dir = 'up';
                cust.state = 'ordering';
                cust.waypoints = [];
                cust.timer = 70 + Math.random() * 90;
            }
        }
        liveShopState.customers.push(cust);
    }

    function initLiveShopCustomers(shop) {
        const biz = businesses[shop.rental.id];
        liveShopState.rentalId = shop.rental.id;
        liveShopState.customers = [];
        liveShopState.popups = [];
        liveShopState.spawnTimer = 95;
        const cfg = getShopTrafficConfig(biz);
        if (!cfg.open) return;
        const initialCount = Math.max(1, Math.min(cfg.maxCount - 1, Math.ceil(cfg.maxCount * 0.6)));
        for (let i = 0; i < initialCount; i++) {
            spawnLiveShopCustomer(biz, true);
        }
    }

    function moveCustomerAlongWaypoints(c, step) {
        if (!c.waypoints.length) return true;
        const target = c.waypoints[0];
        const dx = target.x - c.x;
        const dy = target.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= step) {
            c.x = target.x;
            c.y = target.y;
            c.waypoints.shift();
            return c.waypoints.length === 0;
        }
        c.x += (dx / dist) * step;
        c.y += (dy / dist) * step;
        if (Math.abs(dx) > Math.abs(dy)) c.dir = dx > 0 ? 'right' : 'left';
        else c.dir = dy > 0 ? 'down' : 'up';
        c.animTick += dt;
        if (c.animTick >= 10) {
            c.animTick = 0;
            c.animFrame = (c.animFrame + 1) % 4;
        }
        return false;
    }

    function updateLiveShopCustomers(shop) {
        const biz = businesses[shop.rental.id];
        if (liveShopState.rentalId !== shop.rental.id) {
            initLiveShopCustomers(shop);
        }
        // Cập nhật hiệu ứng tiền bay lên
        for (let i = liveShopState.popups.length - 1; i >= 0; i--) {
            const p = liveShopState.popups[i];
            p.y -= 0.55 * dt;
            p.life -= dt;
            if (p.life <= 0) liveShopState.popups.splice(i, 1);
        }

        if (isAnyModalOpen()) return;
        const cfg = getShopTrafficConfig(biz);
        const hasSeating = Boolean(biz?.upgrades?.seating);

        if (cfg.open && liveShopState.customers.length < cfg.maxCount) {
            liveShopState.spawnTimer -= dt;
            if (liveShopState.spawnTimer <= 0) {
                spawnLiveShopCustomer(biz, false);
                liveShopState.spawnTimer = cfg.spawnInterval * (0.75 + Math.random() * 0.5);
            }
        }

        for (let i = liveShopState.customers.length - 1; i >= 0; i--) {
            const c = liveShopState.customers[i];
            const step = c.speed * dt;

            if (c.state === 'entering') {
                if (moveCustomerAlongWaypoints(c, step)) {
                    c.dir = 'up';
                    c.state = 'ordering';
                    c.timer = 90 + Math.random() * 80;
                }
            } else if (c.state === 'ordering') {
                c.dir = 'up';
                c.timer -= dt;
                if (c.timer <= 0) {
                    // Thanh toán thực tế đồng bộ với doanh thu ngày của quán
                    if (!c.paid && cfg.orderAvg > 0 && typeof recordBusinessLiveOrder === 'function') {
                        const jitter = 0.8 + Math.random() * 0.4;
                        const paid = recordBusinessLiveOrder(biz, cfg.orderAvg * jitter);
                        if (paid > 0) {
                            c.paid = true;
                            liveShopState.popups.push({
                                x: c.x + 18,
                                y: c.y - 26,
                                text: `+${moneyLabel(paid)}`,
                                life: 95,
                                maxLife: 95
                            });
                            GameAudio?.playCoin?.();
                        }
                    }
                    const seat = cfg.open ? pickFreeSeat(hasSeating) : null;
                    if (seat) {
                        c.seatId = seat.id;
                        c.seatDir = seat.dir;
                        c.state = 'to_seat';
                        c.waypoints = [
                            { x: seat.aisleX, y: Math.max(350, Math.min(735, seat.y)) },
                            { x: seat.x, y: seat.y }
                        ];
                    } else {
                        c.state = 'leaving';
                        c.waypoints = [{ x: 668 + Math.round((Math.random() - 0.5) * 44), y: 856 }];
                    }
                }
            } else if (c.state === 'to_seat') {
                if (moveCustomerAlongWaypoints(c, step)) {
                    c.dir = c.seatDir;
                    c.state = 'seated';
                    c.timer = 320 + Math.random() * 340;
                }
            } else if (c.state === 'seated') {
                c.dir = c.seatDir;
                c.timer -= dt;
                if (c.timer <= 0 || !cfg.open) {
                    const seat = getPlayerShopSeats(hasSeating).find((s) => s.id === c.seatId);
                    c.seatId = null;
                    c.state = 'leaving';
                    c.waypoints = seat
                        ? [{ x: seat.aisleX, y: seat.y }, { x: 668, y: 856 }]
                        : [{ x: 668, y: 856 }];
                }
            } else if (c.state === 'leaving') {
                if (moveCustomerAlongWaypoints(c, step)) {
                    liveShopState.customers.splice(i, 1);
                }
            }
        }
    }

    GI.registerShop({
        id: 'PLAYER_RENTED_SHOP',
        match: (shop) => Boolean(shop && shop.rental),
        width: 1360,
        height: 900,
        spawn: { x: 662, y: 786, dir: 'up' },
        exitZone: { x: 604, y: 828, w: 152, h: 48 },
        guideCounter: { x: 680, y: 266 },
        bounds: { minX: 28, maxX: 1332, minY: 112, maxY: 878 },
        visitorSpots: [
            { x: 186, y: 420, dir: 'down', isSeated: true },
            { x: 1094, y: 420, dir: 'down', isSeated: true },
            { x: 186, y: 616, dir: 'down', isSeated: true }
        ],
        getShopkeepers(shop) {
            const biz = businesses[shop.rental.id];
            if (!biz?.hasStaff) return [];
            return [{
                id: 'staff_' + shop.rental.id,
                name: 'Nhân Viên 5AM',
                x: 662, y: 184, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#3b241c', 0, 'none', 'plain', '#b37c56', '#7c4d34'],
                shirt: '#b37c56', shadow: '#7c4d34', shorts: '#2e3438', accessory: 'cap', phase: 0.3, working: true
            }];
        },
        getColliders(shop) {
            const biz = businesses[shop.rental.id];
            const hasSeating = Boolean(biz?.upgrades?.seating);
            const cols = [
                { x: 432, y: 112, w: 496, h: 196 },
                { x: 136, y: 420, w: 126, h: 98 },
                { x: 1098, y: 420, w: 126, h: 98 }
            ];
            if (hasSeating) {
                cols.push(
                    { x: 136, y: 616, w: 126, h: 98 },
                    { x: 1098, y: 616, w: 126, h: 98 },
                    { x: 76, y: 124, w: 224, h: 74 },
                    { x: 1060, y: 124, w: 224, h: 74 }
                );
            }
            return cols;
        },
        onEnter(shop) {
            initLiveShopCustomers(shop);
            const biz = businesses[shop.rental.id];
            if (biz?.hasStaff) {
                GI.setShopBubble('Chào sếp ghé kiểm tra quán! Hôm nay khách vô đều tay lắm ạ!', 680, 180, 230);
            }
        },
        update(shop) {
            updateLiveShopCustomers(shop);
        },
        drawBase(c, shop) {
            const biz = businesses[shop.rental.id];
            const bType = biz?.type || businessTypes[0];
            const hasAwning = Boolean(biz?.upgrades?.awning);
            const hasSeating = Boolean(biz?.upgrades?.seating);
            const isCafe = !biz || bType.id === 'cafe';

            pRect(c, -8, -8, 1376, 916, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1360, 900, '#5c3828');
            pRect(c, 10, 8, 1340, 104, isCafe ? '#f2dfc2' : '#e8efe8');
            pRect(c, 10, 82, 1340, 26, isCafe ? '#7a4f38' : '#4f7556');
            if (hasAwning) {
                // Dây đèn trang trí ấm áp khi đã nâng cấp Mái Hiên / Biển Hiệu
                for (let x = 36; x < 1324; x += 56) {
                    pRect(c, x, 102, 8, 8, (x / 56) % 2 ? '#ffe082' : '#ffab40');
                }
            }
            D.drawIndoorWindow(c, 138, 18, 96, 56);
            D.drawIndoorWindow(c, 1126, 18, 96, 56);

            // Bảng hiệu quán của người chơi (phát sáng viền vàng khi đã nâng cấp awning!)
            pOutlinedRect(c, 444, 14, 472, 62, hasAwning ? '#f0b643' : '#3d251b');
            pOutlinedRect(c, 450, 20, 460, 50, biz?.rentOverdue ? '#922b21' : '#4e3121');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            const shopTitle = (biz?.customName && biz.customName.trim())
                ? `${biz.customName.trim().toUpperCase()} · ${bType.name}`
                : `${bType.name.toUpperCase()} · ${shop.name}`;
            c.fillText(shopTitle, 680, 42, 442);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = biz?.rentOverdue ? '#fadbd8' : '#e8d5b7';
            const liveCount = liveShopState.rentalId === shop.rental.id ? liveShopState.customers.length : 0;
            const liveEarned = (biz && biz.liveEarnedDay === playerStats.day) ? (biz.liveEarnedToday || 0) : 0;
            const liveSummary = biz?.rentOverdue
                ? '⚠️ ĐANG NỢ TIỀN THUÊ MẶT BẰNG — Nhấn [K] để thanh toán & mở lại!'
                : `👥 Khách: ${liveCount} · 💰 Thu tại quán: ${moneyLabel(liveEarned)} · Uy tín: ${customerReputation}/100 · [K] Quản lý`;
            c.fillText(liveSummary, 680, 61, 446);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1328, 772, '#cfa67b', '#c49b70', 'rgba(72,44,26,0.16)');
            if (hasSeating) {
                D.drawOrnateRug(c, 486, 444, 388, 256, '#7c442d', '#b86c48', '#f2d9a2');
            } else {
                D.drawOrnateRug(c, 540, 488, 280, 180, '#6d4c41', '#a67b5b', '#f2d9a2');
            }

            pOutlinedRect(c, 608, 828, 144, 42, '#6e432c');
            pRect(c, 616, 834, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 680, 854);
            c.restore();

            pRect(c, 8, 112, 14, 780, '#5c3828');
            pRect(c, 1338, 112, 14, 780, '#5c3828');
            pRect(c, 8, 884, 600, 14, '#5c3828');
            pRect(c, 752, 884, 600, 14, '#5c3828');
        },
        buildRenderables(shop) {
            const biz = businesses[shop.rental.id];
            const hasEspresso = Boolean(biz?.upgrades?.espresso);
            const hasSeating = Boolean(biz?.upgrades?.seating);
            const hasAwning = Boolean(biz?.upgrades?.awning);
            const isCafe = !biz || biz.type.id === 'cafe';

            const items = [];
            // Quầy pha chế 5AM của người chơi
            items.push({
                sortY: 308,
                draw: (c) => {
                    pRect(c, 436, 302, 492, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 432, 236, 496, 70, '#5c3828');
                    pRect(c, 438, 240, 484, 18, '#fff3e0');
                    pRect(c, 438, 260, 484, 40, '#7c4d34');
                    // Máy pha Espresso 2 vòi thép không gỉ (khi đã nâng cấp espresso!) hoặc Bộ phin nhôm truyền thống
                    if (hasEspresso) {
                        pOutlinedRect(c, 464, 212, 74, 40, '#37474f');
                        pRect(c, 470, 218, 62, 16, '#cfd8dc');
                        pRect(c, 476, 236, 12, 10, '#263238');
                        pRect(c, 510, 236, 12, 10, '#263238');
                        pRect(c, 520, 222, 6, 6, '#2ecc71'); // đèn nguồn xanh
                    } else {
                        for (const px of [474, 504]) {
                            pOutlinedRect(c, px, 226, 20, 22, '#cfd8dc');
                            pRect(c, px + 4, 236, 12, 8, '#5c3317');
                        }
                    }
                    // Máy tính tiền POS bên phải quầy
                    pOutlinedRect(c, 846, 224, 48, 28, '#263238');
                    pRect(c, 852, 229, 36, 16, '#80deea');

                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12.5px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe099';
                    c.fillText(isCafe ? '☕ Quầy Pha Chế & Bán Hàng 5AM [E]' : '📊 Quầy Quản Lý Kinh Doanh [E]', 680, 286);
                    c.restore();
                }
            });

            // 2 bàn cơ bản luôn có
            items.push({ sortY: 500, draw: (c) => drawPlayerCafeTable(c, 138, 438, hasSeating) });
            items.push({ sortY: 500, draw: (c) => drawPlayerCafeTable(c, 1100, 438, hasSeating) });

            // Góc Lò Rang Cà Phê Thủ Công bên phải quầy (chơi thi rang đối kháng)
            if (isCafe) {
                items.push({
                    sortY: 298,
                    draw: (c) => {
                        pOutlinedRect(c, 1002, 232, 96, 66, '#4a2c18');
                        pRect(c, 1008, 238, 84, 14, '#d9b98c');
                        // Trống rang đồng & phễu nạp hạt
                        pOutlinedRect(c, 1020, 210, 60, 32, '#8b3a2b');
                        pRect(c, 1026, 216, 48, 12, '#d4ac0d');
                        pOutlinedRect(c, 1040, 196, 20, 16, '#5d4037');
                        pRect(c, 1030, 260, 40, 16, '#e67e22'); // ánh lửa rang
                        pRect(c, 1036, 264, 28, 8, '#f9e79f');
                    }
                });
            }

            // Nâng cấp Bàn Ghế (seating) -> mở thêm 2 bàn sofa + 2 kệ sách/decor ấm cúng!
            if (hasSeating) {
                items.push({ sortY: 696, draw: (c) => drawPlayerCafeTable(c, 138, 634, true) });
                items.push({ sortY: 696, draw: (c) => drawPlayerCafeTable(c, 1100, 634, true) });
                items.push({ sortY: 198, draw: (c) => D.drawProduceCrateIsland(c, 76, 124, 224, 74, 'grocery') });
                items.push({ sortY: 198, draw: (c) => D.drawBanhMiGlassCase(c, 1094, 130) });
            }

            // Nâng cấp Mái hiên / Biển hiệu (awning) -> thêm cây xanh trang trí rợp 4 góc!
            items.push({ sortY: 830, draw: (c) => drawTerracottaPlant(c, 514, 812, hasAwning ? 1.45 : 1.2) });
            items.push({ sortY: 830, draw: (c) => drawTerracottaPlant(c, 846, 812, hasAwning ? 1.45 : 1.2) });
            if (hasAwning) {
                items.push({ sortY: 228, draw: (c) => drawTerracottaPlant(c, 370, 210, 1.35) });
                items.push({ sortY: 228, draw: (c) => drawTerracottaPlant(c, 990, 210, 1.35) });
            }

            // Vẽ khách ra vào thực tế trong quán (Y-sorted cùng bàn ghế và người chơi)
            if (liveShopState.rentalId === shop.rental.id) {
                liveShopState.customers.forEach((cust) => {
                    const isMoving = cust.state === 'entering' || cust.state === 'to_seat' || cust.state === 'leaving';
                    const isSeated = cust.state === 'seated';
                    items.push({
                        sortY: cust.y + 38,
                        draw: (c) => {
                            const p = cust.profile;
                            drawBitmapCharacter(cust.x, cust.y, {
                                genderIndex: p.genderIndex,
                                look: p.look,
                                outfitIndex: 0,
                                outfits: [{ color: p.shirt, shadow: p.shadow, shorts: p.shorts }],
                                accessoryIndex: 0,
                                accessories: [{ type: p.accessory || 'none' }]
                            }, cust.dir, cust.animFrame, isMoving, 1.42, isSeated);

                            // Bong bóng gọi món khi đứng quầy hoặc biểu cảm khi ngồi thưởng thức
                            if (cust.state === 'ordering') {
                                const bob = Math.sin(tickCount * 0.14 + cust.id) * 2;
                                pOutlinedRect(c, Math.round(cust.x + 2), Math.round(cust.y - 30 + bob), 30, 22, '#fff6e5');
                                c.save();
                                c.textAlign = 'center';
                                c.font = "bold 13px 'Chakra Petch', sans-serif";
                                c.fillStyle = PAL.OUTLINE;
                                c.fillText(cust.icon, Math.round(cust.x + 17), Math.round(cust.y - 14 + bob));
                                c.restore();
                            } else if (cust.state === 'seated' && Math.sin(tickCount * 0.04 + cust.id * 2.1) > 0.35) {
                                c.save();
                                c.textAlign = 'center';
                                c.font = "13px 'Chakra Petch', sans-serif";
                                c.fillText(cust.emote, Math.round(cust.x + 18), Math.round(cust.y - 12));
                                c.restore();
                            }
                        }
                    });
                });
            }
            return items;
        },
        drawLighting(c, shop) {
            D.drawWindowSunShaft(c, 138, 18, 96, 165);
            D.drawWindowSunShaft(c, 1126, 18, 96, 165);
            D.drawWarmLampPool(c, 680, 260, 215, 105);
            D.drawWarmLampPool(c, 680, 560, 220, 135);
            if (businesses[shop.rental.id]?.upgrades?.seating) {
                D.drawWarmLampPool(c, 200, 540, 145, 130);
                D.drawWarmLampPool(c, 1160, 540, 145, 130);
            }
            // Hiệu ứng số tiền doanh thu bay lên khi khách thanh toán tại quầy
            if (liveShopState.rentalId === shop.rental.id && liveShopState.popups.length) {
                c.save();
                c.textAlign = 'center';
                c.font = "bold 14px 'Chakra Petch', sans-serif";
                liveShopState.popups.forEach((p) => {
                    c.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.35)));
                    c.fillStyle = '#1b3d1e';
                    c.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
                    c.fillStyle = '#5ef27c';
                    c.fillText(p.text, Math.round(p.x), Math.round(p.y));
                });
                c.restore();
            }
        },
        getInteractables(shop) {
            const biz = businesses[shop.rental.id];
            const isCafe = !biz || biz.type.id === 'cafe';
            const list = [
                {
                    id: 'rental_counter', type: 'SHOP_COUNTER', x: 680, y: 316, radius: 135,
                    clickRect: { x: 432, y: 170, w: 496, h: 145 },
                    hintX: 680, hintY: 152, hint: isCafe ? '☕ Pha chế [E]' : '📊 Quản lý [E]',
                    label: isCafe
                        ? '☕ Quầy Quán Của Bạn · Nhấn [E] mở bảng Pha Chế | Nhấn [K] Quản lý & Nâng cấp quán'
                        : '📊 Quầy Cửa Hàng · Nhấn [E] hoặc [K] mở bảng Quản Lý & Nâng Cấp',
                    action: () => useShopCounter()
                }
            ];
            if (isCafe) {
                list.push({
                    id: 'rental_roaster', type: 'SHOP_PROP', x: 1050, y: 306, radius: 112,
                    clickRect: { x: 988, y: 204, w: 124, h: 108 },
                    hintX: 1050, hintY: 188, hint: '🔥 Rang hạt [E]',
                    label: '🔥 Lò Rang Cà Phê Thủ Công (Thi Rang Đối Kháng vs Nghệ Nhân AI · Nhận Hạt & Tiền) · Nhấn [E]!',
                    action: () => window.GameMinigames?.startRoastGame?.()
                });
            }
            return list;
        }
    });
})();
