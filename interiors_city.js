// interiors_city.js - Nội Thất Chi Tiết Đợt 3 (Đại Lộ Trung Tâm) & Đợt 4 (Phố Thịnh Vượng + Phố Cổ)
// Đăng ký trực tiếp qua window.GameInteriors.registerShop(...)

(function () {
    'use strict';
    if (!window.GameInteriors) return;
    const GI = window.GameInteriors;
    const D = GI.draw;

    // =========================================================================
    // ĐỢT 3 — CỤM ĐẠI LỘ TRUNG TÂM (DOWNTOWN)
    // =========================================================================

    // --- 1. SAIGON CHIC BOUTIQUE (1360 x 900) ---
    function drawChicMannequin(c, x, y, dressCol, trimCol, label) {
        pRect(c, x + 4, y + 66, 62, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y + 52, 68, 20, '#d8c5a8', '#5c424f');
        pRect(c, x + 5, y + 55, 58, 10, '#f3e7d3');
        pRect(c, x + 32, y + 36, 4, 22, '#6b4f62');
        pOutlinedRect(c, x + 28, y + 2, 12, 10, '#e5cba8');
        pOutlinedRect(c, x + 14, y + 15, 40, 28, dressCol);
        pRect(c, x + 20, y + 20, 28, 6, trimCol);
        pOutlinedRect(c, x + 18, y + 40, 32, 12, trimCol);
        if (label) {
            c.save();
            c.font = "bold 10px 'Chakra Petch', sans-serif";
            const tw = Math.max(76, c.measureText(label).width + 12);
            pOutlinedRect(c, Math.round(x + 34 - tw / 2), y + 73, Math.round(tw), 18, '#fceef5', '#6a3d66');
            c.textAlign = 'center';
            c.fillStyle = '#4a2346';
            c.fillText(label, x + 34, y + 86);
            c.restore();
        }
    }

    GI.registerShop({
        id: 'SAIGON_CHIC',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('SAIGON CHIC')),
        width: 1360,
        height: 900,
        spawn: { x: 662, y: 786, dir: 'up' },
        exitZone: { x: 604, y: 828, w: 152, h: 48 },
        guideCounter: { x: 680, y: 260 },
        bounds: { minX: 28, maxX: 1332, minY: 112, maxY: 878 },
        visitorSpots: [
            { x: 424, y: 540, dir: 'right', isSeated: false },
            { x: 924, y: 540, dir: 'left', isSeated: false },
            { x: 1094, y: 636, dir: 'down', isSeated: true }
        ],
        shopkeepers: [
            {
                id: 'chi_quynh_chic',
                name: 'Chị Quỳnh (Stylist)',
                x: 662, y: 184, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#2c1e26', 0, 'none', 'plain', '#7d4878', '#522c4f'],
                shirt: '#7d4878', shadow: '#522c4f', shorts: '#211c26', accessory: 'none', phase: 0.2
            }
        ],
        colliders: [
            { x: 486, y: 112, w: 388, h: 192 },
            // 2 dãy sào treo đồ cao cấp bên trái
            { x: 76, y: 146, w: 148, h: 44 },
            { x: 254, y: 146, w: 148, h: 44 },
            { x: 96, y: 376, w: 148, h: 44 },
            { x: 96, y: 586, w: 148, h: 44 },
            // 4 bục ma-nơ-canh dọc sàn catwalk giữa
            { x: 492, y: 458, w: 68, h: 52 },
            { x: 800, y: 458, w: 68, h: 52 },
            { x: 492, y: 636, w: 68, h: 52 },
            { x: 800, y: 636, w: 68, h: 52 },
            // Phòng thử đồ VIP & gương bên phải
            { x: 990, y: 126, w: 120, h: 110 },
            { x: 1152, y: 126, w: 120, h: 110 },
            { x: 1218, y: 318, w: 78, h: 100 },
            // Sofa VIP chờ bên Đông-Nam
            { x: 1014, y: 610, w: 204, h: 58 },
            { x: 1062, y: 716, w: 116, h: 44 }
        ],
        onEnter() {
            GI.setShopBubble('Chào mừng đến Saigon Chic! Bộ sưu tập Đêm Sài Gòn vừa lên kệ đó!', 680, 180, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1376, 916, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1360, 900, '#3e293d');
            pRect(c, 10, 8, 1340, 104, '#f8edf4');
            pRect(c, 10, 82, 1340, 26, '#6a3d66');
            pRect(c, 10, 80, 1340, 4, '#d4af37');
            D.drawIndoorWindow(c, 146, 18, 96, 56, '#5c3458');
            D.drawIndoorWindow(c, 1068, 18, 96, 56, '#5c3458');

            pOutlinedRect(c, 492, 16, 376, 60, '#2a1829');
            pOutlinedRect(c, 498, 22, 364, 48, '#4a2346');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f5d782';
            c.fillText('👗 SAIGON CHIC BOUTIQUE', 680, 44);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f0dce9';
            c.fillText(`Thời trang thiết kế cao cấp · Mở ${shopHoursLabel(shop)}`, 680, 62);
            c.restore();

            // Sàn đá hoa cương kem sáng + thảm catwalk nhung tím giữa sảnh
            D.drawCheckerTileFloor(c, 16, 112, 1328, 772, '#f0e7e4', '#e5d9d5');
            D.drawOrnateRug(c, 602, 336, 156, 468, '#5c2d57', '#8a4c83', '#f2d38a');
            D.drawOrnateRug(c, 984, 594, 260, 188, '#6a3d66', '#9d6b98', '#f5e2c8');

            pOutlinedRect(c, 608, 828, 144, 42, '#5c2d57');
            pRect(c, 616, 834, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA ĐẠI LỘ [Q / E]', 680, 854);
            c.restore();

            pRect(c, 8, 112, 14, 780, '#3e293d');
            pRect(c, 1338, 112, 14, 780, '#3e293d');
            pRect(c, 8, 884, 600, 14, '#3e293d');
            pRect(c, 752, 884, 600, 14, '#3e293d');
        },
        buildRenderables() {
            const items = [];
            // Quầy đá cẩm thạch vàng đồng
            items.push({
                sortY: 304,
                draw: (c) => {
                    pRect(c, 490, 298, 384, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 486, 236, 388, 68, '#4a2346');
                    pRect(c, 492, 240, 376, 18, '#fff7fb');
                    pRect(c, 492, 260, 376, 38, '#6a3d66');
                    pRect(c, 492, 258, 376, 4, '#d4af37');
                    pOutlinedRect(c, 520, 234, 34, 22, '#263238');
                    pRect(c, 524, 238, 26, 12, '#f8bbd0');
                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe099';
                    c.fillText('👗 Quầy Thời Trang Saigon Chic [E]', 680, 284);
                    c.restore();
                }
            });
            items.push({ sortY: 192, draw: (c) => D.drawGarmentRack(c, 76, 146, 148) });
            items.push({ sortY: 192, draw: (c) => D.drawGarmentRack(c, 254, 146, 148) });
            items.push({ sortY: 422, draw: (c) => D.drawGarmentRack(c, 96, 376, 148) });
            items.push({ sortY: 632, draw: (c) => D.drawGarmentRack(c, 96, 586, 148) });

            items.push({ sortY: 510, draw: (c) => drawChicMannequin(c, 492, 444, '#6b4f8c', '#d4af37', 'Đêm Sài Gòn') });
            items.push({ sortY: 510, draw: (c) => drawChicMannequin(c, 800, 444, '#f3d6a3', '#536b63', 'Sơ Mi Hoa Sứ') });
            items.push({ sortY: 688, draw: (c) => drawChicMannequin(c, 492, 622, '#b83b5e', '#f5d782', 'Dạ Hội Đỏ') });
            items.push({ sortY: 688, draw: (c) => drawChicMannequin(c, 800, 622, '#2d4059', '#e5e5e5', 'Blazer Phố') });

            items.push({ sortY: 238, draw: (c) => D.drawFittingBooth(c, 990, 126, '#7b2c68', '#4f1a42') });
            items.push({ sortY: 238, draw: (c) => D.drawFittingBooth(c, 1152, 126, '#7b2c68', '#4f1a42') });
            items.push({ sortY: 422, draw: (c) => D.drawFullLengthMirror(c, 1218, 314, player.x, player.y) });
            items.push({ sortY: 668, draw: (c) => D.drawWaitingSofaAndTable(c, 1016, 610) });
            items.push({
                sortY: 760,
                draw: (c) => {
                    pOutlinedRect(c, 1062, 716, 116, 44, '#6a3d66');
                    pRect(c, 1068, 722, 104, 32, '#fff5fa');
                    pOutlinedRect(c, 1108, 728, 22, 18, '#f0b643');
                }
            });
            items.push({ sortY: 830, draw: (c) => drawTerracottaPlant(c, 514, 812, 1.35) });
            items.push({ sortY: 830, draw: (c) => drawTerracottaPlant(c, 846, 812, 1.35) });
            return items;
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 146, 18, 96, 165);
            D.drawWindowSunShaft(c, 1068, 18, 96, 165);
            D.drawWarmLampPool(c, 680, 480, 175, 220);
            D.drawWarmLampPool(c, 680, 260, 170, 90);
        },
        getInteractables(shop) {
            const menu = shop.menu || [];
            const list = [
                {
                    id: 'chic_counter', type: 'SHOP_COUNTER', x: 680, y: 312, radius: 115,
                    clickRect: { x: 486, y: 170, w: 388, h: 140 },
                    hintX: 680, hintY: 158, hint: '👗 Mua đồ [E]',
                    label: '👗 Quầy Saigon Chic · Nhấn [E] mua trang phục thiết kế cao cấp',
                    action: () => useShopCounter()
                },
                {
                    id: 'chic_mirror', type: 'TAILOR_MIRROR', x: 1202, y: 382, radius: 95,
                    clickRect: { x: 1216, y: 310, w: 84, h: 116 },
                    hintX: 1256, hintY: 288, hint: '🪞 Soi gương [E]',
                    label: '🪞 Gương VIP Saigon Chic · Nhấn [E] xoay ngắm trang phục 4 hướng',
                    action: () => GI.openWardrobe('home')
                }
            ];
            if (menu[0]) {
                list.push({
                    id: 'chic_m0', type: 'SHOP_PROP', x: 526, y: 506, radius: 78,
                    clickRect: { x: 492, y: 444, w: 68, h: 80 },
                    hintX: 526, hintY: 422, hint: '✨ Thử mẫu [E]',
                    label: `✨ Thử "${menu[0][0]}" (${menu[0][1].toLocaleString('vi-VN')}đ) · Nhấn [E]`,
                    action: () => { outfitPreview = menu[0]; showShopMenu = true; GameAudio?.playModalOpen(); }
                });
            }
            if (menu[1]) {
                list.push({
                    id: 'chic_m1', type: 'SHOP_PROP', x: 834, y: 506, radius: 78,
                    clickRect: { x: 800, y: 444, w: 68, h: 80 },
                    hintX: 834, hintY: 422, hint: '✨ Thử mẫu [E]',
                    label: `✨ Thử "${menu[1][0]}" (${menu[1][1].toLocaleString('vi-VN')}đ) · Nhấn [E]`,
                    action: () => { outfitPreview = menu[1]; showShopMenu = true; GameAudio?.playModalOpen(); }
                });
            }
            return list;
        }
    });

    // --- 2. SHOWROOM SIÊU XE SÀI GÒN (1440 x 940) ---
    function drawShowroomVehiclePedestal(c, x, y, type, col, name, priceLabel, owned) {
        // Bệ xoay sáng bóng
        pRect(c, x + 6, y + 98, 224, 14, 'rgba(0,0,0,0.32)');
        pOutlinedRect(c, x, y + 54, 232, 50, '#37474f', '#90a4ae');
        pRect(c, x + 8, y + 60, 216, 36, '#546e7a');
        pRect(c, x + 16, y + 64, 200, 6, 'rgba(255,255,255,0.28)');

        // Vẽ từng loại xe Pixel Art thật
        if (type === 'bike') {
            pOutlinedRect(c, x + 58, y + 40, 26, 26, '#212529');
            pOutlinedRect(c, x + 148, y + 40, 26, 26, '#212529');
            pRect(c, x + 72, y + 36, 86, 6, col);
            pRect(c, x + 98, y + 22, 6, 22, col);
            pRect(c, x + 146, y + 18, 6, 32, '#cfd8dc');
            pOutlinedRect(c, x + 88, y + 18, 24, 7, '#263238');
        } else if (type === 'scooter') {
            pOutlinedRect(c, x + 52, y + 42, 26, 26, '#1f2326');
            pOutlinedRect(c, x + 150, y + 42, 26, 26, '#1f2326');
            pOutlinedRect(c, x + 62, y + 22, 98, 32, col);
            pOutlinedRect(c, x + 76, y + 14, 44, 14, '#2b2625');
            pOutlinedRect(c, x + 144, y + 6, 18, 24, '#eceff1');
            pRect(c, x + 158, y + 12, 6, 10, '#ffe082');
        } else if (type === 'moto') {
            pOutlinedRect(c, x + 46, y + 40, 30, 30, '#181a1d');
            pOutlinedRect(c, x + 152, y + 40, 30, 30, '#181a1d');
            pOutlinedRect(c, x + 64, y + 18, 102, 34, col);
            pRect(c, x + 78, y + 26, 54, 10, '#263238');
            pOutlinedRect(c, x + 142, y + 8, 26, 20, '#cfd8dc');
            pRect(c, x + 162, y + 12, 8, 8, '#00e5ff');
        } else {
            // Siêu xe thể thao mui bóng
            pOutlinedRect(c, x + 28, y + 26, 176, 40, col);
            pOutlinedRect(c, x + 66, y + 8, 92, 24, '#263238');
            pRect(c, x + 74, y + 12, 34, 16, '#80deea');
            pRect(c, x + 114, y + 12, 36, 16, '#80deea');
            pRect(c, x + 190, y + 36, 12, 10, '#ffe082'); // đèn pha
            pRect(c, x + 30, y + 36, 10, 10, '#ff5252'); // đèn hậu
            pOutlinedRect(c, x + 52, y + 54, 28, 18, '#181a1d');
            pOutlinedRect(c, x + 152, y + 54, 28, 18, '#181a1d');
        }

        c.save();
        c.textAlign = 'center';
        c.font = "bold 11.5px 'Chakra Petch', sans-serif";
        pOutlinedRect(c, x + 18, y + 92, 196, 22, owned ? '#b6e2a1' : '#1b2631', '#d4af37');
        c.fillStyle = owned ? '#1e6b3a' : '#ffe082';
        c.fillText(owned ? `✓ ${name} (Đã sở hữu)` : `${name} · ${priceLabel}`, x + 116, y + 107, 188);
        c.restore();
    }

    GI.registerShop({
        id: 'SHOWROOM_XE',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('SHOWROOM')),
        width: 1440,
        height: 940,
        spawn: { x: 702, y: 824, dir: 'up' },
        exitZone: { x: 644, y: 866, w: 152, h: 48 },
        guideCounter: { x: 720, y: 260 },
        bounds: { minX: 28, maxX: 1412, minY: 112, maxY: 918 },
        visitorSpots: [
            { x: 410, y: 540, dir: 'left', isSeated: false },
            { x: 1006, y: 540, dir: 'right', isSeated: false },
            { x: 702, y: 520, dir: 'up', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'anh_tuan_showroom',
                name: 'Anh Tuấn (Tư Vấn Xe)',
                x: 702, y: 182, defaultDir: 'down', genderIndex: 0,
                look: [1.02, 1.02, 'crop', '#1f1c1a', 0, 'none', 'plain', '#1f2b38', '#121a22'],
                shirt: '#1f2b38', shadow: '#121a22', shorts: '#181c20', accessory: 'none', phase: 0.7
            }
        ],
        colliders: [
            { x: 520, y: 112, w: 400, h: 192 },
            // 4 bệ xe 4 góc sảnh cực rộng rãi
            { x: 116, y: 318, w: 232, h: 98 },
            { x: 1092, y: 318, w: 232, h: 98 },
            { x: 116, y: 586, w: 232, h: 98 },
            { x: 1092, y: 586, w: 232, h: 98 },
            // Ghế chờ VIP 2 góc trên
            { x: 120, y: 146, w: 200, h: 58 },
            { x: 1120, y: 146, w: 200, h: 58 }
        ],
        onEnter() {
            GI.setShopBubble('Chào anh/chị! Mua xe xong ra phố bấm [V] chạy vi vu và mở Ship hàng [F]!', 720, 178, 240);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1456, 956, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1440, 940, '#1c242d');
            pRect(c, 10, 8, 1420, 104, '#242f3b');
            pRect(c, 10, 82, 1420, 26, '#96281b');
            pRect(c, 10, 80, 1420, 4, '#f1c40f');
            D.drawIndoorWindow(c, 148, 18, 112, 56, '#141a21');
            D.drawIndoorWindow(c, 1180, 18, 112, 56, '#141a21');

            pOutlinedRect(c, 504, 14, 432, 62, '#14191f');
            pOutlinedRect(c, 510, 20, 420, 50, '#7d1e15');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f1c40f';
            c.fillText('🏎️ SHOWROOM SIÊU XE SÀI GÒN', 720, 43);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#eef2f5';
            c.fillText(`Xe Đạp · Tay Ga · Mô Tô · Siêu Xe · Mở ${shopHoursLabel(shop)}`, 720, 62);
            c.restore();

            // Sàn đá showroom hiện đại phản quang
            D.drawCheckerTileFloor(c, 16, 112, 1408, 812, '#cfd8e0', '#c2cdd6');
            pOutlinedRect(c, 420, 326, 600, 456, 'rgba(255,255,255,0.18)', '#78909c');

            pOutlinedRect(c, 648, 866, 144, 42, '#96281b');
            pRect(c, 656, 872, 128, 30, '#f1c40f');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA ĐẠI LỘ [Q / E]', 720, 892);
            c.restore();

            pRect(c, 8, 112, 14, 820, '#1c242d');
            pRect(c, 1418, 112, 14, 820, '#1c242d');
            pRect(c, 8, 924, 640, 14, '#1c242d');
            pRect(c, 792, 924, 640, 14, '#1c242d');
        },
        buildRenderables() {
            const items = [];
            items.push({
                sortY: 304,
                draw: (c) => {
                    pRect(c, 524, 298, 396, 14, 'rgba(0,0,0,0.24)');
                    pOutlinedRect(c, 520, 236, 400, 68, '#1c242d');
                    pRect(c, 526, 240, 388, 18, '#eceff1');
                    pRect(c, 526, 260, 388, 38, '#96281b');
                    pRect(c, 526, 258, 388, 4, '#f1c40f');
                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12.5px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe082';
                    c.fillText('🔑 Quầy Mua Xe & Ký Hợp Đồng [E]', 720, 284);
                    c.restore();
                }
            });
            items.push({ sortY: 204, draw: (c) => D.drawWaitingSofaAndTable(c, 120, 146) });
            items.push({ sortY: 204, draw: (c) => D.drawWaitingSofaAndTable(c, 1120, 146) });

            const vDefs = [
                { x: 116, y: 318, type: 'bike', col: '#2e86ab', idx: 0 },
                { x: 1092, y: 318, type: 'scooter', col: '#d4a24c', idx: 1 },
                { x: 116, y: 586, type: 'moto', col: '#3a506b', idx: 2 },
                { x: 1092, y: 586, type: 'car', col: '#b71c1c', idx: 3 }
            ];
            vDefs.forEach((vd) => {
                const v = showroomVehicles[vd.idx];
                if (!v) return;
                items.push({
                    sortY: vd.y + 102,
                    draw: (c) => drawShowroomVehiclePedestal(c, vd.x, vd.y, vd.type, vd.col, v.name, moneyLabel(v.price), ownedVehicles.has(v.id))
                });
            });
            return items;
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 232, 360, 145, 90);
            D.drawWarmLampPool(c, 1208, 360, 145, 90);
            D.drawWarmLampPool(c, 232, 628, 145, 90);
            D.drawWarmLampPool(c, 1208, 628, 145, 90);
            D.drawWarmLampPool(c, 720, 260, 185, 95);
        },
        getInteractables() {
            const list = [
                {
                    id: 'showroom_counter', type: 'SHOP_COUNTER', x: 720, y: 312, radius: 120,
                    clickRect: { x: 520, y: 170, w: 400, h: 142 },
                    hintX: 720, hintY: 156, hint: '🔑 Mua xe [E]',
                    label: '🏎️ Quầy Showroom Siêu Xe · Nhấn [E] xem bảng giá & mua phương tiện',
                    action: () => useShopCounter()
                }
            ];
            const spots = [
                { x: 232, y: 422, rx: 116, ry: 318, idx: 0 },
                { x: 1208, y: 422, rx: 1092, ry: 318, idx: 1 },
                { x: 232, y: 690, rx: 116, ry: 586, idx: 2 },
                { x: 1208, y: 690, rx: 1092, ry: 586, idx: 3 }
            ];
            spots.forEach((s) => {
                const v = showroomVehicles[s.idx];
                if (!v) return;
                list.push({
                    id: `veh_${s.idx}`, type: 'SHOP_COUNTER', x: s.x, y: s.y, radius: 112,
                    clickRect: { x: s.rx, y: s.ry, w: 232, h: 104 },
                    hintX: s.x, hintY: s.ry - 16, hint: '🏎️ Xem xe [E]',
                    label: `🏎️ ${v.name} (${moneyLabel(v.price)} · Tốc độ x${v.speed}) · Nhấn [E] mở bảng mua`,
                    action: () => useShopCounter()
                });
            });
            return list;
        }
    });

    // --- 3. TIỆM GIÀY (1220 x 840) ---
    function drawShoeDisplayTable(c, x, y, w, h, colors) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x, y, w, h, '#6d4c41');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#f3ebe3');
        let sx = x + 14;
        let i = 0;
        while (sx + 28 < x + w - 8) {
            const col = colors[i % colors.length];
            pOutlinedRect(c, sx, y + 14, 24, 12, col);
            pRect(c, sx, y + 24, 26, 4, '#ffffff');
            pOutlinedRect(c, sx, y + 36, 24, 12, colors[(i + 2) % colors.length]);
            pRect(c, sx, y + 46, 26, 4, '#ffffff');
            sx += 36;
            i++;
        }
    }

    GI.registerShop({
        id: 'TIEM_GIAY',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('TIỆM GIÀY')),
        width: 1220,
        height: 840,
        spawn: { x: 592, y: 726, dir: 'up' },
        exitZone: { x: 534, y: 768, w: 152, h: 48 },
        guideCounter: { x: 610, y: 256 },
        bounds: { minX: 28, maxX: 1192, minY: 112, maxY: 818 },
        visitorSpots: [
            { x: 520, y: 554, dir: 'down', isSeated: true },
            { x: 356, y: 396, dir: 'left', isSeated: false },
            { x: 824, y: 396, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chi_trinh_giay',
                name: 'Chị Trinh (Tiệm Giày)',
                x: 592, y: 178, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'crop', '#3b241d', 0, 'none', 'plain', '#c77d52', '#945735'],
                shirt: '#c77d52', shadow: '#945735', shorts: '#2e3842', accessory: 'none', phase: 1.5
            }
        ],
        colliders: [
            { x: 422, y: 112, w: 376, h: 186 },
            { x: 86, y: 332, w: 236, h: 66 },
            { x: 86, y: 536, w: 236, h: 66 },
            { x: 898, y: 332, w: 236, h: 66 },
            { x: 898, y: 536, w: 236, h: 66 },
            // Ghế băng thử giày giữa sảnh
            { x: 506, y: 544, w: 208, h: 42 }
        ],
        onEnter() {
            GI.setShopBubble('Chào bạn ghé Tiệm Giày Đại Lộ! Có nhiều mẫu sneaker & giày tây mới lắm!', 610, 174, 210);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1236, 856, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1220, 840, '#5a3d31');
            pRect(c, 10, 8, 1200, 104, '#f3ece2');
            pRect(c, 10, 82, 1200, 26, '#8c5a3c');
            D.drawIndoorWindow(c, 126, 18, 92, 54);
            D.drawIndoorWindow(c, 1002, 18, 92, 54);

            pOutlinedRect(c, 426, 14, 368, 60, '#3e2723');
            pOutlinedRect(c, 432, 20, 356, 48, '#6d4c41');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText('👟 TIỆM GIÀY ĐẠI LỘ SÀI GÒN', 610, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#efe5da';
            c.fillText(`Sneaker · Giày Tây · Giày Da · Mở ${shopHoursLabel(shop)}`, 610, 61);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1188, 712, '#d8bc98', '#cfb18c', 'rgba(78,52,32,0.14)');
            D.drawOrnateRug(c, 460, 496, 300, 140, '#6d4c41', '#b58d6b', '#f5e7d0');

            pOutlinedRect(c, 538, 768, 144, 42, '#6d4c41');
            pRect(c, 546, 774, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA ĐẠI LỘ [Q / E]', 610, 794);
            c.restore();

            pRect(c, 8, 112, 14, 720, '#5a3d31');
            pRect(c, 1198, 112, 14, 720, '#5a3d31');
            pRect(c, 8, 824, 530, 14, '#5a3d31');
            pRect(c, 682, 824, 530, 14, '#5a3d31');
        },
        buildRenderables() {
            const cols1 = ['#c84b31', '#3b78b8', '#263238', '#e5a93c', '#ffffff'];
            const cols2 = ['#6d4c41', '#8c3f4a', '#4f8a46', '#1e272e', '#d9a441'];
            return [
                {
                    sortY: 298,
                    draw: (c) => {
                        pOutlinedRect(c, 422, 232, 376, 66, '#5d4037');
                        pRect(c, 428, 236, 364, 16, '#fff3e0');
                        pRect(c, 428, 254, 364, 38, '#7c4d34');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe099';
                        c.fillText('👟 Quầy Tư Vấn & Thử Giày [E]', 610, 278);
                        c.restore();
                    }
                },
                { sortY: 398, draw: (c) => drawShoeDisplayTable(c, 86, 332, 236, 66, cols1) },
                { sortY: 602, draw: (c) => drawShoeDisplayTable(c, 86, 536, 236, 66, cols2) },
                { sortY: 398, draw: (c) => drawShoeDisplayTable(c, 898, 332, 236, 66, cols2) },
                { sortY: 602, draw: (c) => drawShoeDisplayTable(c, 898, 536, 236, 66, cols1) },
                {
                    sortY: 586,
                    draw: (c) => {
                        pOutlinedRect(c, 506, 544, 208, 42, '#5d4037');
                        pRect(c, 514, 550, 192, 28, '#c88b5a');
                    }
                }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 126, 18, 92, 160);
            D.drawWindowSunShaft(c, 1002, 18, 92, 160);
            D.drawWarmLampPool(c, 610, 260, 175, 95);
            D.drawWarmLampPool(c, 610, 560, 180, 110);
        },
        getInteractables() {
            return [
                {
                    id: 'shoe_counter', type: 'SHOP_COUNTER', x: 610, y: 306, radius: 112,
                    clickRect: { x: 422, y: 170, w: 376, h: 136 },
                    hintX: 610, hintY: 152, hint: '👟 Hỏi mẫu [E]',
                    label: '👟 Quầy Tiệm Giày · Nhấn [E] hỏi thăm mẫu giày mới',
                    action: () => useShopCounter()
                },
                {
                    id: 'shoe_rack', type: 'SHOP_PROP', x: 204, y: 408, radius: 95,
                    clickRect: { x: 86, y: 332, w: 236, h: 70 },
                    hintX: 204, hintY: 312, hint: '👟 Xem giày [E]',
                    label: '👟 Kệ Sneaker & Giày Da · Nhấn [E] ngắm giày',
                    action: () => { GameAudio?.playClick(); showToast('👟 Đế giày êm ru, đi đẩy xe cà phê cả ngày không đau chân!', 210); }
                }
            ];
        }
    });

    // --- 4. TIỆM TRANG SỨC (1240 x 860) ---
    function drawJewelryCase(c, x, y, w, h, gemCol) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.24)');
        pOutlinedRect(c, x, y, w, h, '#b88a35');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#1e423d'); // nền nhung xanh ngọc lục bảo
        pRect(c, x + 6, y + 6, w - 12, 10, 'rgba(255,255,255,0.22)'); // mặt kính sáng
        const sparkle = (Math.floor(tickCount / 14) % 2) === 0;
        for (let gx = x + 22; gx < x + w - 22; gx += 46) {
            pOutlinedRect(c, gx, y + 20, 22, 22, '#2d5c55', '#d4af37');
            pRect(c, gx + 6, y + 26, 10, 10, gemCol);
            if (sparkle) pRect(c, gx + 8, y + 24, 4, 4, '#ffffff');
        }
    }

    GI.registerShop({
        id: 'TIEM_TRANG_SUC',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('TRANG SỨC')),
        width: 1240,
        height: 860,
        spawn: { x: 602, y: 746, dir: 'up' },
        exitZone: { x: 544, y: 788, w: 152, h: 48 },
        guideCounter: { x: 620, y: 260 },
        bounds: { minX: 28, maxX: 1212, minY: 112, maxY: 838 },
        visitorSpots: [
            { x: 400, y: 458, dir: 'left', isSeated: false },
            { x: 816, y: 458, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'co_hanh_kim_hoan',
                name: 'Cô Hạnh (Kim Hoàn)',
                x: 602, y: 180, defaultDir: 'down', genderIndex: 1,
                look: [0.98, 1.0, 'bun', '#2a1d1f', 0, 'none', 'plain', '#1d4d44', '#12332d'],
                shirt: '#1d4d44', shadow: '#12332d', shorts: '#1c1f24', accessory: 'none', phase: 0.9
            }
        ],
        colliders: [
            { x: 422, y: 112, w: 396, h: 192 },
            { x: 96, y: 344, w: 230, h: 66 },
            { x: 96, y: 542, w: 230, h: 66 },
            { x: 914, y: 344, w: 230, h: 66 },
            { x: 914, y: 542, w: 230, h: 66 },
            // Bệ trưng bày Nhẫn Cầu Hôn Kim Cương giữa sảnh
            { x: 546, y: 468, w: 148, h: 80 }
        ],
        onEnter() {
            GI.setShopBubble(
                hasEngagementRing ? 'Chúc bạn sớm cầu hôn thành công nha!' : 'Nhẫn Cầu Hôn Kim Cương giá 3.5Triệu luôn sẵn sàng tại quầy!',
                620, 176, 230
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1256, 876, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1240, 860, '#183631');
            pRect(c, 10, 8, 1220, 104, '#1e453e');
            pRect(c, 10, 82, 1220, 26, '#14302b');
            pRect(c, 10, 80, 1220, 4, '#d4af37');
            D.drawIndoorWindow(c, 134, 18, 92, 54, '#b88a35');
            D.drawIndoorWindow(c, 1014, 18, 92, 54, '#b88a35');

            pOutlinedRect(c, 424, 14, 392, 60, '#b88a35');
            pOutlinedRect(c, 430, 20, 380, 48, '#163832');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f5d782';
            c.fillText('💎 TIỆM KIM HOÀN & TRANG SỨC SÀI GÒN', 620, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#d4efdf';
            c.fillText(`Nhẫn Cầu Hôn 3.5Tr · Vàng Bạc Đá Quý · Mở ${shopHoursLabel(shop)}`, 620, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1208, 732, '#ebe4d8', '#e0d6c7');
            D.drawOrnateRug(c, 486, 412, 268, 192, '#183d36', '#2a6358', '#f2d38a');

            pOutlinedRect(c, 548, 788, 144, 42, '#183d36');
            pRect(c, 556, 794, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA ĐẠI LỘ [Q / E]', 620, 814);
            c.restore();

            pRect(c, 8, 112, 14, 740, '#183631');
            pRect(c, 1218, 112, 14, 740, '#183631');
            pRect(c, 8, 844, 540, 14, '#183631');
            pRect(c, 692, 844, 540, 14, '#183631');
        },
        buildRenderables() {
            return [
                {
                    sortY: 304,
                    draw: (c) => {
                        pOutlinedRect(c, 422, 236, 396, 68, '#b88a35');
                        pRect(c, 428, 240, 384, 18, '#e8f5f2');
                        pRect(c, 428, 260, 384, 38, '#1e453e');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#f5d782';
                        c.fillText('💍 Quầy Mua Nhẫn Cầu Hôn [E]', 620, 284);
                        c.restore();
                    }
                },
                { sortY: 410, draw: (c) => drawJewelryCase(c, 96, 344, 230, 66, '#80deea') },
                { sortY: 608, draw: (c) => drawJewelryCase(c, 96, 542, 230, 66, '#f48fb1') },
                { sortY: 410, draw: (c) => drawJewelryCase(c, 914, 344, 230, 66, '#ffe082') },
                { sortY: 608, draw: (c) => drawJewelryCase(c, 914, 542, 230, 66, '#ce93d8') },
                {
                    sortY: 548,
                    draw: (c) => {
                        drawJewelryCase(c, 546, 468, 148, 80, '#b2ebf2');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#f5d782';
                        c.fillText('💍 NHẪN CẦU HÔN', 620, 536);
                        c.restore();
                    }
                }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 620, 508, 145, 95);
            D.drawWarmLampPool(c, 620, 260, 175, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'jewel_counter', type: 'SHOP_COUNTER', x: 620, y: 312, radius: 118,
                    clickRect: { x: 422, y: 170, w: 396, h: 140 },
                    hintX: 620, hintY: 154, hint: '💍 Mua nhẫn [E]',
                    label: '💍 Quầy Kim Hoàn · Nhấn [E] mua Nhẫn Cầu Hôn (3.500.000đ)',
                    action: () => useShopCounter()
                },
                {
                    id: 'ring_pedestal', type: 'SHOP_COUNTER', x: 620, y: 558, radius: 95,
                    clickRect: { x: 546, y: 468, w: 148, h: 80 },
                    hintX: 620, hintY: 446, hint: '💎 Xem nhẫn [E]',
                    label: '💎 Nhẫn Cầu Hôn Kim Cương · Nhấn [E] xem & mua (Cần nâng nhà Cấp 2 để cầu hôn)',
                    action: () => useShopCounter()
                }
            ];
        }
    });

    // --- 5. NHÀ SÁCH TRUNG TÂM & HIỆU SÁCH NHÀ NAM (2 bản đồ sách đặc trưng riêng!) ---
    function drawTallBookcase(c, x, y, w, h) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, w, h, '#5c3828');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#3e2418');
        const cols = ['#c84b31', '#3b78b8', '#e5a93c', '#537765', '#7e4e85', '#d9885b', '#4d7c8a'];
        const rows = Math.max(2, Math.floor((h - 14) / 28));
        for (let r = 0; r < rows; r++) {
            const ry = y + 8 + r * 28;
            pRect(c, x + 5, ry + 20, w - 10, 4, '#8c5a3c');
            for (let bx = x + 9; bx < x + w - 18; bx += 12) {
                const bh = 15 + ((bx + r * 5) % 4);
                pOutlinedRect(c, bx, ry + (20 - bh), 9, bh, cols[(bx + r * 3) % cols.length]);
            }
        }
    }

    function drawReadingDesk(c, x, y, w, h) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x + 20, y - 20, 32, 18, '#6d4c41');
        pOutlinedRect(c, x + w - 52, y - 20, 32, 18, '#6d4c41');
        pOutlinedRect(c, x + 20, y + h + 2, 32, 18, '#6d4c41');
        pOutlinedRect(c, x + w - 52, y + h + 2, 32, 18, '#6d4c41');
        pOutlinedRect(c, x, y, w, h, '#6e432c');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#a67049');
        // Đèn bàn thư viện chao xanh lá + sách mở
        pOutlinedRect(c, x + Math.floor(w / 2) - 14, y + 10, 28, 16, '#2e7d32');
        pRect(c, x + Math.floor(w / 2) - 4, y + 26, 8, 8, '#d4af37');
        pOutlinedRect(c, x + 18, y + 18, 36, 24, '#fff8e7');
        pOutlinedRect(c, x + w - 56, y + 18, 36, 24, '#fff8e7');
    }

    GI.registerShop({
        id: 'NHA_SACH_CENTER',
        match: (shop) => Boolean(shop && shop.name && (shop.name.includes('NHÀ SÁCH') || shop.name.includes('HIỆU SÁCH'))),
        width: 1300,
        height: 880,
        spawn: { x: 632, y: 766, dir: 'up' },
        exitZone: { x: 574, y: 808, w: 152, h: 48 },
        guideCounter: { x: 650, y: 260 },
        bounds: { minX: 28, maxX: 1272, minY: 112, maxY: 858 },
        visitorSpots: [
            { x: 632, y: 500, dir: 'down', isSeated: true },
            { x: 386, y: 400, dir: 'left', isSeated: false },
            { x: 884, y: 400, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chu_lam_sach',
                name: 'Chú Lâm (Thủ Thư)',
                x: 632, y: 182, defaultDir: 'down', genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#4f4640', 1, 'none', 'plain', '#4f6d5c', '#334a3d'],
                shirt: '#4f6d5c', shadow: '#334a3d', shorts: '#323438', accessory: 'none', phase: 1.3
            }
        ],
        colliders: [
            { x: 462, y: 112, w: 376, h: 188 },
            // 6 dãy kệ sách gỗ cao hai bên
            { x: 76, y: 120, w: 280, h: 86 },
            { x: 944, y: 120, w: 280, h: 86 },
            { x: 96, y: 344, w: 254, h: 74 },
            { x: 96, y: 544, w: 254, h: 74 },
            { x: 950, y: 344, w: 254, h: 74 },
            { x: 950, y: 544, w: 254, h: 74 },
            // Bàn đọc sách lớn giữa sảnh
            { x: 534, y: 506, w: 232, h: 82 }
        ],
        onEnter(shop) {
            GI.setShopBubble(
                shop.name.includes('NHÀ NAM') ? 'Hiệu Sách Nhà Nam có Tập Truyện Sài Gòn làm quà tặng rất ý nghĩa!' : 'Chào bạn ghé Nhà Sách! Cứ thong thả đọc thử nhé.',
                650, 178, 220
            );
        },
        drawBase(c, shop) {
            const isNhaNam = shop.name.includes('NHÀ NAM');
            pRect(c, -8, -8, 1316, 896, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1300, 880, '#4a3125');
            pRect(c, 10, 8, 1280, 104, isNhaNam ? '#efe1cb' : '#e3ebf0');
            pRect(c, 10, 82, 1280, 26, isNhaNam ? '#6d4c41' : '#29568f');
            D.drawIndoorWindow(c, 124, 18, 92, 54);
            D.drawIndoorWindow(c, 1084, 18, 92, 54);

            pOutlinedRect(c, 456, 14, 388, 60, '#2e1d15');
            pOutlinedRect(c, 462, 20, 376, 48, isNhaNam ? '#29568f' : '#4a6b5c');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText(`📚 ${shop.name}`, 650, 42, 360);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8f1f5';
            c.fillText(`Không gian đọc sách yên tĩnh · Mở ${shopHoursLabel(shop)}`, 650, 61);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1268, 752, '#c89e72', '#bd9266', 'rgba(68,42,24,0.16)');
            D.drawOrnateRug(c, 486, 462, 328, 176, '#2b4d42', '#4f7a6a', '#f2d9a2');

            pOutlinedRect(c, 578, 808, 144, 42, '#4a3125');
            pRect(c, 586, 814, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 650, 834);
            c.restore();

            pRect(c, 8, 112, 14, 760, '#4a3125');
            pRect(c, 1278, 112, 14, 760, '#4a3125');
            pRect(c, 8, 864, 570, 14, '#4a3125');
            pRect(c, 722, 864, 570, 14, '#4a3125');
        },
        buildRenderables() {
            return [
                {
                    sortY: 300,
                    draw: (c) => {
                        pOutlinedRect(c, 462, 232, 376, 68, '#4e342e');
                        pRect(c, 468, 236, 364, 18, '#f5e6d0');
                        pRect(c, 468, 256, 364, 38, '#6d4c41');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe099';
                        c.fillText('📚 Quầy Sách & Quà Tặng [E]', 650, 280);
                        c.restore();
                    }
                },
                { sortY: 206, draw: (c) => drawTallBookcase(c, 76, 120, 280, 86) },
                { sortY: 206, draw: (c) => drawTallBookcase(c, 944, 120, 280, 86) },
                { sortY: 418, draw: (c) => drawTallBookcase(c, 96, 344, 254, 74) },
                { sortY: 618, draw: (c) => drawTallBookcase(c, 96, 544, 254, 74) },
                { sortY: 418, draw: (c) => drawTallBookcase(c, 950, 344, 254, 74) },
                { sortY: 618, draw: (c) => drawTallBookcase(c, 950, 544, 254, 74) },
                { sortY: 588, draw: (c) => drawReadingDesk(c, 534, 520, 232, 62) }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 124, 18, 92, 160);
            D.drawWindowSunShaft(c, 1084, 18, 92, 160);
            D.drawWarmLampPool(c, 650, 540, 185, 110);
            D.drawWarmLampPool(c, 650, 260, 170, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'book_counter', type: 'SHOP_COUNTER', x: 650, y: 310, radius: 118,
                    clickRect: { x: 462, y: 170, w: 376, h: 138 },
                    hintX: 650, hintY: 152, hint: '📚 Xem sách [E]',
                    label: '📚 Quầy Thủ Thư · Nhấn [E] mua Tập Truyện Sài Gòn hoặc trò chuyện',
                    action: () => useShopCounter()
                },
                {
                    id: 'reading_desk', type: 'SHOP_PROP', x: 650, y: 604, radius: 95,
                    clickRect: { x: 534, y: 506, w: 232, h: 86 },
                    hintX: 650, hintY: 486, hint: '📖 Đọc thử [E]',
                    label: '📖 Bàn Đọc Sách · Nhấn [E] đọc một trang ký sự Cà Phê Sài Gòn',
                    action: () => {
                        GameAudio?.playClick();
                        showToast('📖 Trích "Sài Gòn 5 giờ sáng": Mùi cà phê phin đầu hẻm là lời chào dịu dàng nhất của thành phố này.', 260);
                    }
                }
            ];
        }
    });

    // =========================================================================
    // ĐỢT 4 — CỤM PHỐ THỊNH VƯỢNG & PHỐ CỔ HOA GIẤY
    // =========================================================================

    // --- 6. TIỆM BÁNH PHÁP L'AMOUR (1320 x 880) ---
    function drawBrickBakeryOven(c, x, y, w, h) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.24)');
        pOutlinedRect(c, x, y, w, h, '#8c4432');
        for (let by = y + 8; by < y + h - 10; by += 12) {
            pRect(c, x + 4, by, w - 8, 2, '#692f21');
        }
        // Cửa lò vòm lửa ấm nhấp nháy
        const glow = (Math.floor(tickCount / 12) % 2) === 0 ? '#ff9800' : '#ffd54f';
        pOutlinedRect(c, x + Math.floor(w / 2) - 34, y + 26, 68, 42, '#3e1a12');
        pRect(c, x + Math.floor(w / 2) - 26, y + 36, 52, 26, '#d84315');
        pRect(c, x + Math.floor(w / 2) - 18, y + 42, 36, 16, glow);
    }

    function drawFrenchCafeTable(c, x, y) {
        pRect(c, x + 4, y + 54, 86, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x - 20, y + 14, 18, 28, '#c84b31');
        pOutlinedRect(c, x + 90, y + 14, 18, 28, '#c84b31');
        pOutlinedRect(c, x, y, 88, 56, '#7c4d34');
        pRect(c, x + 5, y + 5, 78, 46, '#fff6e8');
        // Croissant bơ & tách trà
        pOutlinedRect(c, x + 16, y + 18, 24, 16, '#d98a36', '#7c4414');
        pOutlinedRect(c, x + 52, y + 18, 16, 16, '#80cbc4', '#37474f');
    }

    GI.registerShop({
        id: 'TIEM_BANH_LAMOUR',
        match: (shop) => Boolean(shop && shop.name && /L['’]AMOUR/i.test(shop.name)),
        width: 1320,
        height: 880,
        spawn: { x: 642, y: 766, dir: 'up' },
        exitZone: { x: 584, y: 808, w: 152, h: 48 },
        guideCounter: { x: 660, y: 268 },
        bounds: { minX: 28, maxX: 1292, minY: 112, maxY: 858 },
        visitorSpots: [
            { x: 204, y: 428, dir: 'down', isSeated: true },
            { x: 1054, y: 428, dir: 'down', isSeated: true },
            { x: 642, y: 450, dir: 'up', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chi_huong_banh',
                name: 'Chị Hường (Thợ Bánh)',
                x: 642, y: 184, defaultDir: 'down', genderIndex: 1,
                look: [0.98, 1.0, 'bun', '#4a2e23', 0, 'none', 'plain', '#fff3e0', '#d9c3a9'],
                shirt: '#fff3e0', shadow: '#d9c3a9', shorts: '#7c4d34', accessory: 'hat', phase: 0.5, working: true
            }
        ],
        colliders: [
            { x: 432, y: 112, w: 456, h: 196 },
            // Lò nướng bánh gạch cổ góc Tây-Bắc & kệ bánh Đông-Bắc
            { x: 76, y: 118, w: 204, h: 90 },
            { x: 1026, y: 122, w: 216, h: 80 },
            // 4 bàn café kiểu Pháp hai bên sảnh
            { x: 158, y: 430, w: 128, h: 64 },
            { x: 158, y: 612, w: 128, h: 64 },
            { x: 1020, y: 430, w: 128, h: 64 },
            { x: 1020, y: 612, w: 128, h: 64 }
        ],
        onEnter() {
            GI.setShopBubble('Bonjour! Mẻ bánh Croissant bơ Pháp vừa ra lò còn ấm nóng nè!', 660, 180, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1336, 896, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1320, 880, '#6e4736');
            pRect(c, 10, 8, 1300, 104, '#faeedb');
            pRect(c, 10, 82, 1300, 26, '#c85a48');
            pRect(c, 10, 80, 1300, 4, '#f0c368');
            D.drawIndoorWindow(c, 306, 18, 92, 54);
            D.drawIndoorWindow(c, 918, 18, 92, 54);

            pOutlinedRect(c, 464, 14, 392, 60, '#5c3828');
            pOutlinedRect(c, 470, 20, 380, 48, '#8c3b2b');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText("🥐 TIỆM BÁNH PHÁP L'AMOUR", 660, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#fcecd4';
            c.fillText(`Croissant Bơ 28k · Bánh Gói Quà 35k · Mở ${shopHoursLabel(shop)}`, 660, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1288, 752, '#f2e4ce', '#e3cfb1');
            D.drawOrnateRug(c, 530, 456, 260, 224, '#8c3b2b', '#c97b55', '#fff2d4');

            pOutlinedRect(c, 588, 808, 144, 42, '#8c3b2b');
            pRect(c, 596, 814, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 660, 834);
            c.restore();

            pRect(c, 8, 112, 14, 760, '#6e4736');
            pRect(c, 1298, 112, 14, 760, '#6e4736');
            pRect(c, 8, 864, 580, 14, '#6e4736');
            pRect(c, 732, 864, 580, 14, '#6e4736');
        },
        buildRenderables() {
            return [
                {
                    sortY: 308,
                    draw: (c) => {
                        pOutlinedRect(c, 432, 236, 456, 70, '#7c4d34');
                        pOutlinedRect(c, 440, 224, 440, 34, '#e6f5f7', '#6d4c41'); // tủ kính bánh ngọt dài
                        for (let i = 0; i < 9; i++) {
                            const px = 454 + i * 46;
                            pOutlinedRect(c, px, 234, 28, 16, i % 3 === 0 ? '#d98a36' : i % 3 === 1 ? '#f48fb1' : '#ffe082');
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe099';
                        c.fillText("🥐 Quầy Bánh Pháp L'Amour [E]", 660, 288);
                        c.restore();
                    }
                },
                { sortY: 208, draw: (c) => drawBrickBakeryOven(c, 76, 118, 204, 90) },
                { sortY: 202, draw: (c) => D.drawBanhMiGlassCase(c, 1064, 134) },
                { sortY: 494, draw: (c) => drawFrenchCafeTable(c, 178, 434) },
                { sortY: 676, draw: (c) => drawFrenchCafeTable(c, 178, 616) },
                { sortY: 494, draw: (c) => drawFrenchCafeTable(c, 1040, 434) },
                { sortY: 676, draw: (c) => drawFrenchCafeTable(c, 1040, 616) }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 306, 18, 92, 165);
            D.drawWindowSunShaft(c, 918, 18, 92, 165);
            D.drawWarmLampPool(c, 178, 180, 135, 85); // ánh lửa lò nướng
            D.drawWarmLampPool(c, 660, 260, 200, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'bakery_counter', type: 'SHOP_COUNTER', x: 660, y: 316, radius: 125,
                    clickRect: { x: 432, y: 170, w: 456, h: 145 },
                    hintX: 660, hintY: 156, hint: '🥐 Mua bánh [E]',
                    label: "🥐 Quầy L'Amour · Nhấn [E] mua Croissant bơ (+32⚡) hoặc Bánh gói quà tặng NPC",
                    action: () => useShopCounter()
                },
                {
                    id: 'bakery_oven', type: 'SHOP_PROP', x: 178, y: 218, radius: 95,
                    clickRect: { x: 76, y: 118, w: 204, h: 92 },
                    hintX: 178, hintY: 102, hint: '🔥 Lò nướng [E]',
                    label: '🔥 Lò Nướng Bánh Gạch Cổ · Nhấn [E] hít hà hương bơ sữa',
                    action: () => { GameAudio?.playClick(); showToast('🥐 Hương bơ Pháp nướng vàng quyện mùi vanilla thơm nức cả góc phố!', 220); }
                }
            ];
        }
    });

    // --- 7. TIỆM HOA PHỐ THỊNH VƯỢNG (1240 x 860) ---
    function drawFlowerBedStand(c, x, y, w, h, petalCols) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x, y, w, h, '#6d4c41');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#4e6e48');
        let fx = x + 12;
        let idx = 0;
        while (fx + 20 < x + w - 8) {
            for (let fy = y + 12; fy < y + h - 16; fy += 20) {
                pRect(c, fx + 4, fy + 6, 4, 8, '#2e592c');
                pOutlinedRect(c, fx, fy, 12, 10, petalCols[(idx + fy) % petalCols.length], '#3d281e');
            }
            fx += 24;
            idx++;
        }
    }

    GI.registerShop({
        id: 'TIEM_HOA',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('TIỆM HOA')),
        width: 1240,
        height: 860,
        spawn: { x: 602, y: 746, dir: 'up' },
        exitZone: { x: 544, y: 788, w: 152, h: 48 },
        guideCounter: { x: 620, y: 260 },
        bounds: { minX: 28, maxX: 1212, minY: 112, maxY: 838 },
        visitorSpots: [
            { x: 400, y: 450, dir: 'left', isSeated: false },
            { x: 812, y: 450, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chi_hoa_florist',
                name: 'Chị Hoa (Tiệm Hoa)',
                x: 602, y: 180, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.0, 'bun', '#3e2723', 0, 'none', 'plain', '#6ba368', '#457342'],
                shirt: '#6ba368', shadow: '#457342', shorts: '#4e342e', accessory: 'hat', phase: 0.3
            }
        ],
        colliders: [
            { x: 432, y: 112, w: 376, h: 190 },
            { x: 88, y: 316, w: 238, h: 86 },
            { x: 88, y: 526, w: 238, h: 86 },
            { x: 914, y: 316, w: 238, h: 86 },
            { x: 914, y: 526, w: 238, h: 86 },
            // Bàn gói hoa ở trung tâm
            { x: 534, y: 488, w: 172, h: 66 }
        ],
        onEnter() {
            GI.setShopBubble('Hoa giấy & hoa lan vừa cắt sáng sớm, mua tặng người thương là chuẩn bài!', 620, 176, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1256, 876, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1240, 860, '#4a6b48');
            pRect(c, 10, 8, 1220, 104, '#eef7eb');
            pRect(c, 10, 82, 1220, 26, '#5c8a58');
            D.drawIndoorWindow(c, 128, 18, 104, 56, '#4a6b48');
            D.drawIndoorWindow(c, 1008, 18, 104, 56, '#4a6b48');

            pOutlinedRect(c, 444, 14, 352, 60, '#3a5738');
            pOutlinedRect(c, 450, 20, 340, 48, '#5a8756');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#fff3b0';
            c.fillText('💐 TIỆM HOA TƯƠI CÔ MAI', 620, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8f5e9';
            c.fillText(`Bó Hoa Giấy 45k · Bó Hoa Lan 75k · Mở ${shopHoursLabel(shop)}`, 620, 61);
            c.restore();

            D.drawCheckerTileFloor(c, 16, 112, 1208, 732, '#dce3d5', '#ced9c5');

            pOutlinedRect(c, 548, 788, 144, 42, '#4a6b48');
            pRect(c, 556, 794, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 620, 814);
            c.restore();

            pRect(c, 8, 112, 14, 740, '#4a6b48');
            pRect(c, 1218, 112, 14, 740, '#4a6b48');
            pRect(c, 8, 844, 540, 14, '#4a6b48');
            pRect(c, 692, 844, 540, 14, '#4a6b48');
        },
        buildRenderables() {
            return [
                {
                    sortY: 302,
                    draw: (c) => {
                        pOutlinedRect(c, 432, 234, 376, 68, '#5c4033');
                        pRect(c, 438, 238, 364, 18, '#e8f5e9');
                        pRect(c, 438, 258, 364, 38, '#7c533c');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#fff3b0';
                        c.fillText('💐 Quầy Chọn & Gói Hoa Quà [E]', 620, 282);
                        c.restore();
                    }
                },
                { sortY: 402, draw: (c) => drawFlowerBedStand(c, 88, 316, 238, 86, ['#e91e63', '#f48fb1', '#ff80ab']) },
                { sortY: 612, draw: (c) => drawFlowerBedStand(c, 88, 526, 238, 86, ['#fbc02d', '#ffeb3b', '#ff9800']) },
                { sortY: 402, draw: (c) => drawFlowerBedStand(c, 914, 316, 238, 86, ['#9c27b0', '#ce93d8', '#e1bee7']) },
                { sortY: 612, draw: (c) => drawFlowerBedStand(c, 914, 526, 238, 86, ['#d32f2f', '#ef5350', '#ffffff']) },
                {
                    sortY: 554,
                    draw: (c) => {
                        pOutlinedRect(c, 534, 488, 172, 66, '#7c4d34');
                        pRect(c, 540, 494, 160, 54, '#d9b88c');
                        pOutlinedRect(c, 558, 504, 52, 34, '#f48fb1');
                        pOutlinedRect(c, 634, 508, 46, 26, '#c84b31');
                    }
                }
            ];
        },
        drawLighting(c) {
            D.drawWindowSunShaft(c, 128, 18, 104, 180);
            D.drawWindowSunShaft(c, 1008, 18, 104, 180);
            D.drawWarmLampPool(c, 620, 515, 165, 105);
        },
        getInteractables() {
            return [
                {
                    id: 'florist_counter', type: 'SHOP_COUNTER', x: 620, y: 310, radius: 118,
                    clickRect: { x: 432, y: 170, w: 376, h: 140 },
                    hintX: 620, hintY: 152, hint: '💐 Mua hoa [E]',
                    label: '💐 Quầy Tiệm Hoa · Nhấn [E] mua Bó Hoa Giấy / Hoa Lan tặng cư dân',
                    action: () => useShopCounter()
                },
                {
                    id: 'flower_wrap', type: 'SHOP_PROP', x: 620, y: 564, radius: 92,
                    clickRect: { x: 534, y: 488, w: 172, h: 66 },
                    hintX: 620, hintY: 468, hint: '🌹 Ngắm hoa [E]',
                    label: '🌹 Bàn Gói Hoa Tươi · Nhấn [E] cảm nhận hương hoa sáng',
                    action: () => { GameAudio?.playClick(); showToast('🌸 Mùi hoa lan và hoa hồng tươi dịu nhẹ, tặng quà đúng sinh nhật NPC được x2 thân thiết đó!', 240); }
                }
            ];
        }
    });

    // --- 8. AN LẠC TRÀ ĐẠO & ĐÔNG Y + TIỆM TRÀ PHỐ CỔ (1280 x 860) ---
    function drawHerbCabinet(c, x, y, w, h) {
        pRect(c, x + 4, y + h - 4, w, 10, 'rgba(0,0,0,0.24)');
        pOutlinedRect(c, x, y, w, h, '#4a2818');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#6e3d24');
        // 36 ngăn kéo thuốc bắc Đông Y có núm đồng
        for (let dy = y + 9; dy < y + h - 14; dy += 16) {
            for (let dx = x + 9; dx < x + w - 20; dx += 24) {
                pOutlinedRect(c, dx, dy, 20, 12, '#8a5032', '#3a1d10');
                pRect(c, dx + 8, dy + 4, 4, 4, '#f0c368');
            }
        }
    }

    function drawTeaCeremonyMat(c, x, y, hasChess = false) {
        // Chiếu trúc & bàn trà thấp + đệm ngồi
        pOutlinedRect(c, x, y, 186, 122, '#a89668', '#6e5c3a');
        pRect(c, x + 6, y + 6, 174, 110, '#d9c998');
        pOutlinedRect(c, x + 16, y + 40, 26, 42, '#5c3828'); // đệm trái
        pOutlinedRect(c, x + 144, y + 40, 26, 42, '#5c3828'); // đệm phải
        pOutlinedRect(c, x + 50, y + 26, 86, 70, '#5c341d'); // bàn trà thấp
        pRect(c, x + 55, y + 31, 76, 60, '#7c4a2d');
        if (hasChess) {
            // Bàn cờ tướng cổ điển
            pOutlinedRect(c, x + 64, y + 38, 58, 46, '#e8d09e', '#4a2c18');
            for (let gx = x + 74; gx < x + 118; gx += 10) pRect(c, gx, y + 40, 1, 42, '#7c533c');
            for (let gy = y + 48; gy < y + 80; gy += 10) pRect(c, x + 66, gy, 54, 1, '#7c533c');
            pRect(c, x + 72, y + 44, 6, 6, '#c84b31');
            pRect(c, x + 104, y + 70, 6, 6, '#263238');
        } else {
            pOutlinedRect(c, x + 78, y + 46, 22, 22, '#6ca37d'); // ấm trà sen
            pOutlinedRect(c, x + 106, y + 46, 10, 10, '#fff8e7');
            pOutlinedRect(c, x + 106, y + 62, 10, 10, '#fff8e7');
        }
    }

    GI.registerShop({
        id: 'AN_LAC_TRA_DAO',
        match: (shop) => Boolean(shop && shop.name && (shop.name.includes('TRÀ ĐẠO') || shop.name.includes('TIỆM TRÀ'))),
        width: 1280,
        height: 860,
        spawn: { x: 622, y: 746, dir: 'up' },
        exitZone: { x: 564, y: 788, w: 152, h: 48 },
        guideCounter: { x: 640, y: 262 },
        bounds: { minX: 28, maxX: 1252, minY: 112, maxY: 838 },
        visitorSpots: [
            { x: 146, y: 452, dir: 'right', isSeated: true },
            { x: 954, y: 452, dir: 'right', isSeated: true },
            { x: 274, y: 452, dir: 'left', isSeated: true }
        ],
        shopkeepers: [
            {
                id: 'thay_minh_tra',
                name: 'Thầy Minh (Trà Sư)',
                x: 622, y: 182, defaultDir: 'down', genderIndex: 0,
                look: [0.98, 1.0, 'crop', '#7a736c', 1, 'none', 'plain', '#6e5239', '#4a3523'],
                shirt: '#6e5239', shadow: '#4a3523', shorts: '#332922', accessory: 'none', phase: 0.6
            }
        ],
        colliders: [
            { x: 442, y: 112, w: 396, h: 192 },
            { x: 76, y: 118, w: 286, h: 84 },
            { x: 918, y: 118, w: 286, h: 84 },
            // 4 chiếu trà đạo & bàn cờ tướng
            { x: 132, y: 424, w: 186, h: 118 },
            { x: 132, y: 616, w: 186, h: 118 },
            { x: 940, y: 424, w: 186, h: 118 },
            { x: 940, y: 616, w: 186, h: 118 }
        ],
        onEnter() {
            GI.setShopBubble('Mời cháu dùng chén trà sen nóng cho tĩnh tâm giữa Sài Gòn nhộn nhịp.', 640, 178, 230);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1296, 876, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1280, 860, '#4a2c18');
            pRect(c, 10, 8, 1260, 104, '#ead7b5');
            pRect(c, 10, 82, 1260, 26, '#5c341d');
            D.drawIndoorWindow(c, 376, 18, 54, 54, '#4a2c18');
            D.drawIndoorWindow(c, 850, 18, 54, 54, '#4a2c18');

            pOutlinedRect(c, 456, 14, 368, 60, '#3a1f10');
            pOutlinedRect(c, 462, 20, 356, 48, '#5c341d');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 16.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#f0c368';
            c.fillText(`🍵 ${shop.name}`, 640, 42, 340);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8d5b7';
            c.fillText(`Trà Sen Nóng 22k · Hộp Trà Sen Quà 50k · Mở ${shopHoursLabel(shop)}`, 640, 61);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1248, 732, '#ba9166', '#af865c', 'rgba(60,36,18,0.18)');
            D.drawOrnateRug(c, 534, 412, 212, 316, '#4a2c18', '#7d5336', '#e5c07b');

            pOutlinedRect(c, 568, 788, 144, 42, '#4a2c18');
            pRect(c, 576, 794, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ CỔ [Q / E]', 640, 814);
            c.restore();

            pRect(c, 8, 112, 14, 740, '#4a2c18');
            pRect(c, 1258, 112, 14, 740, '#4a2c18');
            pRect(c, 8, 844, 560, 14, '#4a2c18');
            pRect(c, 712, 844, 560, 14, '#4a2c18');
        },
        buildRenderables(shop) {
            const isDongY = shop.name.includes('ĐÔNG Y') || shop.name.includes('TRÀ ĐẠO');
            return [
                {
                    sortY: 304,
                    draw: (c) => {
                        pOutlinedRect(c, 442, 234, 396, 68, '#4a2c18');
                        pRect(c, 448, 238, 384, 18, '#e8d5b7');
                        pRect(c, 448, 258, 384, 38, '#6e3d24');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#f0c368';
                        c.fillText('🍵 Quầy Trà Sen & Thảo Mộc [E]', 640, 282);
                        c.restore();
                    }
                },
                { sortY: 202, draw: (c) => drawHerbCabinet(c, 76, 118, 286, 84) },
                { sortY: 202, draw: (c) => drawHerbCabinet(c, 918, 118, 286, 84) },
                { sortY: 544, draw: (c) => drawTeaCeremonyMat(c, 132, 424, !isDongY) },
                { sortY: 736, draw: (c) => drawTeaCeremonyMat(c, 132, 616, false) },
                { sortY: 544, draw: (c) => drawTeaCeremonyMat(c, 940, 424, true) },
                { sortY: 736, draw: (c) => drawTeaCeremonyMat(c, 940, 616, false) }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 640, 260, 185, 95);
            D.drawWarmLampPool(c, 225, 480, 145, 95);
            D.drawWarmLampPool(c, 1032, 480, 145, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'tea_counter', type: 'SHOP_COUNTER', x: 640, y: 312, radius: 118,
                    clickRect: { x: 442, y: 170, w: 396, h: 140 },
                    hintX: 640, hintY: 152, hint: '🍵 Gọi trà [E]',
                    label: '🍵 Quầy Trà Đạo · Nhấn [E] uống Trà Sen Nóng (+24⚡) hoặc mua Hộp Trà Sen tặng quà',
                    action: () => useShopCounter()
                },
                {
                    id: 'herb_cabinet', type: 'SHOP_PROP', x: 218, y: 214, radius: 95,
                    clickRect: { x: 76, y: 118, w: 286, h: 86 },
                    hintX: 218, hintY: 102, hint: '🌿 Tủ thuốc [E]',
                    label: '🌿 Tủ Thảo Mộc 36 Ngăn · Nhấn [E] ngửi hương quế hồi cam thảo',
                    action: () => { GameAudio?.playClick(); showToast('🌿 Mùi cam thảo, hoa cúc, tim sen phảng phất giúp tinh thần thư thái hẳn!', 220); }
                },
                {
                    id: 'tea_caro_table', type: 'SHOP_PROP', x: 1030, y: 484, radius: 108,
                    clickRect: { x: 936, y: 420, w: 190, h: 128 },
                    hintX: 1030, hintY: 406, hint: '♟️ Cờ Ca-rô [E]',
                    label: '♟️ Bàn Cờ Ca-rô Trà Đá (Đấu với Bác Năm / Chú Tư / Ông Bảy) · Nhấn [E] hoặc Click!',
                    action: () => window.GameMinigames?.startCaroGame?.()
                }
            ];
        }
    });

    // --- 9. TIỆM ĐỒ CỔ PHỐ HOA GIẤY (1260 x 860) ---
    function drawAntiquePedestal(c, x, y, kind) {
        pRect(c, x + 4, y + 66, 78, 10, 'rgba(0,0,0,0.24)');
        pOutlinedRect(c, x, y + 26, 82, 46, '#4a2c1e');
        pRect(c, x + 5, y + 31, 72, 36, '#6e432c');
        pOutlinedRect(c, x + 6, y, 70, 32, 'rgba(205,232,235,0.45)', '#b88a35');
        if (kind === 'phin') {
            pOutlinedRect(c, x + 28, y + 8, 26, 20, '#cfd8dc', '#455a64');
            pRect(c, x + 24, y + 24, 34, 4, '#b0bec5');
        } else if (kind === 'vase') {
            pOutlinedRect(c, x + 30, y + 6, 22, 22, '#5ea6a0', '#2b5b5c');
            pRect(c, x + 35, y + 12, 12, 8, '#f5ebd8');
        } else {
            // Máy hát đĩa than loa kèn đồng cổ điển
            pOutlinedRect(c, x + 20, y + 16, 40, 14, '#5c3828');
            pOutlinedRect(c, x + 36, y + 2, 26, 16, '#e0b354', '#7c5323');
        }
    }

    GI.registerShop({
        id: 'TIEM_DO_CO',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('ĐỒ CỔ')),
        width: 1260,
        height: 860,
        spawn: { x: 612, y: 746, dir: 'up' },
        exitZone: { x: 554, y: 788, w: 152, h: 48 },
        guideCounter: { x: 630, y: 260 },
        bounds: { minX: 28, maxX: 1232, minY: 112, maxY: 838 },
        visitorSpots: [
            { x: 356, y: 468, dir: 'left', isSeated: false },
            { x: 868, y: 468, dir: 'right', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'ong_ba_do_co',
                name: 'Ông Ba (Đồ Cổ)',
                x: 612, y: 180, defaultDir: 'down', genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#8c867e', 1, 'none', 'plain', '#7a5248', '#52342d'],
                shirt: '#7a5248', shadow: '#52342d', shorts: '#2e2926', accessory: 'none', phase: 1.9
            }
        ],
        colliders: [
            { x: 432, y: 112, w: 396, h: 192 },
            { x: 118, y: 364, w: 84, h: 72 },
            { x: 118, y: 556, w: 84, h: 72 },
            { x: 1058, y: 364, w: 84, h: 72 },
            { x: 1058, y: 556, w: 84, h: 72 },
            { x: 588, y: 472, w: 84, h: 72 }
        ],
        onEnter() {
            GI.setShopBubble('Mỗi món đồ ở đây đều giữ một ký ức Sài Gòn xưa... Cháu coi thử Phin Nhôm Cổ đi!', 630, 176, 240);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, 1276, 876, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1260, 860, '#3e2723');
            pRect(c, 10, 8, 1240, 104, '#dcc5a2');
            pRect(c, 10, 82, 1240, 26, '#5c3828');
            D.drawIndoorWindow(c, 134, 18, 92, 54);
            D.drawIndoorWindow(c, 1034, 18, 92, 54);

            pOutlinedRect(c, 444, 14, 372, 60, '#2e1a12');
            pOutlinedRect(c, 450, 20, 360, 48, '#5c3424');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e5c07b';
            c.fillText('🏺 TIỆM ĐỒ CỔ SÀI GÒN XƯA', 630, 42);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8d5b7';
            c.fillText(`Phin Nhôm Cổ 85k · Gốm Sứ · Đĩa Than · Mở ${shopHoursLabel(shop)}`, 630, 61);
            c.restore();

            D.drawWoodPlankFloor(c, 16, 112, 1228, 732, '#ad835a', '#a1774f', 'rgba(55,32,18,0.20)');
            D.drawOrnateRug(c, 476, 412, 308, 198, '#5c2424', '#8c3b3b', '#e5c07b');

            pOutlinedRect(c, 558, 788, 144, 42, '#4a2c1e');
            pRect(c, 566, 794, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ CỔ [Q / E]', 630, 814);
            c.restore();

            pRect(c, 8, 112, 14, 740, '#3e2723');
            pRect(c, 1238, 112, 14, 740, '#3e2723');
            pRect(c, 8, 844, 550, 14, '#3e2723');
            pRect(c, 702, 844, 550, 14, '#3e2723');
        },
        buildRenderables() {
            return [
                {
                    sortY: 304,
                    draw: (c) => {
                        pOutlinedRect(c, 432, 234, 396, 68, '#4a2c1e');
                        pRect(c, 438, 238, 384, 18, '#e8d5b7');
                        pRect(c, 438, 258, 384, 38, '#6e432c');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 12px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#f0c368';
                        c.fillText('🏺 Quầy Đồ Cổ & Phin Nhôm [E]', 630, 282);
                        c.restore();
                    }
                },
                { sortY: 436, draw: (c) => drawAntiquePedestal(c, 118, 364, 'vase') },
                { sortY: 628, draw: (c) => drawAntiquePedestal(c, 118, 556, 'gramophone') },
                { sortY: 436, draw: (c) => drawAntiquePedestal(c, 1058, 364, 'vase') },
                { sortY: 628, draw: (c) => drawAntiquePedestal(c, 1058, 556, 'gramophone') },
                { sortY: 544, draw: (c) => drawAntiquePedestal(c, 588, 472, 'phin') }
            ];
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 630, 508, 145, 95);
            D.drawWarmLampPool(c, 630, 260, 180, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'antique_counter', type: 'SHOP_COUNTER', x: 630, y: 312, radius: 118,
                    clickRect: { x: 432, y: 170, w: 396, h: 140 },
                    hintX: 630, hintY: 152, hint: '🏺 Mua đồ cổ [E]',
                    label: '🏺 Quầy Ông Ba · Nhấn [E] mua Phin Nhôm Cổ (85.000đ · Quà tặng +50 thân thiết!)',
                    action: () => useShopCounter()
                },
                {
                    id: 'gramophone', type: 'SHOP_PROP', x: 160, y: 636, radius: 92,
                    clickRect: { x: 118, y: 556, w: 84, h: 72 },
                    hintX: 160, hintY: 536, hint: '🎵 Quay đĩa [E]',
                    label: '🎵 Máy Hát Đĩa Than Loa Kèn · Nhấn [E] nghe bản nhạc Sài Gòn xưa',
                    action: () => { GameAudio?.playUnlock(); showToast('🎵 Tiếng đĩa than rè nhẹ vang lên giai điệu bolero ấm áp của Sài Gòn thập niên cũ...', 240); }
                }
            ];
        }
    });

    // --- 10. NHÀ HÀNG TIỆC CƯỚI HOA HỒNG - KHU BIỆT THỰ (1360 x 920) ---
    function drawBanquetTable(c, cx, cy, isWeddingDay) {
        pRect(c, cx - 54, cy - 32, 108, 70, 'rgba(0,0,0,0.16)');
        // 4 ghế tiệc xung quanh
        const chairs = [
            [cx - 64, cy - 12], [cx + 42, cy - 12],
            [cx - 12, cy - 52], [cx - 12, cy + 34]
        ];
        chairs.forEach(([chx, chy]) => {
            pOutlinedRect(c, chx, chy, 22, 20, '#fff4e6', '#8c6244');
            pRect(c, chx + 4, chy + 6, 14, 6, isWeddingDay ? '#d84b73' : '#d8b46c');
        });
        // Bàn tròn phủ khăn trắng viền vàng
        pOutlinedRect(c, cx - 44, cy - 34, 88, 68, '#fffaf2', '#b88f54');
        pRect(c, cx - 38, cy - 28, 76, 56, '#fdf3e7');
        pRect(c, cx - 38, cy - 4, 76, 8, isWeddingDay ? '#c83b64' : '#e6c173');
        // Bình hoa giữa bàn & chén đĩa tiệc
        pOutlinedRect(c, cx - 10, cy - 10, 20, 20, isWeddingDay ? '#e84a76' : '#f29eb4', '#7d2944');
        pRect(c, cx - 5, cy - 5, 10, 10, '#fff2b2');
        for (const [dx, dy] of [[-26, -16], [18, -16], [-26, 10], [18, 10]]) {
            pRect(c, cx + dx, cy + dy, 8, 8, '#ffffff');
        }
    }

    function drawWeddingCake(c, x, y) {
        pOutlinedRect(c, x, y + 36, 46, 20, '#8c5a3c');
        pRect(c, x + 4, y + 38, 38, 14, '#f7ead6');
        // 3 tầng bánh cưới kem trắng - hoa hồng
        pOutlinedRect(c, x + 5, y + 24, 36, 14, '#fff9f2', '#c79c63');
        pRect(c, x + 7, y + 32, 32, 4, '#f48fb1');
        pOutlinedRect(c, x + 10, y + 12, 26, 12, '#fff9f2', '#c79c63');
        pRect(c, x + 12, y + 19, 22, 3, '#f0b643');
        pOutlinedRect(c, x + 15, y + 2, 16, 10, '#fff9f2', '#c79c63');
        pRect(c, x + 21, y - 4, 4, 6, '#e91e63');
    }

    const BANQUET_TABLES = [
        { cx: 235, cy: 430 },
        { cx: 235, cy: 610 },
        { cx: 435, cy: 520 },
        { cx: 925, cy: 520 },
        { cx: 1125, cy: 430 },
        { cx: 1125, cy: 610 }
    ];

    const WEDDING_GUEST_SEATS = [
        { x: 162, y: 416, dir: 'right' }, { x: 280, y: 416, dir: 'left' },
        { x: 162, y: 596, dir: 'right' }, { x: 280, y: 596, dir: 'left' },
        { x: 364, y: 506, dir: 'right' }, { x: 482, y: 506, dir: 'left' },
        { x: 854, y: 506, dir: 'right' }, { x: 972, y: 506, dir: 'left' },
        { x: 1052, y: 416, dir: 'right' }, { x: 1170, y: 416, dir: 'left' },
        { x: 1052, y: 596, dir: 'right' }, { x: 1170, y: 596, dir: 'left' }
    ];

    GI.registerShop({
        id: 'WEDDING_PALACE',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('TIỆC CƯỚI')),
        width: 1360,
        height: 920,
        spawn: { x: 662, y: 804, dir: 'up' },
        exitZone: { x: 604, y: 848, w: 152, h: 48 },
        guideCounter: { x: 246, y: 318 },
        bounds: { minX: 28, maxX: 1332, minY: 118, maxY: 896 },
        visitorSpots: [
            { x: 528, y: 690, dir: 'up', isSeated: false },
            { x: 806, y: 690, dir: 'up', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chi_hanh_wedding',
                name: 'Chị Hạnh (Chủ Tiệc Cưới)',
                x: 228, y: 176, defaultDir: 'down', genderIndex: 1,
                look: [0.96, 1.04, 'bun', '#3b2422', 0, 'pearl', 'dress', '#b53d64', '#7d2442'],
                shirt: '#b53d64', shadow: '#7d2442', shorts: '#3a222d', accessory: 'none', phase: 0.2
            }
        ],
        colliders: [
            { x: 116, y: 172, w: 256, h: 120 }, // Quầy lễ tân Chị Hạnh
            { x: 468, y: 120, w: 424, h: 172 }, // Lễ đài trung tâm
            { x: 988, y: 172, w: 256, h: 120 }, // Quầy phục vụ đồ uống sự kiện
            { x: 462, y: 710, w: 112, h: 64 },  // Bàn thùng tiền mừng cưới
            ...BANQUET_TABLES.map((t) => ({ x: t.cx - 46, y: t.cy - 36, w: 92, h: 72 }))
        ],
        onEnter() {
            const ev = window.getActiveWeddingPalaceEvent?.();
            if (ev?.type === 'PLAYER') {
                GI.setShopBubble('Chào mừng cô dâu & chú rể! Khách mời đã tề tựu đông đủ, lên lễ đài làm lễ ngay nhé!', 246, 170, 280);
            } else if (ev?.type === 'NPC') {
                GI.setShopBubble(`Hôm nay là hôn lễ của ${ev.coupleTitle}! Bỏ phong bì, chúc phúc hoặc phụ pha nước đãi tiệc nha!`, 246, 170, 280);
            } else {
                GI.setShopBubble('Chào mừng đến Nhà Hàng Tiệc Cưới Hoa Hồng! Ghé quầy xem lịch cưới & đặt tiệc nhé!', 246, 170, 240);
            }
        },
        drawBase(c, shop) {
            const ev = window.getActiveWeddingPalaceEvent?.();
            const isWedding = Boolean(ev);
            pRect(c, -8, -8, 1376, 936, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, 1360, 920, '#78344b');
            // Tường kem vàng sang trọng + phào chỉ vàng kim
            pRect(c, 10, 8, 1340, 110, '#fff3e2');
            pRect(c, 10, 88, 1340, 28, '#8c314e');
            pRect(c, 10, 84, 1340, 5, '#e8c170');
            D.drawIndoorWindow(c, 58, 18, 96, 56, '#78344b');
            D.drawIndoorWindow(c, 1206, 18, 96, 56, '#78344b');

            // Bảng tên đại sảnh lộng lẫy
            pOutlinedRect(c, 456, 14, 448, 62, '#69233a');
            pOutlinedRect(c, 462, 20, 436, 50, isWedding ? '#a82d53' : '#8c314e');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe599';
            c.fillText(
                ev ? `💒 LỄ THÀNH HÔN · ${ev.coupleTitle.toUpperCase()}` : '💒 NHÀ HÀNG TIỆC CƯỚI HOA HỒNG',
                680, 42
            );
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#fff3e2';
            c.fillText(
                ev
                    ? `Khách mời tham dự: ${ev.guestCount} cư dân · Cử hành 09:00–21:00`
                    : `Đại Sảnh Khu Biệt Thự · Đặt Tiệc & Xem Lịch Cưới · Mở ${shopHoursLabel(shop)}`,
                680, 62
            );
            c.restore();

            // Sàn đá cẩm thạch kem - vàng nhạt
            D.drawCheckerTileFloor(c, 16, 118, 1328, 786, '#faf1e4', '#f0e2cf');

            // Thảm đỏ trung tâm dẫn thẳng lên Lễ Đài
            pOutlinedRect(c, 608, 294, 144, 554, isWedding ? '#b82547' : '#a8475c', '#e6bd6c');
            pRect(c, 616, 298, 128, 546, isWedding ? '#cc2d52' : '#ba556a');
            pRect(c, 622, 298, 4, 546, '#f0ca76');
            pRect(c, 734, 298, 4, 546, '#f0ca76');

            // Hàng trụ hoa dọc hai bên thảm đỏ
            for (let py = 350; py <= 750; py += 100) {
                for (const px of [590, 756]) {
                    pOutlinedRect(c, px, py, 14, 20, '#fff7eb', '#b88f54');
                    pRect(c, px + 2, py - 6, 10, 8, isWedding ? '#ff4f81' : '#f497b0');
                }
            }

            // Cửa ra Khu Biệt Thự
            pOutlinedRect(c, 608, 848, 144, 42, '#78344b');
            pRect(c, 616, 854, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA PHỐ [Q / E]', 680, 874);
            c.restore();

            // Tường viền
            pRect(c, 8, 118, 14, 794, '#78344b');
            pRect(c, 1338, 118, 14, 794, '#78344b');
            pRect(c, 8, 904, 600, 14, '#78344b');
            pRect(c, 752, 904, 600, 14, '#78344b');
        },
        buildRenderables() {
            const ev = window.getActiveWeddingPalaceEvent?.();
            const isWedding = Boolean(ev);
            const list = [
                // 1. Quầy lễ tân Chị Hạnh bên trái
                {
                    sortY: 292,
                    draw: (c) => {
                        pOutlinedRect(c, 116, 226, 256, 66, '#78344b');
                        pRect(c, 122, 230, 244, 18, '#ffe9c4');
                        pRect(c, 122, 250, 244, 36, '#9c3c5a');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 11.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe599';
                        c.fillText('📋 Lễ Tân & Lịch Cưới [E]', 244, 273);
                        c.restore();
                    }
                },
                // 2. Lễ Đài Hôn Lễ trung tâm
                {
                    sortY: 296,
                    draw: (c) => {
                        pOutlinedRect(c, 468, 124, 424, 168, '#8c5338', '#e6bd6c');
                        pRect(c, 476, 132, 408, 152, '#fff5e6');
                        pRect(c, 476, 272, 408, 12, '#c83b64');
                        // Phông lụa & cổng vòm hoa hồng
                        pOutlinedRect(c, 536, 136, 288, 108, isWedding ? '#fce0e8' : '#f7e9d7', '#e0b35e');
                        for (let fx = 540; fx <= 812; fx += 20) {
                            pRect(c, fx, 134, 14, 12, (fx / 20) % 2 ? '#e84a76' : '#ffffff');
                        }
                        for (let fy = 146; fy <= 230; fy += 18) {
                            pRect(c, 534, fy, 12, 12, (fy / 18) % 2 ? '#ff85a8' : '#6ea864');
                            pRect(c, 814, fy, 12, 12, (fy / 18) % 2 ? '#ff85a8' : '#6ea864');
                        }
                        // Bánh cưới 3 tầng
                        drawWeddingCake(c, 830, 214);

                        // Vẽ Cô dâu & Chú rể trên lễ đài nếu đang có hôn lễ
                        if (ev && ev.coupleActors?.length === 2) {
                            const [a, b] = ev.coupleActors;
                            const drawFormal = (actor, px, py) => {
                                const isBride = actor.genderIndex === 1;
                                const cfg = {
                                    genderIndex: actor.genderIndex ?? 0,
                                    look: actor.look,
                                    outfitIndex: 0,
                                    outfits: [{
                                        color: isBride ? '#fff9fb' : '#242936',
                                        shadow: isBride ? '#f2c8d8' : '#141720',
                                        shorts: isBride ? '#fff0f5' : '#1c202b'
                                    }],
                                    accessoryIndex: 0,
                                    accessories: [{ type: 'none' }]
                                };
                                drawBitmapCharacter(px, py, cfg, 'down', 0, false, 1.55);
                            };
                            drawFormal(a, 626, 198);
                            drawFormal(b, 696, 198);
                            const heartBob = Math.sin(tickCount * 0.1) * 3;
                            c.save();
                            c.textAlign = 'center';
                            c.font = "bold 18px 'Chakra Petch', sans-serif";
                            c.fillStyle = '#e83b6e';
                            c.fillText('💍 ♥ 💍', 680, 174 + heartBob);
                            c.restore();
                        } else {
                            c.save();
                            c.textAlign = 'center';
                            c.font = "bold 13px 'Chakra Petch', sans-serif";
                            c.fillStyle = '#8c314e';
                            c.fillText('💐 Sân Khấu Lễ Thành Hôn 💐', 680, 192);
                            c.font = "bold 11px 'Chakra Petch', sans-serif";
                            c.fillStyle = '#7a5c4d';
                            c.fillText('Đặt gói Đại Sảnh hoặc dự cưới NPC vào ngày lễ', 680, 214);
                            c.restore();
                        }
                    }
                },
                // 3. Quầy pha chế đồ uống tiệc cưới bên phải
                {
                    sortY: 292,
                    draw: (c) => {
                        pOutlinedRect(c, 988, 226, 256, 66, '#5c3b28');
                        pRect(c, 994, 230, 244, 18, '#f5e1c0');
                        pRect(c, 994, 250, 244, 36, '#7a4d34');
                        // Ly cà phê & bình trà tiệc
                        for (let bx = 1012; bx <= 1200; bx += 38) {
                            pOutlinedRect(c, bx, 214, 16, 16, '#fff8eb', '#8c5338');
                            pRect(c, bx + 3, 217, 10, 6, '#6e3f26');
                        }
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 11.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#ffe599';
                        c.fillText(
                            ev?.type === 'NPC'
                                ? (ev.state?.catered ? '✅ Đã pha nước đãi tiệc' : '☕ Pha nước đãi tiệc [E]')
                                : '☕ Quầy Bar Cà Phê Tiệc [E]',
                            1116, 273
                        );
                        c.restore();
                    }
                },
                // 4. Bàn thùng tiền mừng cưới gần lối vào
                {
                    sortY: 774,
                    draw: (c) => {
                        pOutlinedRect(c, 462, 710, 112, 64, '#78344b');
                        pRect(c, 468, 716, 100, 52, '#fff0e4');
                        // Hộp tim tiền mừng đỏ
                        pOutlinedRect(c, 496, 722, 44, 30, '#c82b4c', '#f0c368');
                        pRect(c, 506, 728, 24, 4, '#ffe599');
                        c.save();
                        c.textAlign = 'center';
                        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
                        c.fillStyle = '#8c2344';
                        c.fillText(
                            ev?.type === 'NPC'
                                ? (ev.state?.giftGiven ? '✅ Đã mừng cưới' : '💌 Bỏ phong bì [E]')
                                : '💌 Thùng Mừng Cưới',
                            518, 764
                        );
                        c.restore();
                    }
                }
            ];

            // 5. 6 bàn tiệc tròn
            BANQUET_TABLES.forEach((t) => {
                list.push({ sortY: t.cy + 36, draw: (c) => drawBanquetTable(c, t.cx, t.cy, isWedding) });
            });

            // 6. Khách mời NPC ngồi dự tiệc (càng thân nhiều người, sảnh càng đông!)
            if (ev && Array.isArray(ev.guests)) {
                ev.guests.slice(0, WEDDING_GUEST_SEATS.length).forEach((guest, idx) => {
                    const seat = WEDDING_GUEST_SEATS[idx];
                    list.push({
                        sortY: seat.y + 42,
                        draw: (c) => {
                            const cfg = {
                                genderIndex: guest.genderIndex ?? 0,
                                look: guest.look,
                                outfitIndex: 0,
                                outfits: [{ color: guest.shirt || '#5c7c99', shadow: guest.shadow || '#3a5268', shorts: guest.shorts || '#2c3038' }],
                                accessoryIndex: 0,
                                accessories: [{ type: guest.accessory || 'none' }]
                            };
                            drawBitmapCharacter(seat.x, seat.y, cfg, seat.dir, 0, false, 1.35, true);
                            c.save();
                            c.textAlign = 'center';
                            c.font = "bold 10px 'Chakra Petch', sans-serif";
                            const nw = Math.max(48, c.measureText(guest.name).width + 10);
                            pOutlinedRect(c, seat.x + 18 - nw / 2, seat.y - 16, nw, 15, 'rgba(255,246,230,0.92)', '#8c5338');
                            c.fillStyle = PAL.OUTLINE;
                            c.fillText(guest.name, seat.x + 18, seat.y - 5);
                            c.restore();
                        }
                    });
                });
            }

            return list;
        },
        drawLighting(c) {
            D.drawWarmLampPool(c, 680, 220, 260, 145);
            D.drawWarmLampPool(c, 240, 480, 175, 130);
            D.drawWarmLampPool(c, 1120, 480, 175, 130);
            // Cánh hoa hồng bay lung linh trong ngày cưới
            const ev = window.getActiveWeddingPalaceEvent?.();
            if (ev) {
                for (let i = 0; i < 26; i++) {
                    const px = (i * 97 + tickCount * (0.45 + (i % 3) * 0.18)) % 1320 + 20;
                    const py = (i * 63 + tickCount * (0.55 + (i % 4) * 0.15)) % 820 + 70;
                    const col = i % 3 === 0 ? '#ff6f9c' : (i % 3 === 1 ? '#ffe082' : '#ffffff');
                    pRect(c, Math.round(px), Math.round(py), 5, 4, col);
                }
            }
        },
        getInteractables() {
            const ev = window.getActiveWeddingPalaceEvent?.();
            const items = [
                {
                    id: 'wedding_reception', type: 'SHOP_COUNTER', x: 244, y: 312, radius: 122,
                    clickRect: { x: 116, y: 170, w: 256, h: 125 },
                    hintX: 244, hintY: 156, hint: '📋 Chị Hạnh [E]',
                    label: '📋 Quầy Chị Hạnh · Nhấn [E] xem tiến độ tình cảm NPC, lịch cưới & đặt tiệc cưới',
                    action: () => window.openWeddingPlannerModal?.()
                },
                {
                    id: 'wedding_stage', type: 'SHOP_PROP', x: 680, y: 314, radius: 135,
                    clickRect: { x: 468, y: 124, w: 424, h: 170 },
                    hintX: 680, hintY: 114,
                    hint: ev?.type === 'PLAYER' ? '💍 Cử hành hôn lễ [E]' : (ev?.type === 'NPC' ? '💐 Chúc phúc [E]' : '💐 Lễ đài [E]'),
                    label: ev?.type === 'PLAYER'
                        ? '💍 Lễ Đài Hôn Lễ · Nhấn [E] cử hành hôn lễ cùng bạn đời trước đông đủ khách mời!'
                        : (ev?.type === 'NPC'
                            ? `💐 Lễ Đài ${ev.coupleTitle} · Nhấn [E] chúc phúc & xem nghi thức tung hoa!`
                            : '💐 Sân Khấu Tiệc Cưới Hoa Hồng · Nơi diễn ra các hôn lễ sang trọng của Sài Gòn'),
                    action: () => window.handleWeddingPalaceStageAction?.()
                },
                {
                    id: 'wedding_catering', type: 'SHOP_PROP', x: 1116, y: 312, radius: 122,
                    clickRect: { x: 988, y: 170, w: 256, h: 125 },
                    hintX: 1116, hintY: 156,
                    hint: ev?.type === 'NPC' ? '☕ Pha tiệc [E]' : '☕ Quầy Bar [E]',
                    label: ev?.type === 'NPC'
                        ? '☕ Quầy Đồ Uống Tiệc Cưới · Nhấn [E] nhận kèo pha cà phê/trà đãi khách tiệc cưới (+Thưởng lớn!)'
                        : '☕ Quầy Bar Tiệc Cưới · Vào ngày cưới NPC, bạn có thể nhận kèo pha chế đãi tiệc kiếm thưởng lớn!',
                    action: () => window.handleWeddingPalaceCateringAction?.()
                },
                {
                    id: 'wedding_gift_box', type: 'SHOP_PROP', x: 518, y: 786, radius: 105,
                    clickRect: { x: 462, y: 710, w: 112, h: 64 },
                    hintX: 518, hintY: 696,
                    hint: ev?.type === 'NPC' ? '💌 Mừng cưới [E]' : '💌 Thùng mừng [E]',
                    label: ev?.type === 'NPC'
                        ? `💌 Thùng Tiền Mừng · Nhấn [E] bỏ phong bì 500.000đ mừng cưới ${ev.coupleTitle} (+60 Thân thiết cả 2 & +6 Tiếng tăm!)`
                        : '💌 Bàn Đón Khách & Thùng Tiền Mừng Cưới',
                    action: () => window.handleWeddingPalaceGiftAction?.()
                }
            ];
            return items;
        }
    });
})();
