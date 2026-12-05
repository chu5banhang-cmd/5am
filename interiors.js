// interiors.js - Engine Nội Thất Rộng Rãi (Chuẩn Stardew Valley) cho 5AM
// Hỗ trợ Camera trượt mượt theo nhân vật, Y-Sorting 2.5D, NPC chủ tiệm, tương tác đồ vật [E] & Click chuột.
// Đợt 1: Engine Nội Thất + Tiệm May (1360x920) + Nhà Của Mình Hẻm 54 (1280x860) + Gương/Tủ Quần Áo.

(function () {
    'use strict';

    // =========================================================================
    // 1. TRẠNG THÁI CAMERA NỘI THẤT & TỦ ĐỒ / GƯƠNG THỬ ĐỒ
    // =========================================================================
    const indoorCamera = { x: 0, y: 0 };
    const CAMERA_MARGINS = { left: 56, right: 56, top: 82, bottom: 54 };

    let wardrobeState = {
        open: false,
        mode: 'home', // 'home' | 'tailor_mirror'
        previewDirIndex: 0,
        dirs: ['down', 'right', 'up', 'left'],
        previewOutfit: null, // nếu đang thử đồ mẫu của Tiệm May trước gương
        scrollOffset: 0
    };

    let activeShopGreet = { text: '', timer: 0, x: 0, y: 0 };
    let playerDanceTimer = 0;

    function triggerPlayerDance(duration = 260) {
        playerDanceTimer = duration;
    }

    function setShopBubble(text, x, y, duration = 220) {
        activeShopGreet = { text, timer: duration, x, y };
    }

    function updateIndoorCamera(roomW, roomH, instant = false) {
        const vw = canvas.width;
        const vh = canvas.height;
        const totalW = roomW + CAMERA_MARGINS.left + CAMERA_MARGINS.right;
        const totalH = roomH + CAMERA_MARGINS.top + CAMERA_MARGINS.bottom;

        let targetX;
        if (totalW <= vw) {
            targetX = (roomW - vw) / 2;
        } else {
            const minX = -CAMERA_MARGINS.left;
            const maxX = roomW + CAMERA_MARGINS.right - vw;
            targetX = Math.max(minX, Math.min(maxX, player.x + 18 - vw / 2));
        }

        let targetY;
        if (totalH <= vh) {
            targetY = (roomH - vh) / 2;
        } else {
            const minY = -CAMERA_MARGINS.top;
            const maxY = roomH + CAMERA_MARGINS.bottom - vh;
            targetY = Math.max(minY, Math.min(maxY, player.y + 24 - vh / 2));
        }

        if (instant) {
            indoorCamera.x = targetX;
            indoorCamera.y = targetY;
        } else {
            indoorCamera.x += (targetX - indoorCamera.x) * 0.16;
            indoorCamera.y += (targetY - indoorCamera.y) * 0.16;
        }
    }

    // =========================================================================
    // 2. HÀM VẼ PIXEL ART NỘI THẤT DÙNG CHUNG (KHÔNG DÙNG EMOJI LÀM ĐỒ ĐẠC)
    // =========================================================================
    function drawWoodPlankFloor(c, x, y, w, h, col1, col2, seamCol) {
        pRect(c, x, y, w, h, col1);
        const plankH = 22;
        for (let py = y; py < y + h; py += plankH) {
            const rowIdx = Math.floor((py - y) / plankH);
            const rowH = Math.min(plankH, y + h - py);
            if (rowIdx % 2 === 1) {
                pRect(c, x, py, w, rowH, col2);
            }
            pRect(c, x, py, w, 1, seamCol);
            const offset = (rowIdx % 3) * 38;
            for (let px = x + offset; px < x + w; px += 96) {
                if (px > x && px < x + w - 2) {
                    pRect(c, px, py + 1, 1, rowH - 1, seamCol);
                }
            }
        }
    }

    function drawSaigonBongTileFloor(c, x, y, w, h) {
        const size = 36;
        for (let ty = y; ty < y + h; ty += size) {
            for (let tx = x; tx < x + w; tx += size) {
                const tw = Math.min(size, x + w - tx);
                const th = Math.min(size, y + h - ty);
                const alt = ((Math.floor((tx - x) / size) + Math.floor((ty - y) / size)) % 2) === 0;
                pRect(c, tx, ty, tw, th, alt ? '#ead6b8' : '#dcc39e');
                pRect(c, tx, ty, tw, 1, 'rgba(110,78,52,0.22)');
                pRect(c, tx, ty, 1, th, 'rgba(110,78,52,0.22)');
                if (tw >= 28 && th >= 28) {
                    const accent = alt ? '#b85038' : '#53735a';
                    pRect(c, tx + 13, ty + 13, 10, 10, accent);
                    pRect(c, tx + 16, ty + 16, 4, 4, '#f3e5cc');
                    pRect(c, tx + 17, ty + 6, 2, 5, accent);
                    pRect(c, tx + 17, ty + 25, 2, 5, accent);
                    pRect(c, tx + 6, ty + 17, 5, 2, accent);
                    pRect(c, tx + 25, ty + 17, 5, 2, accent);
                }
            }
        }
    }

    function drawCheckerTileFloor(c, x, y, w, h, col1, col2) {
        const s = 28;
        for (let ty = y; ty < y + h; ty += s) {
            for (let tx = x; tx < x + w; tx += s) {
                const tw = Math.min(s, x + w - tx);
                const th = Math.min(s, y + h - ty);
                const alt = ((Math.floor((tx - x) / s) + Math.floor((ty - y) / s)) % 2) === 0;
                pRect(c, tx, ty, tw, th, alt ? col1 : col2);
                pRect(c, tx, ty, tw, 1, 'rgba(43,29,22,0.10)');
                pRect(c, tx, ty, 1, th, 'rgba(43,29,22,0.10)');
            }
        }
    }

    function drawOrnateRug(c, x, y, w, h, borderCol, innerCol, patternCol) {
        // Tua rua hai bên thảm
        for (let fy = y + 6; fy < y + h - 4; fy += 8) {
            pRect(c, x - 5, fy, 5, 3, '#e7d5b2');
            pRect(c, x + w, fy, 5, 3, '#e7d5b2');
        }
        pOutlinedRect(c, x, y, w, h, borderCol);
        pRect(c, x + 8, y + 8, w - 16, h - 16, innerCol);
        pOutlinedRect(c, x + 14, y + 14, w - 28, h - 28, innerCol, patternCol);
        // Hoa văn hình thoi trung tâm
        const cx = x + Math.floor(w / 2);
        const cy = y + Math.floor(h / 2);
        pRect(c, cx - 22, cy - 8, 44, 16, patternCol);
        pRect(c, cx - 12, cy - 16, 24, 32, patternCol);
        pRect(c, cx - 10, cy - 6, 20, 12, borderCol);
    }

    function drawIndoorWindow(c, x, y, w, h, frameCol = '#6e4736') {
        const hr = playerStats.hour;
        const isNight = hr >= 18.5 || hr < 5.5;
        const isSunset = hr >= 16.5 && hr < 18.5;
        const skyTop = isNight ? '#1b2640' : isSunset ? '#e08955' : '#8fd0e6';
        const skyBot = isNight ? '#2c3d63' : isSunset ? '#f2c179' : '#d2eff7';

        pRect(c, x + 3, y + 5, w, h, 'rgba(0,0,0,0.18)');
        pOutlinedRect(c, x, y, w, h, frameCol);
        pRect(c, x + 5, y + 5, w - 10, Math.floor((h - 10) * 0.55), skyTop);
        pRect(c, x + 5, y + 5 + Math.floor((h - 10) * 0.55), w - 10, Math.ceil((h - 10) * 0.45), skyBot);
        if (isNight) {
            pRect(c, x + 12, y + 12, 3, 3, '#fff3b0');
            pRect(c, x + w - 18, y + 18, 2, 2, '#fff3b0');
            pRect(c, x + Math.floor(w / 2) + 8, y + 10, 4, 4, '#ffe082');
        } else {
            // Bóng cây xanh mờ ngoài cửa sổ + vệt sáng kính
            pRect(c, x + 7, y + h - 18, w - 14, 11, isSunset ? '#5e7047' : '#659c54');
            pRect(c, x + 10, y + 9, 10, 16, 'rgba(255,255,255,0.42)');
        }
        // Thanh chia ô cửa
        pRect(c, x + Math.floor(w / 2) - 2, y + 4, 4, h - 8, frameCol);
        pRect(c, x + 4, y + Math.floor(h / 2) - 2, w - 8, 4, frameCol);
        // Bậu cửa sổ gỗ nhô ra
        pOutlinedRect(c, x - 5, y + h - 2, w + 10, 8, '#8d5b3e');
    }

    function drawWindowSunShaft(c, wx, wy, ww, shaftH) {
        const hr = playerStats.hour;
        if (hr >= 18.5 || hr < 5.5) return;
        const isSunset = hr >= 16.5;
        c.save();
        c.globalAlpha = isSunset ? 0.13 : 0.11;
        c.fillStyle = isSunset ? '#ffb35c' : '#fff7d1';
        c.beginPath();
        c.moveTo(wx + 4, wy + 58);
        c.lineTo(wx + ww - 4, wy + 58);
        c.lineTo(wx + ww + 28, wy + 58 + shaftH);
        c.lineTo(wx - 16, wy + 58 + shaftH);
        c.closePath();
        c.fill();
        c.restore();
    }

    function drawWarmLampPool(c, cx, cy, rx, ry) {
        const hr = playerStats.hour;
        const alpha = hr >= 18.0 ? 0.20 : hr >= 16.5 ? 0.12 : 0.06;
        c.save();
        c.globalAlpha = alpha;
        c.fillStyle = '#ffd573';
        c.beginPath();
        c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = alpha * 0.65;
        c.fillStyle = '#fff3c4';
        c.beginPath();
        c.ellipse(cx, cy, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
    }

    function drawPartitionWall(c, x, y, w, h, topCol = '#7a4e37', bodyCol = '#d8bfa0') {
        pRect(c, x + 3, y + h - 4, w, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, w, h, bodyCol);
        pOutlinedRect(c, x, y, w, 16, topCol);
        pRect(c, x + 4, y + 4, w - 8, 4, '#a67554');
        pRect(c, x + 2, y + h - 10, w - 4, 8, '#6e4736');
    }

    function drawFloorLamp(c, x, y) {
        pRect(c, x - 6, y + 26, 28, 8, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y + 22, 16, 8, '#5d4037');
        pRect(c, x + 6, y - 16, 4, 40, '#795548');
        pOutlinedRect(c, x - 6, y - 34, 28, 20, '#f4d18b', '#5d4037');
        pRect(c, x - 2, y - 30, 20, 12, '#fff0c2');
        pRect(c, x + 2, y - 16, 12, 4, '#ffd54f');
    }

    function drawInteractiveHintBadge(c, x, y, text) {
        const bob = Math.sin(tickCount * 0.14) * 3;
        c.save();
        c.font = "bold 11.5px 'Chakra Petch', sans-serif";
        const w = Math.max(72, c.measureText(text).width + 18);
        const bx = Math.round(x - w / 2);
        const by = Math.round(y + bob);
        pRect(c, bx + 2, by + 3, w, 22, 'rgba(0,0,0,0.32)');
        pOutlinedRect(c, bx, by, w, 22, '#f0b643');
        c.textAlign = 'center';
        c.fillStyle = PAL.OUTLINE;
        c.fillText(text, Math.round(x), by + 15);
        c.restore();
    }

    function drawSpeechBubbleWorld(c, x, y, text) {
        c.save();
        c.font = "bold 11.5px 'Chakra Petch', sans-serif";
        const pad = 16;
        const w = Math.min(260, Math.max(100, c.measureText(text).width + pad * 2));
        const bx = Math.round(x - w / 2);
        const by = Math.round(y - 36);
        pRect(c, bx + 2, by + 3, w, 26, 'rgba(0,0,0,0.28)');
        pOutlinedRect(c, bx, by, w, 26, '#fff8e7');
        // Đuôi bong bóng
        pRect(c, Math.round(x) - 4, by + 24, 8, 5, '#fff8e7');
        pRect(c, Math.round(x) - 2, by + 28, 4, 3, PAL.OUTLINE);
        c.textAlign = 'center';
        c.fillStyle = PAL.OUTLINE;
        c.fillText(text, Math.round(x), by + 17, w - 14);
        c.restore();
    }

    function computeActionPose(baseX, baseY, baseDir, action, phase = 0, opts = {}) {
        const t = performance.now() * 0.001;
        const p = phase || 0;
        let x = baseX;
        let y = baseY;
        let dir = baseDir || 'down';
        let animFrame = 0;
        let isMoving = false;
        let bob = 0;
        let emote = null;
        let emoteY = 0;
        let prop = null;

        if (action === 'dance') {
            const rangeX = opts.rangeX || 26;
            const wave = Math.sin(t * 2.1 + p);
            const vel = Math.cos(t * 2.1 + p);
            x = baseX + Math.round(wave * rangeX);
            y = baseY + Math.round(Math.sin(t * 4.2 + p) * 6);
            bob = Math.round(Math.abs(Math.sin(t * 5.6 + p)) * 6);
            isMoving = true;
            animFrame = Math.floor(t * 7.5 + p * 2) % 4;
            if (Math.abs(wave) < 0.35) dir = 'down';
            else dir = vel >= 0 ? 'right' : 'left';
            const cycle = (t * 0.9 + p) % 3.2;
            if (cycle < 1.1) {
                const syms = ['♪', '♫', '✨', '🔥'];
                emote = syms[Math.floor((t * 0.5 + p * 3)) % syms.length];
                emoteY = Math.round(cycle * 14);
            }
        } else if (action === 'dj') {
            const wave = Math.sin(t * 2.6 + p);
            x = baseX + Math.round(wave * 15);
            bob = Math.round(Math.abs(Math.sin(t * 6.8 + p)) * 5);
            dir = Math.abs(wave) < 0.45 ? 'down' : (wave > 0 ? 'right' : 'left');
            isMoving = true;
            animFrame = (Math.floor(t * 8) % 2) ? 1 : 3;
            const cycle = (t * 1.4 + p) % 2.0;
            emote = cycle < 1.0 ? '🎧 ♪' : '♫ 🔥';
            emoteY = Math.round((cycle % 1.0) * 14);
        } else if (action === 'sing') {
            const sway = Math.sin(t * 1.5 + p);
            x = baseX + Math.round(sway * 10);
            bob = Math.round(Math.abs(Math.sin(t * 3.0 + p)) * 3);
            dir = sway > 0.65 ? 'right' : sway < -0.65 ? 'left' : 'down';
            isMoving = false;
            const cycle = (t * 1.1 + p) % 2.4;
            emote = cycle < 1.2 ? '♪ ♫' : '♬ ♪';
            emoteY = Math.round((cycle % 1.2) * 14);
        } else if (action === 'bartend') {
            const patrol = opts.patrolRange || 74;
            const cyc = (t * 0.55 + p) % 4.0;
            if (cyc < 1.2) {
                // Đi sang phải dọc quầy bar
                const frac = cyc / 1.2;
                x = baseX + Math.round((-0.5 + frac) * patrol * 2);
                dir = 'right';
                isMoving = true;
                animFrame = Math.floor(t * 6.5) % 4;
            } else if (cyc < 2.1) {
                // Dừng lại lắc bình shaker pha cocktail!
                x = baseX + Math.round(patrol);
                dir = 'down';
                bob = Math.round(Math.abs(Math.sin(t * 14)) * 3);
                prop = 'shaker';
                emote = '🍸 ✨';
                emoteY = Math.round(((cyc - 1.2) / 0.9) * 12);
            } else if (cyc < 3.3) {
                // Đi sang trái dọc quầy bar
                const frac = (cyc - 2.1) / 1.2;
                x = baseX + Math.round((0.5 - frac) * patrol * 2);
                dir = 'left';
                isMoving = true;
                animFrame = Math.floor(t * 6.5) % 4;
            } else {
                // Dừng bên trái lắc shaker tiếp!
                x = baseX - Math.round(patrol);
                dir = 'down';
                bob = Math.round(Math.abs(Math.sin(t * 14)) * 3);
                prop = 'shaker';
                emote = '🍹';
                emoteY = Math.round(((cyc - 3.3) / 0.7) * 12);
            }
        } else if (action === 'clink') {
            const cyc = (t * 0.65 + p) % 3.6;
            bob = Math.sin(t * 3.2 + p) > 0.4 ? 2 : 0;
            dir = cyc < 1.2 ? 'down' : cyc < 2.4 ? (opts.talkDir || 'right') : 'down';
            if (cyc > 2.4) {
                prop = 'drink';
                emote = opts.drinkIcon || '🥂';
                emoteY = Math.round(((cyc - 2.4) / 1.2) * 12);
            }
        } else if (action === 'piano') {
            x = baseX + Math.round(Math.sin(t * 2.2 + p) * 4);
            bob = Math.round(Math.abs(Math.sin(t * 4.4 + p)) * 2);
            dir = 'up';
            const cycle = (t * 1.2 + p) % 2.0;
            emote = cycle < 1.0 ? '🎼 ♪' : '♫';
            emoteY = Math.round((cycle % 1.0) * 14);
        } else if (action === 'applaud') {
            const cyc = (t * 0.8 + p) % 3.4;
            bob = cyc < 1.3 ? Math.round(Math.abs(Math.sin(t * 10)) * 2) : 0;
            if (cyc < 1.3) {
                emote = '👏';
                emoteY = Math.round((cyc / 1.3) * 10);
            }
        }

        return { x, y, dir, animFrame, isMoving, bob, emote, emoteY, prop };
    }

    function drawActionPropAndEmote(c, drawX, drawY, pose) {
        if (pose.prop === 'shaker') {
            const shakeY = Math.round(Math.sin(performance.now() * 0.035) * 4);
            pOutlinedRect(c, drawX + 26, drawY + 12 + shakeY, 9, 14, '#cfd8dc', '#37474f');
            pRect(c, drawX + 28, drawY + 9 + shakeY, 5, 4, '#eceff1');
        } else if (pose.prop === 'drink') {
            const liftY = Math.round(Math.sin(performance.now() * 0.012) * 3);
            pOutlinedRect(c, drawX + 27, drawY + 14 - liftY, 8, 11, '#f0c343', '#5d4037');
            pRect(c, drawX + 28, drawY + 13 - liftY, 6, 3, '#ffffff');
        }
        if (pose.emote) {
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText(pose.emote, Math.round(drawX + 18), Math.round(drawY - 22 - pose.emoteY));
            c.restore();
        }
    }

    function drawShopkeeperNPC(c, npc, playerX, playerY) {
        let drawX = npc.x;
        let drawY = npc.y;
        let dir = npc.defaultDir || 'down';
        let animFrame = npc.working ? (Math.floor(tickCount / 18) % 2) : 0;
        let isMoving = Boolean(npc.working);
        let pose = null;

        if (npc.action) {
            pose = computeActionPose(npc.x, npc.y, npc.defaultDir, npc.action, npc.phase || 0, npc);
            drawX = pose.x;
            drawY = pose.y - pose.bob;
            dir = pose.dir;
            animFrame = pose.animFrame;
            isMoving = pose.isMoving;
        } else {
            const dx = (playerX + 18) - (npc.x + 18);
            const dy = (playerY + 24) - (npc.y + 24);
            const dist = Math.hypot(dx, dy);
            if (dist < 165) {
                if (Math.abs(dx) > Math.abs(dy) * 1.15) dir = dx > 0 ? 'right' : 'left';
                else dir = dy >= 0 ? 'down' : 'up';
            }
            const idleBob = Math.sin(tickCount * 0.08 + (npc.phase || 0)) > 0.72 ? 1 : 0;
            drawY = npc.y - idleBob;
        }

        drawBitmapCharacter(
            drawX,
            drawY,
            {
                genderIndex: npc.genderIndex || 0,
                look: npc.look,
                outfitIndex: 0,
                outfits: [{ color: npc.shirt, shadow: npc.shadow, shorts: npc.shorts }],
                accessoryIndex: 0,
                accessories: [{ type: npc.accessory || 'none' }]
            },
            dir,
            animFrame,
            isMoving,
            1.45,
            Boolean(npc.isSeated)
        );
        if (pose) drawActionPropAndEmote(c, drawX, drawY, pose);

        // Nhãn tên nhỏ gọn trên đầu chủ tiệm / nghệ sĩ
        if (npc.name) {
            c.save();
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            const tw = c.measureText(npc.name).width + 12;
            pRect(c, Math.round(drawX + 18 - tw / 2), Math.round(drawY - 18), Math.round(tw), 16, 'rgba(43,29,22,0.78)');
            c.textAlign = 'center';
            c.fillStyle = '#ffe099';
            c.fillText(npc.name, Math.round(drawX + 18), Math.round(drawY - 6));
            c.restore();
        }
    }

    // =========================================================================
    // 3. BẢN ĐỒ CHI TIẾT #1: 🧵 TIỆM MAY SÀI GÒN (1360 x 920)
    // =========================================================================
    const TAILOR_W = 1360;
    const TAILOR_H = 920;

    function drawFabricBoltRackHorizontal(c, x, y, w, h, colors) {
        pRect(c, x + 3, y + h - 4, w, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, w, h, '#6d4732');
        pRect(c, x + 4, y + 4, w - 8, h - 8, '#4e3121');
        // 3 tầng kệ ngang
        const shelfYs = [y + 6, y + Math.floor(h * 0.36), y + Math.floor(h * 0.67)];
        const boltH = Math.floor((h - 20) / 3) - 2;
        shelfYs.forEach((sy, rowIdx) => {
            pRect(c, x + 4, sy + boltH, w - 8, 4, '#9c6b43');
            let bx = x + 8;
            let ci = rowIdx * 4;
            while (bx + 26 < x + w - 6) {
                const col = colors[ci % colors.length];
                const bw = 22 + ((ci * 7) % 10);
                pOutlinedRect(c, bx, sy + 2, bw, boltH - 2, col);
                // Sọc ánh sáng tròn trên cuộn vải
                pRect(c, bx + 3, sy + 4, bw - 6, 3, 'rgba(255,255,255,0.32)');
                pRect(c, bx + 3, sy + boltH - 5, bw - 6, 2, 'rgba(0,0,0,0.22)');
                bx += bw + 4;
                ci++;
            }
        });
    }

    function drawFabricBoltRackVertical(c, x, y, w, h, colors) {
        pRect(c, x + 4, y + 6, w, h, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, w, h, '#6d4732');
        pRect(c, x + 4, y + 4, w - 8, h - 8, '#4e3121');
        let by = y + 8;
        let idx = 0;
        while (by + 20 < y + h - 6) {
            const col = colors[idx % colors.length];
            pOutlinedRect(c, x + 7, by, w - 14, 15, col);
            pRect(c, x + 10, by + 3, w - 20, 3, 'rgba(255,255,255,0.34)');
            pRect(c, x + 7, by + 16, w - 14, 3, '#9c6b43');
            by += 22;
            idx++;
        }
    }

    function drawCuttingTable(c, x, y, w, h) {
        pRect(c, x + 5, y + h - 4, w, 12, 'rgba(0,0,0,0.24)');
        // Chân bàn gỗ
        pOutlinedRect(c, x + 8, y + h - 24, 12, 24, '#5a3a28');
        pOutlinedRect(c, x + w - 20, y + h - 24, 12, 24, '#5a3a28');
        // Mặt bàn gỗ dài
        pOutlinedRect(c, x, y, w, h - 14, '#b88352');
        pRect(c, x + 4, y + 4, w - 8, h - 26, '#d19e6b');
        pRect(c, x + 4, y + h - 22, w - 8, 6, '#8f5d38');
        // Tấm vải xanh chàm đang trải & phấn vẽ đường cắt cổ áo
        pOutlinedRect(c, x + 18, y + 12, 108, 46, '#526a91');
        pRect(c, x + 22, y + 16, 100, 38, '#617ba6');
        // Đường phấn trắng nét đứt
        for (let dx = 0; dx < 72; dx += 8) {
            pRect(c, x + 32 + dx, y + 24, 4, 2, '#f7f1e1');
            pRect(c, x + 32 + dx, y + 46, 4, 2, '#f7f1e1');
        }
        pRect(c, x + 32, y + 26, 2, 20, '#f7f1e1');
        pRect(c, x + 100, y + 26, 2, 20, '#f7f1e1');
        // Thước gỗ chữ L & Kéo thợ may thép sáng
        pOutlinedRect(c, x + 136, y + 14, 48, 8, '#f0c368');
        pOutlinedRect(c, x + 136, y + 14, 8, 40, '#f0c368');
        // Cây kéo Pixel Art
        pRect(c, x + 156, y + 32, 22, 3, '#cfd8dc');
        pRect(c, x + 158, y + 37, 20, 3, '#b0bec5');
        pOutlinedRect(c, x + 174, y + 29, 8, 6, '#37474f');
        pOutlinedRect(c, x + 174, y + 36, 8, 6, '#37474f');
        // 2 ống chỉ màu đỏ & vàng
        pOutlinedRect(c, x + 152, y + 46, 10, 12, '#c84b31');
        pOutlinedRect(c, x + 168, y + 46, 10, 12, '#e5a93c');
    }

    function drawVintageSewingMachine(c, x, y, clothCol = '#64805c', active = false) {
        pRect(c, x + 4, y + 50, 82, 10, 'rgba(0,0,0,0.22)');
        // Chân sắt đúc đạp chân cổ điển
        pOutlinedRect(c, x + 6, y + 30, 10, 26, '#2f3438');
        pOutlinedRect(c, x + 72, y + 30, 10, 26, '#2f3438');
        pRect(c, x + 16, y + 44, 56, 4, '#2f3438');
        pOutlinedRect(c, x + 34, y + 46, 20, 8, '#454c52'); // bàn đạp
        // Mặt bàn gỗ
        pOutlinedRect(c, x, y + 16, 88, 22, '#9c683d');
        pRect(c, x + 4, y + 19, 80, 14, '#bd8758');
        // Mảnh vải đang chạy dưới kim
        pOutlinedRect(c, x + 10, y + 21, 32, 12, clothCol);
        // Thân máy may cổ điển màu đen bóng viền vàng đồng
        pOutlinedRect(c, x + 26, y + 2, 46, 10, '#1e2226');
        pOutlinedRect(c, x + 56, y + 4, 16, 22, '#1e2226');
        pRect(c, x + 28, y + 10, 6, 12, '#37474f'); // trụ kim
        const needleY = active && (Math.floor(tickCount / 6) % 2 === 0) ? 2 : 0;
        pRect(c, x + 30, y + 20 + needleY, 2, 5, '#eceff1'); // kim may nhấp nhô
        pRect(c, x + 36, y + 5, 18, 2, '#e0b354'); // chữ mạ vàng
        pOutlinedRect(c, x + 70, y + 6, 8, 12, '#546e7a'); // bánh đà tay quay
        pOutlinedRect(c, x + 58, y - 4, 6, 7, '#d9534f'); // cuộn chỉ trên máy
    }

    function drawMannequinDisplay(c, x, y, outfitSpec, labelText, isOrdered, isReady) {
        // Bục gỗ tròn/bát giác
        pRect(c, x + 4, y + 66, 62, 10, 'rgba(0,0,0,0.26)');
        pOutlinedRect(c, x, y + 52, 68, 20, '#8c5a37');
        pRect(c, x + 5, y + 55, 58, 10, '#b88252');
        // Chân trụ ma-nơ-canh
        pRect(c, x + 32, y + 36, 4, 22, '#4a3222');
        pRect(c, x + 22, y + 54, 24, 4, '#4a3222');
        // Thân ma-nơ-canh mặc mẫu áo chuẩn màu
        pOutlinedRect(c, x + 28, y + 2, 12, 10, '#d8b790'); // đầu gỗ
        pRect(c, x + 31, y + 11, 6, 4, '#a6825c'); // cổ
        // Vai & tay áo
        pOutlinedRect(c, x + 14, y + 15, 40, 26, outfitSpec.color);
        pRect(c, x + 16, y + 17, 10, 22, outfitSpec.shadow);
        pRect(c, x + 42, y + 17, 10, 22, outfitSpec.shadow);
        // Chi tiết theo kiểu cắt (sơ mi / áo khoác / tạp dề)
        if (outfitSpec.cut === 'shirt') {
            pRect(c, x + 32, y + 16, 4, 23, '#f3e7d3'); // hàng nút
            pRect(c, x + 26, y + 15, 16, 4, '#f3e7d3'); // cổ sơ mi
        } else if (outfitSpec.cut === 'jacket') {
            pRect(c, x + 30, y + 16, 8, 23, '#2f3a2e'); // vạt áo khoác
            pRect(c, x + 20, y + 28, 8, 6, outfitSpec.shadow); // túi áo
            pRect(c, x + 40, y + 28, 8, 6, outfitSpec.shadow);
        } else {
            // Tạp dề chủ quán
            pRect(c, x + 22, y + 16, 24, 22, '#63432e');
            pRect(c, x + 25, y + 24, 18, 12, '#d1986a');
        }
        // Quần mẫu nhỏ treo bên dưới
        pOutlinedRect(c, x + 20, y + 39, 28, 12, outfitSpec.shorts);

        // Bảng tên mẫu nhỏ ở chân bục
        c.save();
        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
        const tag = isReady ? '✨ ĐÃ MAY XONG!' : isOrdered ? '🧵 Đang may...' : labelText;
        const tw = Math.max(74, c.measureText(tag).width + 12);
        pOutlinedRect(c, Math.round(x + 34 - tw / 2), y + 73, Math.round(tw), 18, isReady ? '#b6e2a1' : '#fff3d6');
        c.textAlign = 'center';
        c.fillStyle = PAL.OUTLINE;
        c.fillText(tag, x + 34, y + 86);
        c.restore();
    }

    function drawFittingBooth(c, x, y, curtainCol, curtainDark) {
        // Vách gỗ hai bên & khung rèm
        pOutlinedRect(c, x, y, 118, 116, '#704a34');
        pRect(c, x + 6, y + 6, 106, 104, '#e9dcc7');
        // Gương nhỏ & móc áo bên trong buồng
        pOutlinedRect(c, x + 38, y + 14, 42, 46, '#9fc2c9', '#5d4037');
        pRect(c, x + 43, y + 19, 8, 24, 'rgba(255,255,255,0.45)');
        pOutlinedRect(c, x + 88, y + 66, 18, 18, '#a6754b'); // ghế đẩu
        // Thanh treo rèm đồng
        pRect(c, x - 2, y + 4, 122, 5, '#d9ad5b');
        // Rèm kéo vén sang hai bên
        pOutlinedRect(c, x + 4, y + 8, 28, 98, curtainCol);
        pRect(c, x + 12, y + 10, 6, 94, curtainDark);
        pRect(c, x + 22, y + 10, 4, 94, curtainDark);
        pOutlinedRect(c, x + 86, y + 8, 28, 98, curtainCol);
        pRect(c, x + 94, y + 10, 6, 94, curtainDark);
        pRect(c, x + 104, y + 10, 4, 94, curtainDark);
    }

    function drawFullLengthMirror(c, x, y, playerX, playerY) {
        pRect(c, x + 6, y + 104, 72, 12, 'rgba(0,0,0,0.22)');
        // Khung gương gỗ chạm cổ điển
        pOutlinedRect(c, x, y, 76, 110, '#6e4736');
        pOutlinedRect(c, x + 6, y + 6, 64, 98, '#b9d9de', '#3d281e');
        // Ánh phản xạ chéo
        pRect(c, x + 12, y + 12, 10, 52, 'rgba(255,255,255,0.34)');
        pRect(c, x + 26, y + 18, 5, 34, 'rgba(255,255,255,0.22)');
        // Nếu người chơi đứng trước gương -> vẽ hình phản chiếu mờ của nhân vật bên trong gương!
        const dist = Math.hypot((playerX + 18) - (x - 10), (playerY + 24) - (y + 62));
        if (dist < 130) {
            c.save();
            c.beginPath();
            c.rect(x + 8, y + 8, 60, 94);
            c.clip();
            c.globalAlpha = 0.72;
            const mirrorDir = player.dir === 'right' ? 'left' : player.dir === 'left' ? 'right' : player.dir;
            drawBitmapCharacter(x + 17, y + 36, playerConfig, mirrorDir, player.animFrame, player.isMoving, 1.32);
            c.restore();
        }
        // Chữ nhỏ trên đỉnh khung gương
        c.save();
        c.font = "bold 10px 'Chakra Petch', sans-serif";
        c.textAlign = 'center';
        c.fillStyle = '#ffe099';
        c.fillText('GƯƠNG THỬ ĐỒ', x + 38, y - 5);
        c.restore();
    }

    function drawGarmentRack(c, x, y, w) {
        pRect(c, x + 4, y + 38, w, 9, 'rgba(0,0,0,0.22)');
        // Chân giá inox/gỗ
        pRect(c, x + 6, y + 4, 5, 38, '#546e7a');
        pRect(c, x + w - 11, y + 4, 5, 38, '#546e7a');
        pRect(c, x + 2, y + 38, 14, 5, '#37474f');
        pRect(c, x + w - 16, y + 38, 14, 5, '#37474f');
        // Thanh treo ngang
        pOutlinedRect(c, x + 4, y, w - 8, 6, '#cfd8dc');
        // Các bộ áo treo sát nhau
        const hangCols = ['#526a91', '#b37c56', '#64805c', '#c85a48', '#d9b56c', '#745b8f'];
        let hx = x + 14;
        let idx = 0;
        while (hx + 16 < x + w - 12) {
            pRect(c, hx + 6, y + 5, 2, 5, '#90a4ae');
            pOutlinedRect(c, hx, y + 9, 15, 25, hangCols[idx % hangCols.length]);
            hx += 18;
            idx++;
        }
    }

    function drawWaitingSofaAndTable(c, x, y) {
        // Sofa bọc vải xanh cổ vịt
        pRect(c, x + 4, y + 52, 200, 12, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 200, 56, '#2f5d62');
        pRect(c, x + 6, y + 6, 188, 18, '#3f767c'); // lưng tựa
        pOutlinedRect(c, x + 12, y + 24, 56, 26, '#508f96');
        pOutlinedRect(c, x + 72, y + 24, 56, 26, '#508f96');
        pOutlinedRect(c, x + 132, y + 24, 56, 26, '#508f96');
        pOutlinedRect(c, x, y + 12, 12, 44, '#24494d'); // tay vịn trái
        pOutlinedRect(c, x + 188, y + 12, 12, 44, '#24494d'); // tay vịn phải
        // Gối tựa vàng mù tạt
        pOutlinedRect(c, x + 18, y + 16, 18, 16, '#e5b24f');
        pOutlinedRect(c, x + 164, y + 16, 18, 16, '#c8644b');
    }

    function drawTeaTableWithCatalog(c, x, y) {
        pRect(c, x + 4, y + 48, 130, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 130, 50, '#7c4d34');
        pRect(c, x + 5, y + 5, 120, 38, '#a67049');
        // Cuốn Catalog vải mở đôi
        pOutlinedRect(c, x + 16, y + 12, 44, 26, '#fff6e5');
        pRect(c, x + 37, y + 12, 2, 26, '#b59d84');
        pRect(c, x + 20, y + 17, 13, 7, '#526a91');
        pRect(c, x + 43, y + 17, 13, 7, '#64805c');
        pRect(c, x + 20, y + 27, 13, 6, '#b37c56');
        pRect(c, x + 43, y + 27, 13, 6, '#c85a48');
        // Khay trà gốm & 2 chén
        pOutlinedRect(c, x + 76, y + 14, 38, 24, '#5d4037');
        pOutlinedRect(c, x + 82, y + 17, 14, 14, '#79a385'); // ấm trà
        pOutlinedRect(c, x + 100, y + 18, 8, 8, '#fff8e7');
        pOutlinedRect(c, x + 100, y + 28, 8, 8, '#fff8e7');
    }

    function drawIroningAndBasketCorner(c, x, y) {
        // Bàn ủi hơi nước + bàn cầu là
        pRect(c, x + 4, y + 36, 98, 9, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y + 8, 98, 28, '#e3d5be', '#5d4037');
        pRect(c, x + 6, y + 12, 86, 20, '#f5ecd9');
        pOutlinedRect(c, x + 66, y + 13, 20, 14, '#546e7a'); // bàn ủi
        pRect(c, x + 70, y + 16, 12, 4, '#cfd8dc');
        // Rổ mây đựng vải vụn nhiều màu bên cạnh
        pOutlinedRect(c, x + 114, y + 6, 46, 36, '#b88753');
        pRect(c, x + 119, y + 11, 36, 26, '#8f6236');
        pRect(c, x + 122, y + 14, 14, 10, '#c85a48');
        pRect(c, x + 136, y + 16, 15, 10, '#526a91');
        pRect(c, x + 128, y + 22, 16, 11, '#e5b24f');
    }

    const TAILOR_SCENE = {
        id: 'TIEM_MAY',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('TIỆM MAY')),
        width: TAILOR_W,
        height: TAILOR_H,
        spawn: { x: 662, y: 804, dir: 'up' },
        exitZone: { x: 604, y: 846, w: 152, h: 48 },
        bounds: { minX: 28, maxX: TAILOR_W - 28, minY: 112, maxY: TAILOR_H - 22 },
        visitorSpots: [
            { x: 1098, y: 650, dir: 'down', isSeated: true },  // ngồi ghế sofa đọc catalog vải
            { x: 944, y: 422, dir: 'right', isSeated: false }, // xem giá treo áo sẵn
            { x: 382, y: 405, dir: 'left', isSeated: false }   // ngắm bàn cắt vải
        ],
        shopkeepers: [
            {
                id: 'chu_tam_tho_may',
                name: 'Chú Tám (Chủ Tiệm)',
                x: 662,
                y: 190,
                defaultDir: 'down',
                genderIndex: 0,
                look: [1.0, 1.0, 'crop', '#5a534c', 1, 'none', 'plain', '#f2eadc', '#cbbba2'],
                shirt: '#f2eadc',
                shadow: '#cbbba2',
                shorts: '#3c3530',
                accessory: 'none',
                phase: 0,
                working: false
            },
            {
                id: 'co_lan_phu_may',
                name: 'Cô Lan (Thợ May)',
                x: 170,
                y: 556,
                defaultDir: 'up',
                genderIndex: 1,
                look: [0.96, 0.98, 'bun', '#2f201b', 0, 'none', 'plain', '#c76c5b', '#93483b'],
                shirt: '#c76c5b',
                shadow: '#93483b',
                shorts: '#39343d',
                accessory: 'none',
                phase: 2.2,
                working: true,
                isSeated: true
            }
        ],
        colliders: [
            // Quầy chính Chú Tám + khu sau quầy
            { x: 470, y: 112, w: 420, h: 196 },
            // Kệ cuộn vải góc Tây-Bắc & dọc tường trái
            { x: 34, y: 116, w: 340, h: 86 },
            { x: 34, y: 230, w: 60, h: 270 },
            // Bàn cắt vải dài
            { x: 152, y: 276, w: 204, h: 90 },
            // 2 Bàn máy may cổ điển + Cô Lan
            { x: 142, y: 504, w: 94, h: 74 },
            { x: 266, y: 504, w: 94, h: 58 },
            // Góc bàn ủi & rổ vải vụn Tây-Nam
            { x: 96, y: 744, w: 170, h: 46 },
            // Vách lửng ngăn xưởng may (chừa lối đi rộng trên & dưới)
            { x: 416, y: 112, w: 22, h: 205 },
            { x: 416, y: 492, w: 22, h: 230 },
            // 3 Bục ma-nơ-canh ở sảnh
            { x: 484, y: 618, w: 68, h: 50 },
            { x: 644, y: 618, w: 68, h: 50 },
            { x: 804, y: 618, w: 68, h: 50 },
            // Vách ngăn Phòng thử đồ & góc chờ bên phải (chừa 2 lối đi rộng!)
            { x: 922, y: 112, w: 22, h: 178 },
            { x: 922, y: 486, w: 22, h: 226 },
            // 2 Buồng thử đồ
            { x: 995, y: 128, w: 122, h: 110 },
            { x: 1158, y: 128, w: 122, h: 110 },
            // Giá treo áo sẵn + Gương lớn
            { x: 988, y: 356, w: 138, h: 38 },
            { x: 1220, y: 318, w: 78, h: 100 },
            // Sofa chờ + Bàn trà + Đèn cây góc Đông-Nam
            { x: 1018, y: 622, w: 206, h: 58 },
            { x: 1054, y: 724, w: 134, h: 48 },
            { x: 1254, y: 626, w: 26, h: 32 },
            // 2 chậu cây cạnh cửa chính
            { x: 482, y: 822, w: 32, h: 28 },
            { x: 846, y: 822, w: 32, h: 28 }
        ],
        drawBase(c, shop) {
            // Khung vỏ gỗ bên ngoài phòng
            pRect(c, -8, -8, TAILOR_W + 16, TAILOR_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, TAILOR_W, TAILOR_H, '#57392a');

            // Tường trên toàn chiều rộng (y: 6..112)
            pRect(c, 10, 8, TAILOR_W - 20, 104, '#efe0c6');
            for (let wx = 20; wx < TAILOR_W - 20; wx += 32) {
                pRect(c, wx, 8, 2, 104, 'rgba(130,90,58,0.08)');
            }
            // Phào chân tường gỗ nâu ấm
            pRect(c, 10, 82, TAILOR_W - 20, 26, '#7a4f38');
            pRect(c, 10, 80, TAILOR_W - 20, 4, '#a67452');
            pRect(c, 10, 108, TAILOR_W - 20, 4, '#3e271c');

            // 3 Cửa sổ lớn nhìn ra Đại lộ Trung Tâm
            drawIndoorWindow(c, 152, 18, 92, 58);
            drawIndoorWindow(c, 488, 18, 86, 58);
            drawIndoorWindow(c, 1042, 18, 94, 58);

            // Bảng hiệu gỗ khắc vàng của Tiệm May ngay giữa tường
            pOutlinedRect(c, 594, 16, 272, 62, '#3d251b');
            pOutlinedRect(c, 600, 22, 260, 50, '#5c3828');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText('🧵 NHÀ MAY CHÚ TÁM · SÀI GÒN', 730, 44, 248);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8d4b4';
            c.fillText(`May đo thủ công · Mở cửa ${shopHoursLabel(shop)}`, 730, 63, 248);
            c.restore();

            // Khung bản vẽ thiết kế treo tường bên khu xưởng & phòng thử đồ
            for (const [fx, fy, col] of [[276, 22, '#526a91'], [334, 22, '#64805c'], [948, 22, '#b37c56'], [1186, 22, '#8c3f4a']]) {
                pOutlinedRect(c, fx, fy, 42, 50, '#6e4736');
                pRect(c, fx + 4, fy + 4, 34, 42, '#fbf4e6');
                pRect(c, fx + 13, fy + 12, 16, 18, col);
                pRect(c, fx + 15, fy + 32, 12, 8, '#4a3d35');
            }

            // Đồng hồ quả lắc cổ treo tường cạnh quầy
            pOutlinedRect(c, 880, 18, 28, 56, '#5c3828');
            pRect(c, 886, 24, 16, 16, '#fff8e1');
            pRect(c, 893, 27, 2, 6, '#2b1d16');
            pRect(c, 893, 31, 6, 2, '#2b1d16');
            pRect(c, 893, 44, 2, 18, '#e0b354');
            pRect(c, 890, 60, 8, 8, '#e0b354');

            // Sàn gỗ xương cá / ván ghép toàn tiệm
            drawWoodPlankFloor(c, 16, 112, TAILOR_W - 32, TAILOR_H - 128, '#cda478', '#c3996d', 'rgba(72,44,26,0.16)');

            // Khu sàn Xưởng Cắt May (gỗ sẫm hơn một tông để phân tách khu)
            drawWoodPlankFloor(c, 22, 116, 396, 774, '#be9368', '#b4895e', 'rgba(65,38,22,0.18)');

            // Khu sàn Phòng Thử Đồ & Tiếp Khách bên phải (sàn kem sáng ấm)
            drawWoodPlankFloor(c, 944, 116, 392, 774, '#d9bb93', '#d0b088', 'rgba(85,55,34,0.14)');

            // Thảm dệt lớn giữa sảnh trưng bày ma-nơ-canh
            drawOrnateRug(c, 472, 540, 416, 224, '#8c3f4a', '#c96f5b', '#f2d399');

            // Thảm tròn/vuông khu Phòng Thử Đồ
            drawOrnateRug(c, 982, 262, 206, 86, '#4d6b57', '#7fa188', '#efe0c2');

            // Thảm khu Ghế Sofa Chờ
            drawOrnateRug(c, 994, 608, 250, 186, '#3b5769', '#6d8b9c', '#ead5b1');

            // Thảm chùi chân & lối cửa ra phố phía Nam
            pOutlinedRect(c, 608, 846, 144, 42, '#6d3f2e');
            pRect(c, 616, 852, 128, 30, '#a65d42');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = '#fff3d6';
            c.fillText('🚪 RA ĐẠI LỘ [Q / E]', 680, 872);
            c.restore();

            // Bảng nhỏ trên sàn phân khu nhẹ (chữ tinh tế kiểu bảng gỗ treo)
            c.save();
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.textAlign = 'center';
            c.fillStyle = 'rgba(74, 46, 28, 0.65)';
            c.fillText('— XƯỞNG CẮT & MAY ĐO —', 222, 226);
            c.fillText('— PHÒNG THỬ ĐỒ & GƯƠNG —', 1138, 254);
            c.fillText('— KHU KHÁCH CHỜ & CATALOG —', 1118, 598);
            c.restore();

            // Viền tường trái/phải/dưới
            pRect(c, 8, 112, 14, TAILOR_H - 120, '#57392a');
            pRect(c, TAILOR_W - 22, 112, 14, TAILOR_H - 120, '#57392a');
            pRect(c, 8, TAILOR_H - 16, 600, 14, '#57392a');
            pRect(c, 752, TAILOR_H - 16, TAILOR_W - 760, 14, '#57392a');
        },
        buildRenderables(shop) {
            const fabricPalette = ['#526a91', '#64805c', '#b37c56', '#8c3f4a', '#d9a441', '#48767d', '#d6c3a5', '#6b4f8c'];
            const items = [];

            // Vách gỗ ngăn khu Xưởng May & khu Phòng Thử Đồ
            items.push({ sortY: 317, draw: (c) => drawPartitionWall(c, 416, 112, 22, 205) });
            items.push({ sortY: 722, draw: (c) => drawPartitionWall(c, 416, 492, 22, 230) });
            items.push({ sortY: 290, draw: (c) => drawPartitionWall(c, 922, 112, 22, 178) });
            items.push({ sortY: 712, draw: (c) => drawPartitionWall(c, 922, 486, 22, 226) });

            // Kệ cuộn vải sau quầy & khu xưởng
            items.push({ sortY: 196, draw: (c) => drawFabricBoltRackHorizontal(c, 500, 116, 360, 74, fabricPalette) });
            items.push({ sortY: 204, draw: (c) => drawFabricBoltRackHorizontal(c, 34, 118, 338, 84, fabricPalette) });
            items.push({ sortY: 500, draw: (c) => drawFabricBoltRackVertical(c, 34, 230, 58, 270, fabricPalette) });

            // Quầy Chú Tám Thợ May (draw ở sortY = 310 để Chú Tám đứng phía sau quầy ở y = 190 -> sortY = 232!)
            items.push({
                sortY: 310,
                draw: (c) => {
                    pRect(c, 474, 304, 412, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 472, 242, 416, 68, '#6e432c');
                    pRect(c, 478, 246, 404, 18, '#d9b082'); // mặt quầy gỗ bóng
                    pRect(c, 478, 266, 404, 38, '#8a573a');
                    // 3 ô panô mặt trước quầy
                    for (let ox = 492; ox <= 792; ox += 130) {
                        pOutlinedRect(c, ox, 272, 108, 26, '#754830');
                    }
                    // Sổ đo mở sẵn, thước dây vàng, gối kim đỏ, lọ hoa nhỏ trên mặt quầy
                    pOutlinedRect(c, 514, 248, 42, 18, '#fff7e6');
                    pRect(c, 534, 248, 2, 18, '#b59d84');
                    pRect(c, 574, 253, 36, 5, '#f0c343'); // thước dây vàng
                    pOutlinedRect(c, 622, 249, 14, 12, '#c84b31'); // gối ghim kim
                    pRect(c, 627, 245, 2, 6, '#eceff1');
                    pOutlinedRect(c, 774, 246, 36, 18, '#37474f'); // máy tính tiền cổ
                    pRect(c, 779, 250, 26, 8, '#a5d6a7');
                    pOutlinedRect(c, 834, 244, 18, 20, '#81c784'); // chậu hoa nhỏ
                    pRect(c, 838, 238, 10, 8, '#f48fb1');

                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe099';
                    c.fillText('🧵 Quầy Đo & Đặt May [E]', 680, 289);
                    c.restore();
                }
            });

            // Bàn cắt vải + 2 máy may cổ điển + góc bàn ủi
            items.push({ sortY: 368, draw: (c) => drawCuttingTable(c, 152, 276, 204, 92) });
            items.push({ sortY: 562, draw: (c) => drawVintageSewingMachine(c, 144, 502, '#526a91', true) });
            items.push({ sortY: 562, draw: (c) => drawVintageSewingMachine(c, 268, 502, '#64805c', false) });
            items.push({ sortY: 790, draw: (c) => drawIroningAndBasketCorner(c, 96, 744) });

            // 3 Bục Ma-nơ-canh ở giữa sảnh trưng bày đúng 3 bộ trong menu Tiệm May
            const menu = shop.menu || [];
            const mannequinCoords = [
                { x: 484, y: 598, idx: 0, short: 'Sơ Mi Chàm' },
                { x: 644, y: 598, idx: 1, short: 'Áo Khoác Rêu' },
                { x: 804, y: 598, idx: 2, short: 'Tạp Dề Nâu' }
            ];
            mannequinCoords.forEach((m) => {
                const entry = menu[m.idx];
                if (!entry) return;
                const [name, , , spec] = entry;
                const readyDay = tailoringOrders.get(name);
                const isOrdered = readyDay !== undefined;
                const isReady = isOrdered && playerStats.day >= readyDay;
                items.push({
                    sortY: m.y + 68,
                    draw: (c) => drawMannequinDisplay(c, m.x, m.y, spec, m.short, isOrdered, isReady)
                });
            });

            // Phòng thử đồ (2 buồng rèm + giá treo + gương soi có bóng nhân vật)
            items.push({ sortY: 244, draw: (c) => drawFittingBooth(c, 996, 128, '#8c2d3b', '#631d28') });
            items.push({ sortY: 244, draw: (c) => drawFittingBooth(c, 1160, 128, '#3b6654', '#26473a') });
            items.push({ sortY: 396, draw: (c) => drawGarmentRack(c, 988, 354, 138) });
            items.push({ sortY: 422, draw: (c) => drawFullLengthMirror(c, 1220, 314, player.x, player.y) });

            // Khu khách chờ: Sofa + Bàn trà Catalog + Đèn cây
            items.push({ sortY: 678, draw: (c) => drawWaitingSofaAndTable(c, 1020, 622) });
            items.push({ sortY: 774, draw: (c) => drawTeaTableWithCatalog(c, 1056, 724) });
            items.push({ sortY: 656, draw: (c) => drawFloorLamp(c, 1258, 626) });

            // Chậu cây trang trí các góc
            items.push({ sortY: 850, draw: (c) => drawTerracottaPlant(c, 498, 832, 1.35) });
            items.push({ sortY: 850, draw: (c) => drawTerracottaPlant(c, 862, 832, 1.35) });
            items.push({ sortY: 222, draw: (c) => drawTerracottaPlant(c, 962, 204, 1.15) });
            items.push({ sortY: 830, draw: (c) => drawTerracottaPlant(c, 1292, 812, 1.25) });

            return items;
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 152, 18, 92, 175);
            drawWindowSunShaft(c, 488, 18, 86, 155);
            drawWindowSunShaft(c, 1042, 18, 94, 175);
            drawWarmLampPool(c, 680, 265, 160, 90);
            drawWarmLampPool(c, 250, 330, 130, 80);
            drawWarmLampPool(c, 1266, 620, 115, 85);
            drawWarmLampPool(c, 680, 645, 200, 110);
        },
        getInteractables(shop) {
            const menu = shop.menu || [];
            const list = [
                {
                    id: 'counter',
                    type: 'SHOP_COUNTER',
                    x: 680, y: 318, radius: 115,
                    clickRect: { x: 472, y: 175, w: 416, h: 145 },
                    hintX: 680, hintY: 162,
                    hint: '🧵 Đặt may [E]',
                    label: '🧵 Quầy Chú Tám Thợ May · Nhấn [E] hoặc Click để đặt may & nhận đồ',
                    action: () => {
                        const readyCount = Array.from(tailoringOrders.values()).filter((d) => playerStats.day >= d).length;
                        setShopBubble(
                            readyCount > 0
                                ? 'Đồ cháu đặt may xong rồi nè, lại thử đi!'
                                : 'Chào cháu! Hôm nay muốn may bộ nào cho bảnh bao?',
                            680, 186
                        );
                        useShopCounter();
                    }
                },
                {
                    id: 'co_lan',
                    type: 'SHOP_PROP',
                    x: 188, y: 586, radius: 85,
                    clickRect: { x: 142, y: 500, w: 96, h: 92 },
                    hintX: 188, hintY: 486,
                    hint: '💬 Cô Lan [E]',
                    label: '🪡 Cô Lan Thợ May · Nhấn [E] để hỏi chuyện nghề may',
                    action: () => {
                        const curOutfit = playerConfig.outfits[playerConfig.outfitIndex]?.name || 'Áo cơ bản';
                        const activeOrders = Array.from(tailoringOrders.entries());
                        let msg;
                        if (activeOrders.length > 0) {
                            const [oName, readyDay] = activeOrders[0];
                            msg = playerStats.day >= readyDay
                                ? `Cô vừa ủi phẳng phiu bộ "${oName}" rồi đó, cháu ra quầy Chú Tám nhận nha!`
                                : `Bộ "${oName}" cô đang vô đường chỉ kỹ lắm, hẹn ${tailoringPickupDate(readyDay)} là xong!`;
                        } else {
                            msg = `Bộ "${curOutfit}" cháu mặc hợp dáng ghê! May đo ở đây tốn 3 ngày nhưng đường kim chắc bền cả năm.`;
                        }
                        setShopBubble(msg.length > 52 ? 'Đang chạy đường chỉ kỹ lắm nè!' : msg, 188, 548);
                        GameAudio?.playClick();
                        showToast(`🪡 Cô Lan: "${msg}"`, 280);
                    }
                },
                {
                    id: 'mirror',
                    type: 'TAILOR_MIRROR',
                    x: 1205, y: 382, radius: 95,
                    clickRect: { x: 1216, y: 310, w: 86, h: 118 },
                    hintX: 1258, hintY: 288,
                    hint: '🪞 Soi gương [E]',
                    label: '🪞 Gương Lớn Phòng Thử Đồ · Nhấn [E] để thử dáng & đổi trang phục',
                    action: () => openWardrobe('tailor_mirror')
                },
                {
                    id: 'cutting_table',
                    type: 'SHOP_PROP',
                    x: 254, y: 374, radius: 92,
                    clickRect: { x: 152, y: 276, w: 204, h: 92 },
                    hintX: 254, hintY: 254,
                    hint: '✂️ Bàn cắt [E]',
                    label: '✂️ Bàn Cắt Vải · Nhấn [E] xem bản rập đang cắt',
                    action: () => {
                        const pending = Array.from(tailoringOrders.entries());
                        GameAudio?.playClick();
                        if (pending.length) {
                            const summary = pending.map(([n, d]) => `${n} (${playerStats.day >= d ? 'Xong!' : tailoringPickupDate(d)})`).join(' · ');
                            showToast(`✂️ Phiếu cắt trên bàn: ${summary}`, 260);
                        } else {
                            showToast('✂️ Trên bàn trải tấm vải linen xanh chàm vẽ phấn trắng sắc nét, kéo thép sáng bóng.', 220);
                        }
                    }
                },
                {
                    id: 'fabric_shelf',
                    type: 'SHOP_PROP',
                    x: 205, y: 215, radius: 80,
                    clickRect: { x: 34, y: 118, w: 338, h: 84 },
                    hintX: 205, hintY: 112,
                    hint: '🧶 Xem vải [E]',
                    label: '🧶 Kệ Vải Sài Gòn · Nhấn [E] xem chất liệu vải',
                    action: () => {
                        GameAudio?.playClick();
                        showToast('🧶 Toàn bộ là vải cotton dệt mộc, linen thoáng mát & kaki rêu cực hợp nắng gió Sài Gòn!', 220);
                    }
                },
                {
                    id: 'catalog_table',
                    type: 'SHOP_PROP',
                    x: 1120, y: 780, radius: 85,
                    clickRect: { x: 1054, y: 722, w: 136, h: 54 },
                    hintX: 1120, hintY: 702,
                    hint: '📖 Catalog [E]',
                    label: '📖 Bàn Trà & Catalog Thời Trang · Nhấn [E] lật xem mẫu',
                    action: () => {
                        GameAudio?.playClick();
                        showToast('📖 Catalog Nhà May Chú Tám: Chuyên Sơ mi Chàm, Áo khoác Rêu & Tạp dề Chủ Quán may đo riêng!', 240);
                    }
                }
            ];

            // 3 Ma-nơ-canh tương tác trực tiếp
            const mPositions = [
                { x: 518, y: 668, rx: 484, ry: 598, idx: 0 },
                { x: 678, y: 668, rx: 644, ry: 598, idx: 1 },
                { x: 838, y: 668, rx: 804, ry: 598, idx: 2 }
            ];
            mPositions.forEach((mp) => {
                const entry = menu[mp.idx];
                if (!entry) return;
                const [name, price] = entry;
                list.push({
                    id: `mannequin_${mp.idx}`,
                    type: 'SHOP_PROP',
                    x: mp.x, y: mp.y, radius: 74,
                    clickRect: { x: mp.rx, y: mp.ry, w: 68, h: 84 },
                    hintX: mp.x, hintY: mp.ry - 20,
                    hint: '👔 Thử mẫu [E]',
                    label: `👔 Mẫu "${name}" (${price.toLocaleString('vi-VN')}đ) · Nhấn [E] thử trực tiếp & đặt may`,
                    action: () => {
                        outfitPreview = entry;
                        showShopMenu = true;
                        GameAudio?.playModalOpen();
                    }
                });
            });

            return list;
        }
    };

    // =========================================================================
    // 4. BẢN ĐỒ CHI TIẾT #2: NHÀ CỦA MÌNH THEO 3 CẤP NÂNG CẤP (PHÒNG TRỌ -> NHÀ PHỐ -> TỔ ẤM)
    // =========================================================================
    const HOME_L0_W = 740;
    const HOME_L0_H = 540;
    const HOME_W = 1280;
    const HOME_H = 860;
    const HOME_L2_W = 1480;
    const HOME_L2_H = 880;

    function drawSingleStarterBed(c, x, y) {
        pRect(c, x + 5, y + 132, 98, 12, 'rgba(0,0,0,0.22)');
        // Giường đơn sắt/gỗ nhỏ kiểu phòng trọ khởi nghiệp
        pOutlinedRect(c, x, y, 102, 138, '#5c4033');
        pRect(c, x + 5, y + 5, 92, 12, '#7d5642');
        pOutlinedRect(c, x + 7, y + 20, 88, 110, '#f3ead8');
        pOutlinedRect(c, x + 18, y + 25, 66, 24, '#fffaf0', '#b59d84'); // 1 gối đơn
        // Chăn kẻ caro xanh-vàng sinh viên
        pOutlinedRect(c, x + 7, y + 54, 88, 76, '#4c7380');
        pRect(c, x + 10, y + 58, 82, 10, '#e5b24f');
        for (let qy = y + 76; qy < y + 124; qy += 18) {
            pRect(c, x + 12, qy, 78, 2, 'rgba(255,245,220,0.24)');
        }
    }

    function drawSmallStarterWardrobe(c, x, y) {
        pRect(c, x + 4, y + 76, 78, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 78, 80, '#6e4736');
        pRect(c, x - 3, y - 3, 84, 8, '#8a573a');
        pOutlinedRect(c, x + 6, y + 8, 30, 64, '#966140');
        pOutlinedRect(c, x + 40, y + 8, 32, 64, '#966140');
        pRect(c, x + 31, y + 36, 3, 9, '#f0c368');
        pRect(c, x + 43, y + 36, 3, 9, '#f0c368');
    }

    function drawSmallStarterPC(c, x, y) {
        pRect(c, x + 4, y + 78, 116, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x + 38, y + 70, 34, 22, '#3d4c5c'); // ghế nhỏ
        pOutlinedRect(c, x, y + 12, 116, 58, '#8c5d47');
        pRect(c, x + 4, y + 16, 108, 46, '#ad785a');
        pOutlinedRect(c, x + 14, y + 2, 46, 34, '#2e343d');
        pRect(c, x + 18, y + 6, 38, 24, '#4fa8d8');
        pRect(c, x + 22, y + 20, 6, 7, '#ffe082');
        pRect(c, x + 31, y + 14, 6, 13, '#81c784');
        pOutlinedRect(c, x + 16, y + 40, 42, 12, '#cfd8dc');
        pOutlinedRect(c, x + 72, y + 18, 32, 24, '#fff3d6');
        pRect(c, x + 76, y + 24, 24, 3, '#c84b31');
    }

    function drawSmallStarterTable(c, x, y) {
        // Bàn gỗ xếp nhỏ + 2 ghế nhựa xanh/đỏ đậm chất phòng trọ Sài Gòn
        pRect(c, x + 4, y + 54, 106, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x + 10, y - 16, 22, 18, '#c84b31'); // ghế nhựa đỏ
        pOutlinedRect(c, x + 74, y - 16, 22, 18, '#3b78b8'); // ghế nhựa xanh
        pOutlinedRect(c, x, y + 4, 108, 52, '#8c5a3c');
        pRect(c, x + 5, y + 9, 98, 40, '#bd8a5c');
        // Phin cà phê + ly nhựa + cuốn sổ nhỏ
        pOutlinedRect(c, x + 18, y + 18, 18, 18, '#cfd8dc');
        pRect(c, x + 21, y + 23, 12, 8, '#5c3317');
        pOutlinedRect(c, x + 52, y + 16, 38, 24, '#fff3d6');
        pRect(c, x + 57, y + 22, 28, 3, '#5d4037');
        pRect(c, x + 57, y + 29, 20, 3, '#7c4d34');
    }

    function drawSmallMiniKitchen(c, x, y) {
        pRect(c, x + 3, y + 60, 82, 8, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x, y, 82, 64, '#6e4736');
        pRect(c, x + 4, y + 4, 74, 22, '#e8dfd1');
        pRect(c, x + 4, y + 28, 74, 32, '#8d5b3e');
        pOutlinedRect(c, x + 12, y + 8, 22, 16, '#cfd8dc'); // phin nhôm
        pRect(c, x + 16, y + 13, 14, 8, '#5c3317');
        pOutlinedRect(c, x + 44, y + 8, 24, 16, '#f5ebd8'); // lon sữa
        pRect(c, x + 48, y + 12, 16, 6, '#c84b31');
    }

    function drawSmallFridge(c, x, y) {
        pRect(c, x + 4, y + 92, 68, 10, 'rgba(0,0,0,0.24)');
        if (fridgeLevel === 0) {
            pOutlinedRect(c, x, y, 68, 96, '#96c2b2');
            pRect(c, x + 4, y + 4, 60, 32, '#aed6c7');
            pRect(c, x + 4, y + 40, 60, 50, '#a3cbbd');
            pRect(c, x + 4, y + 36, 60, 4, PAL.OUTLINE);
            pRect(c, x + 10, y + 14, 4, 14, '#546e7a');
            pRect(c, x + 10, y + 50, 4, 22, '#546e7a');
        } else if (fridgeLevel === 1) {
            pOutlinedRect(c, x, y, 68, 96, '#cfd8dc');
            pRect(c, x + 4, y + 4, 60, 34, '#eceff1');
            pRect(c, x + 4, y + 42, 60, 48, '#dfe6e9');
            pRect(c, x + 4, y + 38, 60, 4, '#455a64');
            pRect(c, x + 50, y + 12, 8, 10, '#263238');
            pRect(c, x + 52, y + 15, 4, 3, '#4dd0e1');
        } else {
            pOutlinedRect(c, x, y, 70, 98, '#2e5d4b');
            pOutlinedRect(c, x + 5, y + 5, 60, 14, '#f0b643');
            pOutlinedRect(c, x + 6, y + 22, 58, 68, '#bfe4eb', '#1b3d30');
            pRect(c, x + 12, y + 30, 12, 12, '#6d4c41');
            pRect(c, x + 30, y + 30, 12, 12, '#fff8e1');
            pRect(c, x + 14, y + 50, 14, 12, '#e58e26');
            pRect(c, x + 34, y + 50, 14, 12, '#badc58');
        }
    }

    function drawHomeBed(c, x, y) {
        pRect(c, x + 6, y + 162, 152, 14, 'rgba(0,0,0,0.24)');
        // Khung giường gỗ nâu trầm
        pOutlinedRect(c, x, y, 156, 170, '#6e432c');
        pRect(c, x + 6, y + 6, 144, 18, '#8a573a'); // đầu giường
        pRect(c, x + 14, y + 10, 128, 8, '#a67049');
        // Nệm trắng kem + 2 gối êm
        pOutlinedRect(c, x + 8, y + 26, 140, 134, '#f5ebd8');
        pOutlinedRect(c, x + 16, y + 32, 58, 30, '#fffaf0', '#b59d84');
        pOutlinedRect(c, x + 82, y + 32, 58, 30, '#fffaf0', '#b59d84');
        // Chăn đắp màu cam đất (Cấp 2) hoặc lụa đỏ đô viền vàng (Cấp 3 Tổ Ấm)
        const isDeluxe = typeof houseLevel === 'number' && houseLevel >= 2;
        pOutlinedRect(c, x + 8, y + 68, 140, 92, isDeluxe ? '#9e2a3b' : '#c85838');
        pRect(c, x + 12, y + 72, 132, 14, isDeluxe ? '#f0c368' : '#e6b25c');
        for (let qx = x + 22; qx < x + 136; qx += 28) {
            pRect(c, qx, y + 96, 16, 2, 'rgba(255,240,210,0.28)');
            pRect(c, qx, y + 124, 16, 2, 'rgba(255,240,210,0.28)');
        }
        // Tủ đầu giường & đèn ngủ bên phải giường
        pOutlinedRect(c, x + 166, y + 16, 48, 52, '#7c4d34');
        pRect(c, x + 172, y + 22, 36, 16, '#9e6a48');
        pRect(c, x + 186, y + 28, 8, 4, '#f0c368');
        // Đèn ngủ nhỏ ấm áp
        pOutlinedRect(c, x + 178, y - 4, 24, 18, '#f5d287', '#5d4037');
        pRect(c, x + 188, y + 14, 4, 6, '#5d4037');
    }

    function drawHomeWardrobe(c, x, y) {
        pRect(c, x + 4, y + 94, 132, 12, 'rgba(0,0,0,0.24)');
        pOutlinedRect(c, x, y, 132, 98, '#6e432c');
        pRect(c, x - 4, y - 4, 140, 10, '#8a573a'); // nóc tủ nhô ra
        // 2 cánh tủ + 1 dải gương giữa
        pOutlinedRect(c, x + 6, y + 10, 42, 78, '#966140');
        pOutlinedRect(c, x + 52, y + 10, 28, 78, '#b5d6dc', '#4a3222'); // gương dọc
        pRect(c, x + 57, y + 16, 6, 36, 'rgba(255,255,255,0.42)');
        pOutlinedRect(c, x + 84, y + 10, 42, 78, '#966140');
        // Tay nắm đồng
        pRect(c, x + 41, y + 44, 4, 10, '#f0c368');
        pRect(c, x + 87, y + 44, 4, 10, '#f0c368');
        c.save();
        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
        c.textAlign = 'center';
        c.fillStyle = '#ffe099';
        c.fillText('👗 TỦ QUẦN ÁO', x + 66, y - 9);
        c.restore();
    }

    function drawHomePCDesk(c, x, y) {
        pRect(c, x + 5, y + 94, 140, 12, 'rgba(0,0,0,0.24)');
        // Ghế xoay nhỏ đặt trước bàn
        pOutlinedRect(c, x + 52, y + 84, 38, 28, '#3d4c5c');
        pRect(c, x + 58, y + 88, 26, 16, '#566b80');
        // Bàn làm việc gỗ
        pOutlinedRect(c, x, y + 14, 144, 68, '#8c5d47');
        pRect(c, x + 5, y + 19, 134, 54, '#ad785a');
        // Màn hình máy tính & bàn phím
        pOutlinedRect(c, x + 22, y + 2, 54, 40, '#2e343d');
        pRect(c, x + 27, y + 7, 44, 28, '#4fa8d8');
        // Biểu đồ doanh thu mini trên màn hình
        pRect(c, x + 32, y + 24, 6, 8, '#ffe082');
        pRect(c, x + 41, y + 18, 6, 14, '#81c784');
        pRect(c, x + 50, y + 13, 6, 19, '#ffab91');
        pOutlinedRect(c, x + 24, y + 46, 50, 14, '#cfd8dc'); // bàn phím
        // Chồng sổ kế toán & ly cà phê
        pOutlinedRect(c, x + 92, y + 22, 38, 28, '#fff3d6');
        pRect(c, x + 96, y + 28, 30, 3, '#c84b31');
        pRect(c, x + 96, y + 35, 24, 3, '#5d4037');
        pOutlinedRect(c, x + 104, y + 54, 14, 14, '#ffffff');
        pRect(c, x + 107, y + 57, 8, 8, '#5c3317');
    }

    function drawHomeBookshelf(c, x, y) {
        pRect(c, x + 4, y + 66, 178, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 178, 70, '#6e432c');
        pRect(c, x + 5, y + 5, 168, 60, '#4e2f1f');
        const bookCols = ['#c84b31', '#3b78b8', '#e5a93c', '#537765', '#8c4b6e', '#d9885b'];
        for (const rowY of [y + 10, y + 38]) {
            pRect(c, x + 5, rowY + 21, 168, 4, '#966140');
            for (let i = 0; i < 12; i++) {
                const bx = x + 10 + i * 13;
                const bh = 16 + (i % 3) * 2;
                pOutlinedRect(c, bx, rowY + (21 - bh), 10, bh, bookCols[(i + rowY) % bookCols.length]);
            }
        }
    }

    function drawHomeTVStand(c, x, y) {
        pRect(c, x + 4, y + 64, 128, 10, 'rgba(0,0,0,0.22)');
        // Kệ tivi gỗ
        pOutlinedRect(c, x, y + 24, 128, 44, '#70452e');
        pRect(c, x + 6, y + 30, 116, 32, '#8c5a3c');
        pOutlinedRect(c, x + 12, y + 36, 46, 20, '#5a3623');
        pOutlinedRect(c, x + 70, y + 36, 46, 20, '#5a3623');
        // Tivi Retro râu ăng-ten đặt trên kệ
        const tx = x + 22;
        const ty = y - 10;
        pRect(c, tx + 26, ty - 14, 3, 15, '#4b3935');
        pRect(c, tx + 52, ty - 14, 3, 15, '#4b3935');
        pOutlinedRect(c, tx, ty, 84, 52, '#5d4037');
        pOutlinedRect(c, tx + 6, ty + 6, 56, 40, '#4ca3b8');
        // Hiệu ứng sóng màn hình TV theo thời tiết ngày mai
        const wave = Math.floor(tickCount / 20) % 2;
        pRect(c, tx + 10, ty + 10, 18, 5, 'rgba(255,255,255,0.45)');
        pRect(c, tx + 12, ty + 24 + wave * 2, 44, 3, 'rgba(255,255,255,0.22)');
        pRect(c, tx + 68, ty + 12, 8, 8, '#f0b643');
        pRect(c, tx + 68, ty + 26, 8, 8, '#c84b31');
    }

    function drawHomeLivingTeaSet(c, x, y) {
        // 2 ghế trường kỷ gỗ trên & dưới bàn trà
        pOutlinedRect(c, x + 18, y - 34, 136, 26, '#6e432c');
        pRect(c, x + 24, y - 28, 124, 14, '#c87f51');
        // Bàn trà gỗ
        pRect(c, x + 4, y + 66, 172, 12, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 172, 68, '#7c4d34');
        pRect(c, x + 6, y + 6, 160, 54, '#ab744b');
        // Khay trà + ấm tích + chén sứ + đĩa bánh
        pOutlinedRect(c, x + 28, y + 16, 62, 36, '#5c3828');
        pOutlinedRect(c, x + 36, y + 21, 20, 22, '#6ca37d'); // ấm trà
        pOutlinedRect(c, x + 64, y + 20, 10, 10, '#fff8e7');
        pOutlinedRect(c, x + 64, y + 36, 10, 10, '#fff8e7');
        pOutlinedRect(c, x + 112, y + 20, 34, 28, '#fff3d6'); // đĩa bánh ngọt
        pRect(c, x + 118, y + 26, 10, 10, '#e5a93c');
        pRect(c, x + 130, y + 30, 10, 10, '#d97248');
        // Ghế dưới
        pOutlinedRect(c, x + 18, y + 76, 136, 26, '#6e432c');
        pRect(c, x + 24, y + 82, 124, 14, '#c87f51');
    }

    function drawHomeKitchenCounter(c, x, y) {
        pRect(c, x + 4, y + 68, 184, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 184, 72, '#6e4736');
        pRect(c, x + 5, y + 5, 174, 26, '#e8dfd1'); // mặt đá bếp
        pRect(c, x + 5, y + 34, 174, 34, '#8d5b3e');
        // Bồn rửa inox bên trái
        pOutlinedRect(c, x + 14, y + 9, 44, 18, '#90a4ae');
        pRect(c, x + 18, y + 13, 36, 10, '#cfd8dc');
        pRect(c, x + 34, y + 4, 4, 8, '#546e7a');
        // Góc pha phin cà phê thử bên phải
        pOutlinedRect(c, x + 78, y + 8, 22, 20, '#cfd8dc'); // phin nhôm
        pRect(c, x + 82, y + 14, 14, 10, '#5c3317');
        pOutlinedRect(c, x + 110, y + 8, 22, 20, '#6d4c41'); // hũ hạt cà phê
        pRect(c, x + 114, y + 12, 14, 6, '#e5a93c');
        pOutlinedRect(c, x + 142, y + 8, 24, 20, '#f5ebd8'); // lon sữa đặc
        pRect(c, x + 146, y + 12, 16, 7, '#c84b31');
    }

    function drawHomeFridge(c, x, y) {
        pRect(c, x + 6, y + 112, 88, 12, 'rgba(0,0,0,0.26)');
        if (fridgeLevel === 0) {
            // Tủ lạnh cũ màu xanh bạc hà cổ điển
            pOutlinedRect(c, x, y, 88, 116, '#96c2b2');
            pRect(c, x + 5, y + 5, 78, 40, '#aed6c7');
            pRect(c, x + 5, y + 50, 78, 60, '#a3cbbd');
            pRect(c, x + 4, y + 45, 80, 4, PAL.OUTLINE);
            pRect(c, x + 12, y + 18, 5, 18, '#546e7a');
            pRect(c, x + 12, y + 60, 5, 28, '#546e7a');
        } else if (fridgeLevel === 1) {
            // Tủ lạnh Mini Inverter màu bạc hiện đại
            pOutlinedRect(c, x, y, 88, 116, '#cfd8dc');
            pRect(c, x + 5, y + 5, 78, 42, '#eceff1');
            pRect(c, x + 5, y + 51, 78, 59, '#dfe6e9');
            pRect(c, x + 4, y + 47, 80, 4, '#455a64');
            pRect(c, x + 66, y + 16, 10, 14, '#263238'); // bảng điều khiển LED
            pRect(c, x + 68, y + 19, 6, 4, '#4dd0e1');
            pRect(c, x + 10, y + 18, 4, 20, '#607d8b');
            pRect(c, x + 10, y + 58, 4, 30, '#607d8b');
        } else {
            // Tủ Mát Công Nghiệp 5AM cửa kính thấy nguyên liệu bên trong!
            pOutlinedRect(c, x, y, 92, 118, '#2e5d4b');
            pOutlinedRect(c, x + 6, y + 6, 80, 18, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 9px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('5AM COOLER', x + 46, y + 18);
            c.restore();
            pOutlinedRect(c, x + 8, y + 28, 76, 82, '#bfe4eb', '#1b3d30');
            for (const sy of [y + 52, y + 78]) pRect(c, x + 10, sy, 72, 3, '#546e7a');
            // Hũ cà phê, lon sữa, cam tươi bên trong tủ kính
            pRect(c, x + 16, y + 36, 14, 14, '#6d4c41');
            pRect(c, x + 36, y + 36, 14, 14, '#6d4c41');
            pRect(c, x + 58, y + 36, 14, 14, '#fff8e1');
            pRect(c, x + 18, y + 60, 16, 14, '#e58e26');
            pRect(c, x + 40, y + 60, 16, 14, '#f0932b');
            pRect(c, x + 62, y + 60, 14, 14, '#badc58');
        }
    }

    function drawHomeDiningTable(c, x, y) {
        pRect(c, x + 4, y + 64, 140, 12, 'rgba(0,0,0,0.22)');
        // 2 ghế hai bên
        pOutlinedRect(c, x - 24, y + 18, 22, 34, '#7c4d34');
        pOutlinedRect(c, x + 142, y + 18, 22, 34, '#7c4d34');
        // Mặt bàn ăn
        pOutlinedRect(c, x, y, 140, 66, '#8c5a3c');
        pRect(c, x + 6, y + 6, 128, 52, '#c89260');
        // Khăn trải bàn sọc giữa + bình hoa cúc + ổ bánh mì
        pRect(c, x + 52, y + 6, 36, 52, '#f5e8cf');
        pOutlinedRect(c, x + 62, y + 20, 16, 18, '#537765');
        pRect(c, x + 64, y + 13, 12, 9, '#f0c343');
        pOutlinedRect(c, x + 18, y + 22, 24, 18, '#d99a4e');
    }

    // --- CẤP 0: PHÒNG TRỌ KHỞI NGHIỆP HẺM 54 (740 x 540) ---
    const HOME_LEVEL_0_SCENE = {
        level: 0,
        hudTitle: 'Phòng Trọ Khởi Nghiệp · Hẻm 54 (Cấp 1/3)',
        tipText: '🏚️ Phòng Trọ Hẻm 54: Nhỏ gọn lúc khởi nghiệp • Mở Máy Tính [E] (Tab 3) nâng cấp nhà để đủ rộng cưới vợ/chồng!',
        width: HOME_L0_W,
        height: HOME_L0_H,
        spawns: {
            bed: { x: 184, y: 238, dir: 'right' },
            door: { x: 352, y: 426, dir: 'up' },
            center: { x: 352, y: 288, dir: 'down' }
        },
        exitZone: { x: 298, y: 476, w: 144, h: 42 },
        bounds: { minX: 28, maxX: HOME_L0_W - 28, minY: 112, maxY: HOME_L0_H - 22 },
        guideBed: { x: 100, y: 205 },
        guideExit: { x: 370, y: 492 },
        colliders: [
            // Giường đơn góc Tây-Bắc
            { x: 46, y: 142, w: 106, h: 138 },
            // Tủ quần áo nhỏ
            { x: 184, y: 116, w: 80, h: 80 },
            // Kệ TV nhỏ
            { x: 300, y: 118, w: 112, h: 64 },
            // Kệ pha phin mini
            { x: 538, y: 122, w: 84, h: 64 },
            // Tủ lạnh nhỏ
            { x: 636, y: 120, w: 72, h: 98 },
            // Bàn máy tính góc Tây-Nam
            { x: 46, y: 360, w: 118, h: 84 },
            // Bàn gỗ xếp + 2 ghế nhựa góc Đông-Nam
            { x: 522, y: 334, w: 112, h: 66 },
            // Chậu cây nhỏ cạnh cửa
            { x: 244, y: 456, w: 28, h: 24 },
            { x: 468, y: 456, w: 28, h: 24 }
        ],
        drawBase(c) {
            pRect(c, -8, -8, HOME_L0_W + 16, HOME_L0_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, HOME_L0_W, HOME_L0_H, '#5c4033');

            // Tường phòng trọ vàng kem hoài cổ
            pRect(c, 10, 8, HOME_L0_W - 20, 104, '#e9d3ad');
            for (let wx = 20; wx < HOME_L0_W - 20; wx += 32) {
                pRect(c, wx, 8, 2, 104, 'rgba(130,90,55,0.08)');
            }
            pRect(c, 10, 82, HOME_L0_W - 20, 26, '#8da898');
            pRect(c, 10, 80, HOME_L0_W - 20, 4, '#6d4732');
            pRect(c, 10, 108, HOME_L0_W - 20, 4, '#3e271c');

            // 2 Cửa sổ lá sách nhỏ
            drawIndoorWindow(c, 66, 18, 86, 56);
            drawIndoorWindow(c, 586, 18, 84, 56);

            // Tờ lịch bóc Sài Gòn (x: 444..544, y: 18..76)
            pOutlinedRect(c, 444, 18, 100, 58, '#fff6e5');
            pOutlinedRect(c, 444, 18, 100, 21, '#c84b31');
            c.save();
            c.textAlign = 'center';
            c.fillStyle = '#fff6e5';
            c.font = "bold 10.5px 'Chakra Petch', sans-serif";
            c.fillText('📅 LỊCH NĂM ' + playerStats.year, 494, 32);
            c.fillStyle = PAL.OUTLINE;
            c.font = "bold 14px 'Chakra Petch', sans-serif";
            c.fillText(`Ngày ${playerStats.dayOfYear}/100`, 494, 55);
            c.font = "bold 9.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#7c4d34';
            c.fillText('Nhấn [E] xem', 494, 69);
            c.restore();

            // Tờ giấy ghi chú "Mục tiêu khởi nghiệp & Nâng cấp nhà" dán tường cạnh tủ đồ
            pOutlinedRect(c, 214, 24, 58, 44, '#fff8d6', '#8c5a3c');
            pRect(c, 240, 21, 6, 6, '#c84b31'); // đinh ghim đỏ
            pRect(c, 222, 35, 42, 3, '#7c4d34');
            pRect(c, 222, 43, 34, 3, '#7c4d34');
            pRect(c, 222, 51, 38, 3, '#c84b31');

            // Sàn gạch bông Sài Gòn toàn phòng trọ
            drawSaigonBongTileFloor(c, 16, 112, HOME_L0_W - 32, HOME_L0_H - 128);

            // Thảm nhỏ giản dị giữa phòng
            drawOrnateRug(c, 272, 248, 196, 116, '#8c4b39', '#c97b55', '#f2d9a2');

            // Cửa sắt ra Hẻm 54
            pOutlinedRect(c, 300, 476, 140, 40, '#537765');
            pRect(c, 306, 482, 128, 28, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA HẺM 54 [E]', 370, 501);
            c.restore();

            // Viền tường trái/phải/dưới
            pRect(c, 8, 112, 14, HOME_L0_H - 120, '#5c4033');
            pRect(c, HOME_L0_W - 22, 112, 14, HOME_L0_H - 120, '#5c4033');
            pRect(c, 8, HOME_L0_H - 16, 292, 14, '#5c4033');
            pRect(c, 440, HOME_L0_H - 16, HOME_L0_W - 448, 14, '#5c4033');
        },
        buildRenderables() {
            return [
                { sortY: 280, draw: (c) => drawSingleStarterBed(c, 48, 142) },
                { sortY: 198, draw: (c) => drawSmallStarterWardrobe(c, 184, 116) },
                { sortY: 184, draw: (c) => drawHomeTVStand(c, 294, 116) },
                { sortY: 186, draw: (c) => drawSmallMiniKitchen(c, 538, 122) },
                { sortY: 220, draw: (c) => drawSmallFridge(c, 636, 120) },
                { sortY: 446, draw: (c) => drawSmallStarterPC(c, 48, 358) },
                { sortY: 400, draw: (c) => drawSmallStarterTable(c, 524, 344) },
                { sortY: 482, draw: (c) => drawTerracottaPlant(c, 258, 464, 1.15) },
                { sortY: 482, draw: (c) => drawTerracottaPlant(c, 482, 464, 1.15) }
            ];
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 66, 18, 86, 145);
            drawWindowSunShaft(c, 586, 18, 84, 145);
            drawWarmLampPool(c, 370, 296, 175, 115);
            drawWarmLampPool(c, 108, 392, 95, 65);
        },
        getInteractables() {
            const curFridge = FRIDGE_UPGRADES[fridgeLevel] || FRIDGE_UPGRADES[0];
            return [
                {
                    id: 'bed',
                    type: 'BED',
                    x: 158, y: 230, radius: 102,
                    clickRect: { x: 46, y: 142, w: 108, h: 140 },
                    hintX: 98, hintY: 116,
                    hint: '🛏️ Đi ngủ [E]',
                    label: `🛏️ Giường Đơn Phòng Trọ · Nhấn [E] để Đi Ngủ & Tổng Kết Ngày ${playerStats.day}`
                },
                {
                    id: 'wardrobe',
                    type: 'WARDROBE',
                    x: 224, y: 204, radius: 85,
                    clickRect: { x: 184, y: 114, w: 80, h: 86 },
                    hintX: 224, hintY: 92,
                    hint: '👗 Tủ đồ [E]',
                    label: `👗 Tủ Quần Áo Nhỏ (${playerConfig.outfits.length} bộ) · Nhấn [E] để thay đồ & phụ kiện`
                },
                {
                    id: 'pc',
                    type: 'PC',
                    x: 162, y: 408, radius: 98,
                    clickRect: { x: 46, y: 356, w: 122, h: 94 },
                    hintX: 106, hintY: 332,
                    hint: '💻 PC & Nâng nhà [E]',
                    label: '💻 Máy Tính · Nhấn [E] xem Sổ Kế Toán, Tủ Lạnh & Nâng Cấp Nhà (để cưới vợ!)'
                },
                {
                    id: 'tv',
                    type: 'TV',
                    x: 358, y: 194, radius: 92,
                    clickRect: { x: 294, y: 104, w: 128, h: 84 },
                    hintX: 358, hintY: 84,
                    hint: '📺 Xem TV [E]',
                    label: '📺 Tivi Dự Báo Thời Tiết · Nhấn [E] xem bản tin ngày mai'
                },
                {
                    id: 'calendar',
                    type: 'CALENDAR',
                    x: 494, y: 136, radius: 98,
                    clickRect: { x: 444, y: 18, w: 100, h: 60 },
                    hintX: 494, hintY: 86,
                    hint: '📅 Lịch [E]',
                    label: `📅 Lịch Treo Tường (Ngày ${playerStats.dayOfYear}/100) · Nhấn [E] xem lễ hội & sinh nhật`
                },
                {
                    id: 'kitchen_coffee',
                    type: 'HOME_PROP',
                    x: 580, y: 198, radius: 82,
                    clickRect: { x: 538, y: 122, w: 84, h: 66 },
                    hintX: 580, hintY: 98,
                    hint: '☕ Kệ phin [E]',
                    label: '☕ Kệ Pha Phin Mini · Nhấn [E] kiểm tra nhanh nguyên liệu',
                    action: () => {
                        GameAudio?.playClick();
                        showToast(`☕ Kho hiện tại: 🫘 Cà phê (${inventory.coffee}) · 🥫 Sữa (${inventory.milk}) · 🍊 Trái cây (${inventory.fruit}).`, 240);
                    }
                },
                {
                    id: 'fridge',
                    type: 'FRIDGE',
                    x: 662, y: 232, radius: 95,
                    clickRect: { x: 634, y: 118, w: 74, h: 104 },
                    hintX: 670, hintY: 94,
                    hint: `❄️ Tủ Lv.${fridgeLevel} [E]`,
                    label: `❄️ ${curFridge.name} (+${curFridge.bonusDays} ngày tươi) · Nhấn [E] xem kho & nâng cấp`
                },
                {
                    id: 'upgrade_table',
                    type: 'HOME_PROP',
                    x: 576, y: 406, radius: 86,
                    clickRect: { x: 522, y: 334, w: 112, h: 66 },
                    hintX: 576, hintY: 312,
                    hint: '🏠 Kế hoạch nhà [E]',
                    label: '🏠 Bản Vẽ Nâng Cấp Nhà · Nhấn [E] mở mục Nâng Cấp Nhà trên PC (Cấp 2 mở cưới vợ!)',
                    action: () => {
                        closeAllModals();
                        pcModalTab = 'house';
                        showPCModal = true;
                        GameAudio?.playModalOpen();
                    }
                },
                {
                    id: 'exit',
                    type: 'HOME_EXIT',
                    x: 370, y: 486, radius: 80,
                    clickRect: { x: 298, y: 472, w: 144, h: 48 },
                    hintX: 370, hintY: 452,
                    hint: '🚪 Ra phố [E]',
                    label: '🚪 Cửa Ra Hẻm 54 · Nhấn [E] hoặc đi xuống để ra ngoài'
                }
            ];
        }
    };

    // --- CẤP 1 & CẤP 2: NHÀ PHỐ HẺM 54 (1280 x 860) & TỔ ẤM HẠNH PHÚC (1480 x 880) ---
    function drawBalconyGardenWing(c, x, y, w, h) {
        // Nền sàn gỗ ngoài trời ban công + giàn hoa giấy hồng Sài Gòn
        drawWoodPlankFloor(c, x, y, w, h, '#b88f64', '#ad8358', 'rgba(65,42,24,0.20)');
        // Giàn hoa giấy phủ góc trên ban công
        pRect(c, x + 8, y + 6, w - 16, 20, '#4f8a46');
        for (let fx = x + 16; fx < x + w - 20; fx += 22) {
            pRect(c, fx, y + 8 + (fx % 3) * 3, 12, 10, fx % 4 === 0 ? '#f48fb1' : '#d81b60');
        }
        // Chữ khu vực
        c.save();
        c.font = "bold 11px 'Chakra Petch', sans-serif";
        c.textAlign = 'center';
        c.fillStyle = 'rgba(74, 46, 28, 0.72)';
        c.fillText('— BAN CÔNG HOA GIẤY —', x + w / 2, y + 54);
        c.restore();
    }

    function drawTrophyCabinet(c, x, y) {
        pRect(c, x + 4, y + 74, 124, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 124, 78, '#5c3828');
        pRect(c, x + 6, y + 6, 112, 66, '#d9e6e0');
        pRect(c, x + 6, y + 36, 112, 4, '#8d5b3e');
        // Cúp vàng khởi nghiệp + bằng khen + máy pha espresso mini
        pOutlinedRect(c, x + 18, y + 12, 18, 22, '#f0c343');
        pOutlinedRect(c, x + 52, y + 10, 22, 24, '#e5a93c');
        pOutlinedRect(c, x + 88, y + 14, 18, 20, '#d9885b');
        pOutlinedRect(c, x + 22, y + 46, 30, 20, '#fff3d6'); // khung bằng khen
        pOutlinedRect(c, x + 70, y + 44, 34, 22, '#6d4c41'); // hũ cà phê đặc sản
    }

    function drawWickerGardenLounge(c, x, y) {
        pRect(c, x + 4, y + 84, 118, 12, 'rgba(0,0,0,0.22)');
        // 2 ghế mây + bàn tròn trà hoa
        pOutlinedRect(c, x + 8, y, 102, 30, '#a6754b');
        pRect(c, x + 14, y + 6, 90, 18, '#e8d5b7');
        pOutlinedRect(c, x + 28, y + 40, 62, 44, '#7c4d34');
        pRect(c, x + 34, y + 46, 50, 32, '#c89260');
        pOutlinedRect(c, x + 50, y + 54, 18, 16, '#fff8e7');
        pRect(c, x + 54, y + 48, 10, 8, '#f48fb1');
    }

    const HOME_SCENE = {
        level: 1,
        hudTitle: 'Nhà Phố Hẻm 54 (Cấp 2/3 · Đủ điều kiện cưới)',
        tipText: '🏡 Nhà Phố Hẻm 54: Đã đủ rộng để cầu hôn & cưới vợ/chồng! Tủ đồ [E] thay áo • PC [E] quản lý & nâng cấp Tổ Ấm Cấp 3.',
        width: HOME_W,
        height: HOME_H,
        spawns: {
            bed: { x: 256, y: 268, dir: 'right' },
            door: { x: 688, y: 736, dir: 'up' },
            center: { x: 688, y: 580, dir: 'down' }
        },
        exitZone: { x: 626, y: 790, w: 158, h: 48 },
        bounds: { minX: 28, maxX: HOME_W - 28, minY: 112, maxY: HOME_H - 22 },
        guideBed: { x: 146, y: 210 },
        guideExit: { x: 705, y: 808 },
        colliders: [
            // Giường ngủ và Tủ đầu giường tách riêng collider (chừa khoảng sàn cạnh giường cho người chơi đứng!)
            { x: 68, y: 152, w: 154, h: 162 },
            { x: 234, y: 164, w: 48, h: 52 },
            // Tủ quần áo
            { x: 326, y: 116, w: 136, h: 94 },
            // Bàn máy tính + ghế
            { x: 68, y: 468, w: 144, h: 98 },
            // Kệ sách góc Tây-Nam
            { x: 68, y: 722, w: 178, h: 66 },
            // Vách gỗ ngăn Phòng ngủ & Phòng khách (chừa lối đi rộng giữa phòng y: 292..546!)
            { x: 508, y: 112, w: 22, h: 176 },
            { x: 508, y: 552, w: 22, h: 284 },
            // Kệ Tivi phòng khách
            { x: 572, y: 120, w: 128, h: 64 },
            // Bộ bàn trà phòng khách
            { x: 618, y: 382, w: 172, h: 136 },
            // Vách ngăn Phòng khách & Gian bếp (chừa lối đi rộng y: 292..546!)
            { x: 874, y: 112, w: 22, h: 176 },
            { x: 874, y: 552, w: 22, h: 284 },
            // Quầy bếp & góc pha phin
            { x: 918, y: 128, w: 184, h: 72 },
            // Tủ lạnh
            { x: 1126, y: 124, w: 94, h: 114 },
            // Bàn ăn gia đình
            { x: 966, y: 466, w: 184, h: 66 },
            // Chậu cây trang trí
            { x: 556, y: 774, w: 30, h: 26 },
            { x: 822, y: 774, w: 30, h: 26 },
            { x: 1184, y: 750, w: 34, h: 30 }
        ],
        drawBase(c) {
            pRect(c, -8, -8, HOME_W + 16, HOME_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, HOME_W, HOME_H, '#5c4033');

            // Tường trên toàn nhà
            pRect(c, 10, 8, HOME_W - 20, 104, '#edd8b4');
            for (let wx = 20; wx < HOME_W - 20; wx += 34) {
                pRect(c, wx, 8, 2, 104, 'rgba(130,90,55,0.08)');
            }
            // Phào chân tường màu xanh bạc hà Sài Gòn cổ điển
            pRect(c, 10, 80, HOME_W - 20, 28, '#87a896');
            pRect(c, 10, 78, HOME_W - 20, 4, '#6d4732');
            pRect(c, 10, 108, HOME_W - 20, 4, '#3e271c');

            // 3 Cửa sổ lá sách Sài Gòn
            drawIndoorWindow(c, 114, 18, 96, 56);
            drawIndoorWindow(c, 960, 18, 96, 56);
            drawIndoorWindow(c, 1138, 18, 72, 56);

            // Bức tranh Sài Gòn / Ảnh cưới nếu đã kết hôn treo trên tường phòng ngủ
            pOutlinedRect(c, 360, 22, 68, 46, '#6e4736');
            pRect(c, 365, 27, 58, 36, spouse ? '#fdebd0' : '#b7d7e8');
            if (spouse) {
                pRect(c, 378, 38, 12, 18, '#3b78b8');
                pRect(c, 398, 38, 12, 18, '#e84393');
                pRect(c, 391, 32, 6, 6, '#e74c3c');
            } else {
                pRect(c, 372, 46, 44, 12, '#659c54');
                pRect(c, 386, 34, 14, 12, '#f0b643');
            }

            // Lịch treo tường bóc tờ ngay tường phòng khách (x: 738..846, y: 18..76)
            pOutlinedRect(c, 738, 18, 108, 60, '#fff6e5');
            pOutlinedRect(c, 738, 18, 108, 22, '#c84b31');
            c.save();
            c.textAlign = 'center';
            c.fillStyle = '#fff6e5';
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.fillText('📅 LỊCH NĂM ' + playerStats.year, 792, 33);
            c.fillStyle = PAL.OUTLINE;
            c.font = "bold 15px 'Chakra Petch', sans-serif";
            c.fillText(`Ngày ${playerStats.dayOfYear}/100`, 792, 58);
            c.font = "bold 10px 'Chakra Petch', sans-serif";
            c.fillStyle = '#7c4d34';
            c.fillText('Nhấn [E] xem', 792, 72);
            c.restore();

            // Sàn 3 khu vực rõ rệt:
            // 1. Phòng ngủ & Làm việc (Gỗ ấm)
            drawWoodPlankFloor(c, 16, 112, 496, HOME_H - 128, '#cfa67b', '#c49b70', 'rgba(72,44,26,0.16)');
            // 2. Phòng khách trung tâm (Gạch bông Sài Gòn huyền thoại!)
            drawSaigonBongTileFloor(c, 512, 112, 366, HOME_H - 128);
            // 3. Gian bếp & Góc pha phin (Gạch men sáng sạch)
            drawCheckerTileFloor(c, 878, 112, HOME_W - 894, HOME_H - 128, '#e3ece6', '#d3e0d7');

            // Thảm dệt phòng ngủ + thảm bàn máy tính
            drawOrnateRug(c, 228, 326, 210, 120, '#8c4b39', '#c97b55', '#f2d9a2');
            drawOrnateRug(c, 602, 366, 204, 168, '#537765', '#82a692', '#f3e5cc');

            // Nhãn nhỏ tinh tế các phòng
            c.save();
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.textAlign = 'center';
            c.fillStyle = 'rgba(74, 46, 28, 0.62)';
            c.fillText('— PHÒNG NGỦ & GÓC SỔ SÁCH —', 268, 696);
            c.fillText('— GIAN BẾP & PHA PHIN —', 1076, 326);
            c.restore();

            // Cửa sắt xếp xanh Sài Gòn & Thảm ra Hẻm 54
            pOutlinedRect(c, 632, 792, 146, 42, '#537765');
            pRect(c, 638, 798, 134, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12.5px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA HẺM 54 [E]', 705, 818);
            c.restore();

            // Viền tường trái/phải/dưới
            pRect(c, 8, 112, 14, HOME_H - 120, '#5c4033');
            pRect(c, HOME_W - 22, 112, 14, HOME_H - 120, '#5c4033');
            pRect(c, 8, HOME_H - 16, 624, 14, '#5c4033');
            pRect(c, 778, HOME_H - 16, HOME_W - 786, 14, '#5c4033');
        },
        buildRenderables() {
            const items = [];
            // Vách ngăn gỗ
            items.push({ sortY: 288, draw: (c) => drawPartitionWall(c, 508, 112, 22, 176) });
            items.push({ sortY: 836, draw: (c) => drawPartitionWall(c, 508, 552, 22, 284) });
            items.push({ sortY: 288, draw: (c) => drawPartitionWall(c, 874, 112, 22, 176) });
            items.push({ sortY: 836, draw: (c) => drawPartitionWall(c, 874, 552, 22, 284) });

            // Nội thất Phòng ngủ
            items.push({ sortY: 314, draw: (c) => drawHomeBed(c, 68, 148) });
            items.push({ sortY: 214, draw: (c) => drawHomeWardrobe(c, 326, 116) });
            items.push({ sortY: 556, draw: (c) => drawHomePCDesk(c, 68, 466) });
            items.push({ sortY: 790, draw: (c) => drawHomeBookshelf(c, 68, 720) });

            // Nội thất Phòng khách
            items.push({ sortY: 184, draw: (c) => drawHomeTVStand(c, 572, 116) });
            items.push({ sortY: 506, draw: (c) => drawHomeLivingTeaSet(c, 618, 416) });

            // Nội thất Gian bếp
            items.push({ sortY: 202, draw: (c) => drawHomeKitchenCounter(c, 918, 128) });
            items.push({ sortY: 240, draw: (c) => drawHomeFridge(c, 1126, 124) });
            items.push({ sortY: 532, draw: (c) => drawHomeDiningTable(c, 988, 466) });

            // Cây xanh & đèn cây
            items.push({ sortY: 800, draw: (c) => drawTerracottaPlant(c, 570, 782, 1.3) });
            items.push({ sortY: 800, draw: (c) => drawTerracottaPlant(c, 836, 782, 1.3) });
            items.push({ sortY: 780, draw: (c) => drawTerracottaPlant(c, 1200, 760, 1.35) });
            items.push({ sortY: 215, draw: (c) => drawFloorLamp(c, 476, 180) });

            return items;
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 114, 18, 96, 170);
            drawWindowSunShaft(c, 960, 18, 96, 170);
            drawWindowSunShaft(c, 1138, 18, 72, 145);
            drawWarmLampPool(c, 258, 175, 110, 70);
            drawWarmLampPool(c, 484, 180, 115, 78);
            drawWarmLampPool(c, 704, 448, 175, 115);
            drawWarmLampPool(c, 1060, 495, 145, 95);
        },
        getInteractables() {
            const curFridge = FRIDGE_UPGRADES[fridgeLevel] || FRIDGE_UPGRADES[0];
            return [
                {
                    id: 'bed',
                    type: 'BED',
                    x: 248, y: 248, radius: 112,
                    clickRect: { x: 66, y: 146, w: 222, h: 170 },
                    hintX: 146, hintY: 120,
                    hint: '🛏️ Đi ngủ [E]',
                    label: `🛏️ Giường Ngủ · Nhấn [E] để Đi Ngủ & Tổng Kết Ngày ${playerStats.day}`
                },
                {
                    id: 'wardrobe',
                    type: 'WARDROBE',
                    x: 392, y: 224, radius: 92,
                    clickRect: { x: 326, y: 114, w: 136, h: 100 },
                    hintX: 392, hintY: 86,
                    hint: '👗 Tủ đồ [E]',
                    label: `👗 Tủ Quần Áo (${playerConfig.outfits.length} bộ) · Nhấn [E] để thay đồ & phụ kiện`
                },
                {
                    id: 'pc',
                    type: 'PC',
                    x: 190, y: 540, radius: 105,
                    clickRect: { x: 68, y: 464, w: 146, h: 108 },
                    hintX: 140, hintY: 438,
                    hint: '💻 Sổ sách [E]',
                    label: '💻 Bàn Máy Tính · Nhấn [E] mở Sổ Kế Toán & Quản Lý Chuỗi Quán'
                },
                {
                    id: 'bookshelf',
                    type: 'HOME_PROP',
                    x: 158, y: 710, radius: 90,
                    clickRect: { x: 68, y: 720, w: 178, h: 70 },
                    hintX: 158, hintY: 692,
                    hint: '📚 Kệ sách [E]',
                    label: '📚 Kệ Sách Pha Chế · Nhấn [E] xem nhật ký tay nghề',
                    action: () => {
                        const rank = getBaristaRank();
                        GameAudio?.playClick();
                        showToast(`📚 Nhật ký pha chế: Hạng [${rank.name}] · Đã phục vụ ${totalCupsSold} ly · Mở khóa ${getAvailableRecipes().length} công thức!`, 260);
                    }
                },
                {
                    id: 'tv',
                    type: 'TV',
                    x: 636, y: 198, radius: 96,
                    clickRect: { x: 572, y: 104, w: 128, h: 86 },
                    hintX: 636, hintY: 84,
                    hint: '📺 Xem TV [E]',
                    label: '📺 Tivi Dự Báo Thời Tiết · Nhấn [E] xem bản tin ngày mai'
                },
                {
                    id: 'calendar',
                    type: 'CALENDAR',
                    x: 792, y: 136, radius: 104,
                    clickRect: { x: 738, y: 18, w: 108, h: 66 },
                    hintX: 792, hintY: 86,
                    hint: '📅 Lịch [E]',
                    label: `📅 Lịch Treo Tường (Ngày ${playerStats.dayOfYear}/100) · Nhấn [E] xem lễ hội & sinh nhật`
                },
                {
                    id: 'kitchen_coffee',
                    type: 'HOME_PROP',
                    x: 1010, y: 214, radius: 92,
                    clickRect: { x: 918, y: 128, w: 184, h: 74 },
                    hintX: 1010, hintY: 102,
                    hint: '☕ Góc phin [E]',
                    label: '☕ Góc Pha Phin Tại Nhà · Nhấn [E] kiểm tra nhanh kho nguyên liệu',
                    action: () => {
                        GameAudio?.playClick();
                        showToast(`☕ Kho hiện tại: 🫘 Cà phê (${inventory.coffee}) · 🥫 Sữa (${inventory.milk}) · 🍊 Trái cây (${inventory.fruit}) · Tủ lạnh Lv.${fridgeLevel}.`, 260);
                    }
                },
                {
                    id: 'fridge',
                    type: 'FRIDGE',
                    x: 1172, y: 254, radius: 104,
                    clickRect: { x: 1124, y: 122, w: 96, h: 120 },
                    hintX: 1172, hintY: 96,
                    hint: `❄️ Tủ Lv.${fridgeLevel} [E]`,
                    label: `❄️ ${curFridge.name} (+${curFridge.bonusDays} ngày tươi) · Nhấn [E] xem kho & nâng cấp`
                },
                {
                    id: 'exit',
                    type: 'HOME_EXIT',
                    x: 705, y: 796, radius: 85,
                    clickRect: { x: 626, y: 786, w: 158, h: 52 },
                    hintX: 705, hintY: 760,
                    hint: '🚪 Ra phố [E]',
                    label: '🚪 Cửa Ra Hẻm 54 · Nhấn [E] hoặc đi xuống để ra ngoài'
                }
            ];
        }
    };

    // --- CẤP 2: TỔ ẤM HẠNH PHÚC SÀI GÒN (1480 x 880 — Thêm Ban Công Vườn Hoa Giấy & Tủ Cúp Khởi Nghiệp!) ---
    const HOME_LEVEL_2_SCENE = {
        level: 2,
        hudTitle: 'Tổ Ấm Hạnh Phúc · Hẻm 54 (Cấp 3/3 · Tối đa)',
        tipText: '🏛️ Tổ Ấm Hạnh Phúc Hẻm 54 (+30⚡ Thể lực tối đa): Có Ban Công Hoa Giấy, Tủ Cúp Khởi Nghiệp & Giường Lụa Đỏ Tân Hôn!',
        width: HOME_L2_W,
        height: HOME_L2_H,
        spawns: HOME_SCENE.spawns,
        exitZone: HOME_SCENE.exitZone,
        bounds: { minX: 28, maxX: HOME_L2_W - 28, minY: 112, maxY: HOME_L2_H - 22 },
        guideBed: HOME_SCENE.guideBed,
        guideExit: HOME_SCENE.guideExit,
        colliders: [
            ...HOME_SCENE.colliders,
            // Vách kính ngăn Gian bếp & Ban công Hoa Giấy (chừa lối cửa rộng y: 310..560!)
            { x: 1246, y: 112, w: 20, h: 196 },
            { x: 1246, y: 564, w: 20, h: 294 },
            // Tủ Cúp Khởi Nghiệp trên ban công
            { x: 1300, y: 162, w: 126, h: 78 },
            // Bộ ghế mây thưởng trà trên ban công
            { x: 1304, y: 454, w: 118, h: 86 },
            // 2 chậu hoa giấy góc dưới ban công
            { x: 1308, y: 744, w: 34, h: 30 },
            { x: 1396, y: 744, w: 34, h: 30 }
        ],
        drawBase(c) {
            pRect(c, -8, -8, HOME_L2_W + 16, HOME_L2_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, HOME_L2_W, HOME_L2_H, '#5c4033');
            // Vẽ lại phần nền 3 gian cốt lõi từ Cấp 1 rồi nối thêm Ban Công Hoa Giấy bên phải
            HOME_SCENE.drawBase(c);
            // Xóa tường phải cũ ở x = 1258 để mở thông sang Ban công
            pRect(c, 1252, 8, HOME_L2_W - 1262, 104, '#edd8b4');
            pRect(c, 1252, 80, HOME_L2_W - 1262, 28, '#87a896');
            pRect(c, 1252, 78, HOME_L2_W - 1262, 4, '#6d4732');
            pRect(c, 1252, 108, HOME_L2_W - 1262, 4, '#3e271c');
            drawIndoorWindow(c, 1308, 18, 104, 56);
            // Sàn ban công gỗ & giàn hoa giấy
            drawBalconyGardenWing(c, 1256, 112, HOME_L2_W - 1278, HOME_L2_H - 128);
            // Kéo dài viền đáy cho phần mở rộng
            pRect(c, 8, HOME_L2_H - 16, 624, 14, '#5c4033');
            pRect(c, 778, HOME_L2_H - 16, HOME_L2_W - 786, 14, '#5c4033');
            pRect(c, HOME_L2_W - 22, 112, 14, HOME_L2_H - 120, '#5c4033');
            // Mở thông dải gạch dưới phần 3 gian cũ (860 -> 880)
            pRect(c, 16, HOME_H - 16, 496, 16, '#cfa67b');
            pRect(c, 512, HOME_H - 16, 120, 16, '#ead6b8');
            pRect(c, 778, HOME_H - 16, 100, 16, '#ead6b8');
            pRect(c, 878, HOME_H - 16, 378, 16, '#e3ece6');
        },
        buildRenderables() {
            const items = HOME_SCENE.buildRenderables();
            items.push({ sortY: 308, draw: (c) => drawPartitionWall(c, 1246, 112, 20, 196, '#537765', '#c8dbd1') });
            items.push({ sortY: 858, draw: (c) => drawPartitionWall(c, 1246, 564, 20, 294, '#537765', '#c8dbd1') });
            items.push({ sortY: 242, draw: (c) => drawTrophyCabinet(c, 1300, 162) });
            items.push({ sortY: 540, draw: (c) => drawWickerGardenLounge(c, 1304, 454) });
            items.push({ sortY: 774, draw: (c) => drawTerracottaPlant(c, 1324, 756, 1.4) });
            items.push({ sortY: 774, draw: (c) => drawTerracottaPlant(c, 1412, 756, 1.4) });
            return items;
        },
        drawLighting(c) {
            HOME_SCENE.drawLighting(c);
            drawWindowSunShaft(c, 1308, 18, 104, 175);
            drawWarmLampPool(c, 1362, 495, 115, 85);
        },
        getInteractables() {
            const list = HOME_SCENE.getInteractables();
            list.push({
                id: 'trophy_cabinet',
                type: 'HOME_PROP',
                x: 1362, y: 246, radius: 95,
                clickRect: { x: 1300, y: 162, w: 126, h: 80 },
                hintX: 1362, hintY: 138,
                hint: '🏆 Tủ Cúp [E]',
                label: '🏆 Tủ Cúp & Kỷ Niệm Khởi Nghiệp · Nhấn [E] xem thành tích',
                action: () => {
                    const shopsOwned = Object.keys(rentedProperties).length;
                    const spouseTxt = spouse ? `Bạn đời: ${spouse.name} 💍` : 'Chưa kết hôn';
                    GameAudio?.playClick();
                    showToast(`🏆 Thành tích Tổ Ấm: ${totalCupsSold} ly đã bán · ${shopsOwned} mặt bằng · Danh tiếng ${cityReputation}/100 · ${spouseTxt}`, 280);
                }
            });
            list.push({
                id: 'garden_lounge',
                type: 'HOME_PROP',
                x: 1362, y: 546, radius: 92,
                clickRect: { x: 1304, y: 454, w: 118, h: 88 },
                hintX: 1362, hintY: 432,
                hint: '🌺 Hóng gió [E]',
                label: '🌺 Ban Công Hoa Giấy · Nhấn [E] ngồi thư giãn ngắm hẻm',
                action: () => {
                    GameAudio?.playClick();
                    showToast('🌺 Gió chiều thổi nhẹ qua giàn hoa giấy Hẻm 54, thơm thoang thoảng mùi cà phê rang!', 220);
                }
            });
            return list;
        }
    };

    function getActiveHomeScene() {
        const lvl = typeof houseLevel === 'number' ? houseLevel : 0;
        if (lvl >= 2) return HOME_LEVEL_2_SCENE;
        if (lvl >= 1) return HOME_SCENE;
        return HOME_LEVEL_0_SCENE;
    }

    // =========================================================================
    // 4B. ĐỢT 2 — CỤM HẺM 54: TẠP HÓA CÔ BA, QUÁN ĂN SÁNG, TIỆM SỬA XE
    // =========================================================================
    let freeBreakfastTeaDay = -1;

    // --- 1. TIỆM TẠP HÓA CÔ BA (CHỢ SỚM HẺM 54) · 1380 x 920 ---
    const COBA_W = 1380;
    const COBA_H = 920;

    function drawProduceCrateIsland(c, x, y, w, h, kind) {
        pRect(c, x + 5, y + h - 4, w, 12, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, w, h, '#7c4d34');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#a6754b');
        const cols = Math.max(2, Math.floor((w - 16) / 62));
        const cw = Math.floor((w - 16 - (cols - 1) * 6) / cols);
        for (let i = 0; i < cols; i++) {
            const cx = x + 8 + i * (cw + 6);
            const cy = y + 8;
            const ch = h - 18;
            pOutlinedRect(c, cx, cy, cw, ch, '#5d3724');
            pRect(c, cx + 3, cy + 3, cw - 6, ch - 6, '#3e2416');
            // Vẽ từng loại nông sản Pixel Art trong sọt tre
            if (kind === 'fruit') {
                const pal = i % 3 === 0 ? ['#e87a24', '#f2a13c'] : i % 3 === 1 ? ['#e6c23c', '#f5dd69'] : ['#5e9c49', '#88c468'];
                for (let py = cy + 6; py < cy + ch - 12; py += 12) {
                    for (let px = cx + 6; px < cx + cw - 12; px += 12) {
                        pOutlinedRect(c, px, py, 10, 10, pal[0], '#4a2b18');
                        pRect(c, px + 2, py + 2, 4, 3, pal[1]);
                    }
                }
            } else {
                // Kệ tạp hóa: lon sữa đặc, hộp trà, chai nước mắm, gói mì
                const shelfPal = ['#f5ebd8', '#c84b31', '#4f8a46', '#e5a93c', '#3b78b8'];
                for (let py = cy + 6; py < cy + ch - 14; py += 15) {
                    for (let px = cx + 5; px < cx + cw - 11; px += 11) {
                        const col = shelfPal[(px + py + i) % shelfPal.length];
                        pOutlinedRect(c, px, py, 9, 12, col, '#3a2417');
                        pRect(c, px + 2, py + 2, 5, 3, 'rgba(255,255,255,0.45)');
                    }
                }
            }
        }
    }

    function drawCoffeeBeanSack(c, x, y, roasted = true) {
        pRect(c, x + 3, y + 48, 56, 10, 'rgba(0,0,0,0.22)');
        // Bao bố đựng hạt cà phê mở miệng
        pOutlinedRect(c, x, y + 10, 58, 44, '#c2a072');
        pRect(c, x + 4, y + 16, 50, 34, '#b08b5c');
        pRect(c, x + 6, y + 26, 46, 3, '#8f6c42'); // đường dây buộc bao
        // Miệng bao mở tràn hạt cà phê nâu óng / đường cát
        pOutlinedRect(c, x + 5, y, 48, 22, '#9c784c');
        pRect(c, x + 9, y + 4, 40, 14, roasted ? '#4e2c18' : '#efe3cc');
        if (roasted) {
            for (let bx = x + 12; bx < x + 44; bx += 7) {
                pRect(c, bx, y + 6, 4, 5, '#6e3f23');
                pRect(c, bx + 2, y + 11, 4, 4, '#361c0e');
            }
        }
    }

    function drawCoffeeGrinderTable(c, x, y) {
        pRect(c, x + 4, y + 58, 128, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y + 12, 128, 52, '#6e4736');
        pRect(c, x + 5, y + 17, 118, 38, '#9e6b48');
        // Máy xay cà phê cổ màu đỏ đậm
        pOutlinedRect(c, x + 22, y - 6, 34, 38, '#a82c24');
        pOutlinedRect(c, x + 27, y - 16, 24, 12, '#cfd8dc'); // phễu inox
        pRect(c, x + 28, y - 14, 22, 6, '#4e2c18'); // hạt cà phê trong phễu
        pOutlinedRect(c, x + 56, y + 4, 8, 18, '#37474f'); // tay gạt
        // Hũ thủy tinh mẫu hạt rang & xẻng đồng
        pOutlinedRect(c, x + 78, y + 10, 22, 26, '#c8e0e6', '#4a3222');
        pRect(c, x + 81, y + 18, 16, 15, '#4e2c18');
        pRect(c, x + 106, y + 24, 14, 12, '#e0b354');
    }

    function drawBanhMiGlassCase(c, x, y) {
        pRect(c, x + 4, y + 62, 138, 10, 'rgba(0,0,0,0.22)');
        // Chân tủ gỗ-nhôm
        pOutlinedRect(c, x, y + 26, 138, 40, '#8c5a3c');
        pRect(c, x + 5, y + 31, 128, 30, '#a67049');
        // Tủ kính trong suốt có đèn vàng ủ nóng bánh mì Sài Gòn
        pOutlinedRect(c, x + 2, y, 134, 34, '#dff2f5', '#546e7a');
        pRect(c, x + 6, y + 4, 126, 10, 'rgba(255,224,130,0.45)'); // đèn vàng
        // 5 ổ bánh mì giòn vàng ươm
        for (let i = 0; i < 5; i++) {
            const bx = x + 12 + i * 24;
            pOutlinedRect(c, bx, y + 14, 20, 14, '#d98a36', '#7c4414');
            pRect(c, bx + 4, y + 17, 12, 4, '#f5c469');
        }
        c.save();
        c.textAlign = 'center';
        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
        c.fillStyle = '#ffe099';
        c.fillText('BÁNH MÌ NÓNG · +38⚡', x + 69, y + 51);
        c.restore();
    }

    function drawBackpackDisplayRack(c, x, y) {
        pRect(c, x + 4, y + 72, 126, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 126, 76, '#6e4736');
        pRect(c, x + 6, y + 6, 114, 64, '#4e3121');
        // 2 chiếc ba lô đi tỉnh vải bố xanh rêu + dây da nâu
        for (const bx of [x + 16, x + 68]) {
            pOutlinedRect(c, bx, y + 14, 40, 48, '#4f6d4a');
            pRect(c, bx + 5, y + 18, 30, 14, '#668a60');
            pOutlinedRect(c, bx + 10, y + 36, 20, 16, '#3c5438');
            pRect(c, bx + 12, y + 14, 4, 44, '#8c5a3c'); // dây da
            pRect(c, bx + 24, y + 14, 4, 44, '#8c5a3c');
            pRect(c, bx + 17, y + 32, 6, 4, '#f0c368'); // khóa đồng
        }
        c.save();
        c.textAlign = 'center';
        c.font = "bold 10.5px 'Chakra Petch', sans-serif";
        c.fillStyle = yearTwo.backpack ? '#a5d6a7' : '#ffe099';
        c.fillText(yearTwo.backpack ? '✓ ĐÃ MUA BA LÔ' : '🎒 BA LÔ ĐI TỈNH', x + 63, y - 6);
        c.restore();
    }

    const MARKET_CO_BA_SCENE = {
        id: 'TIEM_CO_BA',
        match: (shop) => Boolean(shop && (shop.market || (shop.name && shop.name.includes('CÔ BA')))),
        width: COBA_W,
        height: COBA_H,
        spawn: { x: 672, y: 804, dir: 'up' },
        exitZone: { x: 614, y: 846, w: 152, h: 48 },
        guideCounter: { x: 690, y: 268 },
        bounds: { minX: 28, maxX: COBA_W - 28, minY: 112, maxY: COBA_H - 22 },
        visitorSpots: [
            { x: 404, y: 396, dir: 'left', isSeated: false },  // Bé Út phụ sắp sạp cam sả
            { x: 874, y: 520, dir: 'left', isSeated: false },  // Bà Sáu lựa hàng kệ giữa
            { x: 980, y: 368, dir: 'right', isSeated: false }  // khách xem bao cà phê
        ],
        shopkeepers: [
            {
                id: 'co_ba_chu_tiem',
                name: 'Cô Ba (Chủ Tiệm)',
                x: 672,
                y: 184,
                defaultDir: 'down',
                genderIndex: 1,
                look: [1.02, 0.98, 'bun', '#4d3a32', 1, 'none', 'plain', '#2f6e62', '#1d4a41'],
                shirt: '#2f6e62',
                shadow: '#1d4a41',
                shorts: '#2b2421',
                accessory: 'none',
                phase: 0.4,
                working: false
            }
        ],
        colliders: [
            // Quầy Cô Ba + khu sau quầy
            { x: 486, y: 112, w: 408, h: 196 },
            // Khu Sạp Trái Cây & Cam Sả bên trái (2 đảo sạp rộng)
            { x: 66, y: 122, w: 320, h: 80 },
            { x: 88, y: 286, w: 286, h: 98 },
            { x: 88, y: 492, w: 286, h: 98 },
            { x: 88, y: 692, w: 230, h: 78 },
            // Kệ tạp hóa trung tâm & Tủ bánh mì nóng (chừa lối đi rộng 150px!)
            { x: 486, y: 504, w: 170, h: 86 },
            { x: 716, y: 504, w: 142, h: 68 },
            // Vách cột ngăn kho hạt cà phê phía Đông (chừa 2 lối rộng!)
            { x: 944, y: 112, w: 22, h: 170 },
            { x: 944, y: 472, w: 22, h: 215 },
            // Kho bao tải cà phê + máy xay góc Đông-Bắc
            { x: 1006, y: 132, w: 306, h: 64 },
            { x: 1020, y: 274, w: 132, h: 60 },
            { x: 1218, y: 266, w: 104, h: 150 },
            // Góc Ba Lô Đi Tỉnh & đồ mây tre góc Đông-Nam
            { x: 1020, y: 562, w: 128, h: 78 },
            { x: 1192, y: 668, w: 124, h: 86 },
            // 2 chậu cây hai bên cửa chính
            { x: 510, y: 822, w: 32, h: 28 },
            { x: 838, y: 822, w: 32, h: 28 }
        ],
        onEnter() {
            const isEarly = playerStats.hour < GAME_CONFIG.TIME.EARLY_MARKET_BONUS_HOUR;
            setShopBubble(
                isEarly ? 'Sáng sớm giảm 20% nè con, vô chọn hàng đi!' : 'Chào con ghé Tiệm Cô Ba! Cần lấy thêm hạt cà phê hả?',
                690, 180, 230
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, COBA_W + 16, COBA_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, COBA_W, COBA_H, '#57392a');

            // Tường vàng nghệ Sài Gòn + phào xanh lá đậm
            pRect(c, 10, 8, COBA_W - 20, 104, '#f0ddb8');
            for (let wx = 20; wx < COBA_W - 20; wx += 34) {
                pRect(c, wx, 8, 2, 104, 'rgba(130,90,55,0.08)');
            }
            pRect(c, 10, 80, COBA_W - 20, 28, '#4f7556');
            pRect(c, 10, 78, COBA_W - 20, 4, '#7a4f38');
            pRect(c, 10, 108, COBA_W - 20, 4, '#3a2417');

            drawIndoorWindow(c, 128, 18, 92, 56);
            drawIndoorWindow(c, 1086, 18, 94, 56);

            // Băng-rôn / Bảng hiệu Chợ Sớm Cô Ba (đổi màu xanh rực khi đang trong khung giờ giảm 20%!)
            const isEarly = playerStats.hour < GAME_CONFIG.TIME.EARLY_MARKET_BONUS_HOUR;
            pOutlinedRect(c, 502, 14, 376, 66, '#3d251b');
            pOutlinedRect(c, 508, 20, 364, 54, isEarly ? '#2d6a3e' : '#8c3b2b');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 17px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText('🛒 TIỆM TẠP HÓA CÔ BA · HẺM 54', 690, 42, 348);
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = isEarly ? '#b9f6ca' : '#f5dec2';
            c.fillText(
                isEarly ? '⚡ ĐANG GIỜ CHỢ SỚM: GIẢM GIÁ SỈ 20% (TRƯỚC 08:00)!' : `Mở cửa ${shopHoursLabel(shop)} · Đi trước 08:00 giảm 20%`,
                690, 62, 348
            );
            c.restore();

            // Sàn gạch tàu đỏ cam ấm áp khu chợ chính
            drawCheckerTileFloor(c, 16, 112, 932, COBA_H - 128, '#d9b18a', '#cfa47c');
            // Sàn xi măng sạch khu kho cà phê & ba lô cánh phải
            drawCheckerTileFloor(c, 948, 112, COBA_W - 964, COBA_H - 128, '#cfc8be', '#c4bdb2');

            // Thảm chùi chân & lối cửa ra Hẻm 54
            pOutlinedRect(c, 616, 846, 148, 42, '#4f7556');
            pRect(c, 624, 852, 132, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA HẺM 54 [Q / E]', 690, 872);
            c.restore();

            c.save();
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.textAlign = 'center';
            c.fillStyle = 'rgba(74, 46, 28, 0.65)';
            c.fillText('— SẠP TRÁI CÂY & CAM SẢ TƯƠI —', 232, 268);
            c.fillText('— KHO HẠT CÀ PHÊ RANG MỘC —', 1152, 248);
            c.fillText('— GÓC BA LÔ & ĐỒ GIA DỤNG —', 1152, 540);
            c.restore();

            // Viền tường trái/phải/dưới
            pRect(c, 8, 112, 14, COBA_H - 120, '#57392a');
            pRect(c, COBA_W - 22, 112, 14, COBA_H - 120, '#57392a');
            pRect(c, 8, COBA_H - 16, 608, 14, '#57392a');
            pRect(c, 764, COBA_H - 16, COBA_W - 772, 14, '#57392a');
        },
        buildRenderables() {
            const items = [];
            // Vách gỗ kho cà phê
            items.push({ sortY: 282, draw: (c) => drawPartitionWall(c, 944, 112, 22, 170, '#4f7556', '#c8b496') });
            items.push({ sortY: 687, draw: (c) => drawPartitionWall(c, 944, 472, 22, 215, '#4f7556', '#c8b496') });

            // Kệ tạp hóa sát tường sau quầy Cô Ba
            items.push({ sortY: 186, draw: (c) => drawProduceCrateIsland(c, 504, 116, 372, 68, 'grocery') });

            // Quầy cân Nhơn Hòa của Cô Ba
            items.push({
                sortY: 310,
                draw: (c) => {
                    pRect(c, 488, 304, 404, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 486, 240, 408, 68, '#5c3828');
                    pRect(c, 492, 244, 396, 18, '#e3be8d');
                    pRect(c, 492, 264, 396, 38, '#7a4d33');
                    // Cân đồng hồ Nhơn Hòa màu xanh lá huyền thoại
                    pOutlinedRect(c, 526, 232, 34, 32, '#2e7d32');
                    pOutlinedRect(c, 532, 242, 22, 16, '#fff8e1');
                    pRect(c, 542, 244, 2, 7, '#c84b31'); // kim cân
                    pOutlinedRect(c, 522, 226, 42, 6, '#cfd8dc'); // đĩa cân inox
                    // Hũ kẹo dừa, sổ tính tiền, ống đựng tiền gỗ
                    pOutlinedRect(c, 588, 242, 24, 22, '#e3f2fd', '#5d4037');
                    pRect(c, 592, 248, 16, 12, '#f0b643');
                    pOutlinedRect(c, 774, 244, 44, 20, '#fff7e6');
                    pOutlinedRect(c, 830, 240, 38, 24, '#4e342e');

                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe099';
                    c.fillText('🛒 Quầy Nguyên Liệu Cô Ba [E]', 690, 288);
                    c.restore();
                }
            });

            // Sạp Trái Cây & Cam Sả Tươi bên trái
            items.push({ sortY: 202, draw: (c) => drawProduceCrateIsland(c, 66, 122, 320, 80, 'grocery') });
            items.push({ sortY: 384, draw: (c) => drawProduceCrateIsland(c, 88, 286, 286, 98, 'fruit') });
            items.push({ sortY: 590, draw: (c) => drawProduceCrateIsland(c, 88, 492, 286, 98, 'fruit') });
            items.push({ sortY: 770, draw: (c) => drawProduceCrateIsland(c, 88, 692, 230, 78, 'grocery') });

            // Đảo kệ sữa đặc & Khay Vé Số Kiến Thiết + Tủ bánh mì nóng ở giữa sảnh
            items.push({
                sortY: 590,
                draw: (c) => {
                    drawProduceCrateIsland(c, 486, 504, 170, 86, 'grocery');
                    // Khay vé số kiến thiết nổi bật trên kệ
                    pOutlinedRect(c, 526, 500, 68, 30, '#f0b643');
                    pRect(c, 530, 504, 60, 10, '#c84b31');
                    pRect(c, 530, 515, 60, 11, '#fffdf5');
                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 9px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffffff';
                    c.fillText('VÉ SỐ', 560, 512);
                    c.fillStyle = '#c84b31';
                    c.fillText('🎟️ 10k', 560, 524);
                    c.restore();
                }
            });
            items.push({ sortY: 572, draw: (c) => drawBanhMiGlassCase(c, 718, 504) });

            // Kho bao tải hạt cà phê & máy xay bên phải
            for (let i = 0; i < 4; i++) {
                const sx = 1012 + i * 74;
                items.push({ sortY: 194, draw: (c) => drawCoffeeBeanSack(c, sx, 136, i !== 3) });
            }
            items.push({ sortY: 334, draw: (c) => drawCoffeeGrinderTable(c, 1020, 272) });
            items.push({ sortY: 416, draw: (c) => drawProduceCrateIsland(c, 1218, 266, 104, 150, 'grocery') });

            // Góc Ba Lô Đi Tỉnh & rổ mây tre
            items.push({ sortY: 640, draw: (c) => drawBackpackDisplayRack(c, 1020, 562) });
            items.push({ sortY: 754, draw: (c) => drawProduceCrateIsland(c, 1192, 668, 124, 86, 'fruit') });

            // Chậu cây trang trí
            items.push({ sortY: 850, draw: (c) => drawTerracottaPlant(c, 526, 832, 1.35) });
            items.push({ sortY: 850, draw: (c) => drawTerracottaPlant(c, 854, 832, 1.35) });
            return items;
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 128, 18, 92, 165);
            drawWindowSunShaft(c, 1086, 18, 94, 165);
            drawWarmLampPool(c, 690, 260, 175, 95);
            drawWarmLampPool(c, 786, 520, 115, 70);
            drawWarmLampPool(c, 232, 435, 160, 110);
            drawWarmLampPool(c, 1120, 315, 145, 95);
        },
        getInteractables() {
            const isEarly = playerStats.hour < GAME_CONFIG.TIME.EARLY_MARKET_BONUS_HOUR;
            return [
                {
                    id: 'coba_counter',
                    type: 'MARKET',
                    x: 690, y: 318, radius: 118,
                    clickRect: { x: 486, y: 175, w: 408, h: 145 },
                    hintX: 690, hintY: 160,
                    hint: '🛒 Mua hàng [E]',
                    label: isEarly
                        ? '🛒 Quầy Cô Ba (GIẢM 20% CHỢ SỚM) · Nhấn [E] hoặc Click mua nguyên liệu'
                        : '🛒 Quầy Tạp Hóa Cô Ba · Nhấn [E] hoặc Click mua nguyên liệu pha chế',
                    action: () => {
                        setShopBubble(isEarly ? 'Tính giá sỉ giảm 20% cho con luôn nè!' : 'Lấy bao nhiêu gói nói Cô cân cho!', 690, 180);
                        useShopCounter();
                    }
                },
                {
                    id: 'banhmi_case',
                    type: 'MARKET',
                    x: 786, y: 584, radius: 88,
                    clickRect: { x: 716, y: 500, w: 144, h: 74 },
                    hintX: 786, hintY: 480,
                    hint: '🥖 Bánh mì [E]',
                    label: '🥖 Tủ Bánh Mì Sài Gòn Nóng Giòn (20.000đ · +38⚡) · Nhấn [E] mua ngay',
                    action: () => useShopCounter()
                },
                {
                    id: 'fruit_stall',
                    type: 'SHOP_PROP',
                    x: 232, y: 440, radius: 105,
                    clickRect: { x: 88, y: 286, w: 286, h: 304 },
                    hintX: 232, hintY: 266,
                    hint: '🍊 Cam sả [E]',
                    label: '🍊 Sạp Cam Sả & Trái Cây Tươi · Nhấn [E] xem giá hôm nay',
                    action: () => {
                        const fruitItem = GAME_CONFIG.INGREDIENTS.find((i) => i.id === 'fruit');
                        const price = fruitItem ? getMarketItemPrice(fruitItem) : 50000;
                        GameAudio?.playClick();
                        showToast(`🍊 Cam sả hôm nay giá ${moneyLabel(price)}/rổ 5 phần${dailyEvent?.fruitMult ? ' (Đang khan hàng +35%!)' : isEarly ? ' (Đã giảm 20% chợ sớm!)' : ''}.`, 240);
                    }
                },
                {
                    id: 'coffee_warehouse',
                    type: 'SHOP_PROP',
                    x: 1120, y: 344, radius: 105,
                    clickRect: { x: 1006, y: 130, w: 306, h: 210 },
                    hintX: 1084, hintY: 250,
                    hint: '🫘 Hạt cà phê [E]',
                    label: '🫘 Kho Hạt Cà Phê Rang Mộc · Nhấn [E] xem giá sỉ & mở quầy',
                    action: () => {
                        GameAudio?.playClick();
                        showToast('🫘 Mùi hạt Robusta & Arabica rang mộc thơm nức kho! Ra quầy Cô Ba [E] lấy giá sỉ nhé.', 220);
                    }
                },
                {
                    id: 'backpack_rack',
                    type: 'BACKPACK',
                    x: 1084, y: 650, radius: 92,
                    clickRect: { x: 1018, y: 558, w: 132, h: 86 },
                    hintX: 1084, hintY: 538,
                    hint: '🎒 Ba lô [E]',
                    label: yearTwo.backpack
                        ? '🎒 Kệ Ba Lô Đi Tỉnh (Bạn đã sở hữu · Sức chứa 8 đặc sản)'
                        : '🎒 Ba Lô Đi Tỉnh (250.000đ · Mở bán từ Ngày 75) · Nhấn [E] xem/mua',
                    action: () => triggerInteractable({ type: 'BACKPACK' })
                },
                {
                    id: 'coba_lottery_tray',
                    type: 'SHOP_PROP',
                    x: 560, y: 584, radius: 86,
                    clickRect: { x: 500, y: 510, w: 120, h: 74 },
                    hintX: 560, hintY: 492,
                    hint: '🎟️ Vé số 10k [E]',
                    label: '🎟️ Khay Vé Số Kiến Thiết Sài Gòn (10.000đ) · Nhấn [E] chọn số may mắn (16:30 dò trên Tivi)',
                    action: () => window.GameMinigames?.openLotteryModal()
                }
            ];
        }
    };

    // --- 2. QUÁN ĂN SÁNG HẺM 54 · 1180 x 820 ---
    const BREAKFAST_W = 1180;
    const BREAKFAST_H = 820;

    function drawBreakfastTableSet(c, x, y, dish = 'banhmi') {
        pRect(c, x + 4, y + 66, 134, 10, 'rgba(0,0,0,0.20)');
        // 2 ghế gỗ trên và 2 ghế dưới
        for (const gx of [x + 20, x + 84]) {
            pOutlinedRect(c, gx, y - 22, 28, 20, '#8c5a3c');
            pOutlinedRect(c, gx, y + 68, 28, 20, '#8c5a3c');
        }
        // Bàn inox / bàn gỗ bình dân sáng bóng
        pOutlinedRect(c, x, y, 134, 66, '#78909c');
        pRect(c, x + 5, y + 5, 124, 56, '#cfd8dc');
        pRect(c, x + 10, y + 10, 114, 4, 'rgba(255,255,255,0.45)');
        // Ống đũa & chai tương ớt đỏ
        pOutlinedRect(c, x + 108, y + 10, 14, 18, '#4f8a46');
        pOutlinedRect(c, x + 110, y + 34, 10, 18, '#d9383a');
        // Món ăn bày trên bàn
        if (dish === 'banhmi') {
            pOutlinedRect(c, x + 18, y + 16, 44, 34, '#37474f'); // chảo gang ốp la
            pRect(c, x + 23, y + 21, 34, 24, '#fff8e1'); // lòng trắng
            pRect(c, x + 33, y + 26, 14, 12, '#f0a500'); // lòng đỏ trứng
            pOutlinedRect(c, x + 68, y + 22, 28, 16, '#d98a36'); // ổ bánh mì
        } else if (dish === 'xoi') {
            pOutlinedRect(c, x + 20, y + 16, 42, 34, '#fff8e1', '#5d4037'); // đĩa xôi gà
            pRect(c, x + 26, y + 21, 30, 22, '#f5dd8c'); // xôi nếp vàng
            pRect(c, x + 32, y + 24, 18, 12, '#b86432'); // gà xé & hành phi
            pOutlinedRect(c, x + 70, y + 20, 18, 22, '#a7e0eb'); // ly trà đá
        } else {
            pOutlinedRect(c, x + 24, y + 22, 20, 22, '#a7e0eb'); // ly trà đá
            pOutlinedRect(c, x + 56, y + 22, 20, 22, '#a7e0eb');
        }
    }

    function drawIcedTeaStation(c, x, y) {
        pRect(c, x + 4, y + 66, 136, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x, y + 12, 136, 56, '#7c4d34');
        pRect(c, x + 5, y + 17, 126, 42, '#a6754b');
        // Thùng trà đá nhựa đỏ khổng lồ
        pOutlinedRect(c, x + 14, y - 8, 52, 54, '#c83b2b');
        pOutlinedRect(c, x + 12, y - 14, 56, 10, '#f5ebd8');
        pRect(c, x + 34, y + 32, 12, 8, '#eceff1'); // vòi xả trà đá
        // Chồng ly nhựa xanh
        for (const lx of [x + 82, x + 104]) {
            pOutlinedRect(c, lx, y + 20, 18, 24, '#80deea', '#2b5b73');
        }
    }

    function drawNewspaperStand(c, x, y) {
        pRect(c, x + 4, y + 66, 134, 10, 'rgba(0,0,0,0.20)');
        pOutlinedRect(c, x, y, 134, 70, '#5d4037');
        pRect(c, x + 6, y + 6, 122, 58, '#4e342e');
        for (let i = 0; i < 3; i++) {
            const nx = x + 12 + i * 38;
            pOutlinedRect(c, nx, y + 12, 32, 44, '#f7f1e1', '#7c4d34');
            pRect(c, nx + 4, y + 16, 24, 6, i === 0 ? '#c84b31' : i === 1 ? '#29568f' : '#4f8a46');
            pRect(c, nx + 4, y + 26, 24, 3, '#7c6f64');
            pRect(c, nx + 4, y + 33, 18, 3, '#7c6f64');
            pRect(c, nx + 4, y + 40, 22, 3, '#7c6f64');
        }
    }

    const BREAKFAST_SCENE = {
        id: 'QUAN_AN_SANG',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('QUÁN ĂN SÁNG')),
        width: BREAKFAST_W,
        height: BREAKFAST_H,
        spawn: { x: 572, y: 710, dir: 'up' },
        exitZone: { x: 514, y: 748, w: 152, h: 48 },
        guideCounter: { x: 590, y: 260 },
        bounds: { minX: 28, maxX: BREAKFAST_W - 28, minY: 112, maxY: BREAKFAST_H - 22 },
        visitorSpots: [
            { x: 836, y: 398, dir: 'down', isSeated: true },  // Mỹ Linh ngồi ăn sáng bàn phải
            { x: 244, y: 398, dir: 'down', isSeated: true },  // khách ngồi bàn trái
            { x: 836, y: 586, dir: 'down', isSeated: true }
        ],
        shopkeepers: [
            {
                id: 'co_tu_an_sang',
                name: 'Cô Tư (Quán Sáng)',
                x: 572,
                y: 170,
                defaultDir: 'down',
                genderIndex: 1,
                look: [0.98, 0.98, 'bun', '#3e2c25', 1, 'none', 'plain', '#d99a6c', '#a66b43'],
                shirt: '#d99a6c',
                shadow: '#a66b43',
                shorts: '#3d352e',
                accessory: 'none',
                phase: 1.1,
                working: true
            }
        ],
        colliders: [
            // Quầy bếp mở Cô Tư
            { x: 356, y: 112, w: 468, h: 180 },
            // Góc Trà đá miễn phí Tây-Bắc
            { x: 76, y: 138, w: 138, h: 66 },
            // Kệ báo sáng Đông-Bắc
            { x: 960, y: 128, w: 136, h: 72 },
            // 4 bộ bàn ăn bình dân hai bên sảnh (lối giữa rộng 260px!)
            { x: 184, y: 400, w: 136, h: 102 },
            { x: 184, y: 588, w: 136, h: 102 },
            { x: 820, y: 400, w: 136, h: 102 },
            { x: 820, y: 588, w: 136, h: 102 },
            // 2 chậu cây hai bên cửa
            { x: 422, y: 726, w: 30, h: 26 },
            { x: 728, y: 726, w: 30, h: 26 }
        ],
        onEnter() {
            setShopBubble('Bánh mì ốp la nóng hổi, xôi gà mới ra xửng nè con!', 590, 166, 220);
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, BREAKFAST_W + 16, BREAKFAST_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, BREAKFAST_W, BREAKFAST_H, '#57392a');

            // Tường xanh cốm + gạch men trắng ốp nửa dưới đặc trưng quán ăn sáng Sài Gòn
            pRect(c, 10, 8, BREAKFAST_W - 20, 68, '#d4e6d2');
            pRect(c, 10, 76, BREAKFAST_W - 20, 34, '#eef4f0');
            for (let tx = 16; tx < BREAKFAST_W - 16; tx += 26) {
                pRect(c, tx, 76, 1, 34, 'rgba(90,115,105,0.18)');
            }
            pRect(c, 10, 74, BREAKFAST_W - 20, 4, '#537765');
            pRect(c, 10, 108, BREAKFAST_W - 20, 4, '#3a2417');

            drawIndoorWindow(c, 118, 18, 92, 54);
            drawIndoorWindow(c, 970, 18, 92, 54);

            // Bảng thực đơn viết phấn màu xanh rêu treo giữa tường
            pOutlinedRect(c, 392, 14, 396, 62, '#6e4736');
            pRect(c, 398, 20, 384, 50, '#2c4a3a');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 16.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe099';
            c.fillText('🥖 QUÁN ĂN SÁNG CÔ TƯ · HẺM 54', 590, 41, 368);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#e8f5e9';
            c.fillText(`Ốp la 25k · Xôi gà 30k · Trà đá miễn phí · Mở ${shopHoursLabel(shop)}`, 590, 60, 368);
            c.restore();

            // Sàn gạch men sáng dễ lau chùi
            drawCheckerTileFloor(c, 16, 112, BREAKFAST_W - 32, BREAKFAST_H - 128, '#e3d9c8', '#d7ccb9');

            // Thảm dẫn lối giữa quán
            pRect(c, 536, 316, 108, 428, 'rgba(184, 93, 56, 0.14)');

            // Cửa ra Hẻm 54
            pOutlinedRect(c, 518, 748, 144, 42, '#537765');
            pRect(c, 526, 754, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA HẺM 54 [Q / E]', 590, 774);
            c.restore();

            // Viền tường
            pRect(c, 8, 112, 14, BREAKFAST_H - 120, '#57392a');
            pRect(c, BREAKFAST_W - 22, 112, 14, BREAKFAST_H - 120, '#57392a');
            pRect(c, 8, BREAKFAST_H - 16, 510, 14, '#57392a');
            pRect(c, 662, BREAKFAST_H - 16, BREAKFAST_W - 670, 14, '#57392a');
        },
        buildRenderables() {
            const items = [];
            // Quầy bếp mở Cô Tư với chảo ốp la & xửng xôi bốc khói
            items.push({
                sortY: 294,
                draw: (c) => {
                    pRect(c, 360, 286, 464, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 356, 224, 468, 68, '#5c3828');
                    pRect(c, 362, 228, 456, 20, '#e3edf0'); // mặt quầy inox
                    pRect(c, 362, 250, 456, 36, '#8a573a');
                    // Tủ kính bánh mì bên trái quầy
                    pOutlinedRect(c, 376, 206, 98, 36, '#dff2f5', '#546e7a');
                    for (let i = 0; i < 4; i++) {
                        pOutlinedRect(c, 384 + i * 22, 222, 18, 12, '#d98a36', '#7c4414');
                    }
                    // Chảo gang ốp la giữa quầy
                    pOutlinedRect(c, 502, 226, 44, 24, '#263238');
                    pRect(c, 508, 231, 32, 14, '#fff8e1');
                    pRect(c, 518, 234, 10, 8, '#f0a500');
                    // Xửng hấp xôi gà bên phải + khói bay nhẹ
                    pOutlinedRect(c, 704, 210, 56, 36, '#b0bec5', '#455a64');
                    pRect(c, 710, 216, 44, 14, '#f5dd8c'); // xôi vàng
                    pRect(c, 718, 219, 26, 8, '#b86432'); // gà xé
                    const steamY = (Math.floor(tickCount / 14) % 8);
                    c.save();
                    c.globalAlpha = 0.45;
                    pRect(c, 720, 198 - steamY, 5, 10, '#ffffff');
                    pRect(c, 738, 202 - ((steamY + 4) % 8), 5, 10, '#ffffff');
                    c.restore();

                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe099';
                    c.fillText('🍳 Quầy Gọi Món Ăn Sáng [E]', 590, 274);
                    c.restore();
                }
            });

            items.push({ sortY: 204, draw: (c) => drawIcedTeaStation(c, 76, 138) });
            items.push({ sortY: 200, draw: (c) => drawNewspaperStand(c, 960, 128) });

            // 4 bộ bàn ăn
            items.push({ sortY: 486, draw: (c) => drawBreakfastTableSet(c, 186, 418, 'banhmi') });
            items.push({ sortY: 674, draw: (c) => drawBreakfastTableSet(c, 186, 606, 'tea') });
            items.push({ sortY: 486, draw: (c) => drawBreakfastTableSet(c, 822, 418, 'xoi') });
            items.push({ sortY: 674, draw: (c) => drawBreakfastTableSet(c, 822, 606, 'banhmi') });

            items.push({ sortY: 752, draw: (c) => drawTerracottaPlant(c, 438, 734, 1.25) });
            items.push({ sortY: 752, draw: (c) => drawTerracottaPlant(c, 742, 734, 1.25) });
            return items;
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 118, 18, 92, 165);
            drawWindowSunShaft(c, 970, 18, 92, 165);
            drawWarmLampPool(c, 590, 250, 185, 95);
            drawWarmLampPool(c, 254, 460, 135, 95);
            drawWarmLampPool(c, 890, 460, 135, 95);
        },
        getInteractables() {
            return [
                {
                    id: 'breakfast_counter',
                    type: 'SHOP_COUNTER',
                    x: 590, y: 306, radius: 118,
                    clickRect: { x: 356, y: 165, w: 468, h: 135 },
                    hintX: 590, hintY: 148,
                    hint: '🍳 Gọi món [E]',
                    label: '🍳 Quầy Cô Tư · Nhấn [E] gọi Bánh mì ốp la (+32⚡) hoặc Xôi gà (+42⚡)',
                    action: () => {
                        setShopBubble('Ăn no lấy sức đẩy xe cà phê nha con!', 590, 166);
                        useShopCounter();
                    }
                },
                {
                    id: 'free_iced_tea',
                    type: 'SHOP_PROP',
                    x: 144, y: 214, radius: 90,
                    clickRect: { x: 76, y: 126, w: 138, h: 80 },
                    hintX: 144, hintY: 112,
                    hint: '🧊 Trà đá [E]',
                    label: '🧊 Thùng Trà Đá Miễn Phí · Nhấn [E] uống 1 ly giải khát (+5⚡/ngày)',
                    action: () => {
                        if (freeBreakfastTeaDay === playerStats.day) {
                            GameAudio?.playClick();
                            showToast('🧊 Bạn đã uống ly trà đá sáng miễn phí hôm nay rồi, hẹn sáng mai nhé!', 200);
                            return;
                        }
                        freeBreakfastTeaDay = playerStats.day;
                        playerStats.energy = Math.min(playerStats.maxEnergy, playerStats.energy + 5);
                        GameAudio?.playClick();
                        addScreenPopup(500, 150, '+5 ⚡ Trà đá mát lạnh!', '#4dd0e1');
                        showToast('🧊 Làm 1 ly trà đá miễn phí của Cô Tư mát tận ruột (+5⚡ Thể lực)!', 220);
                    }
                },
                {
                    id: 'morning_news',
                    type: 'SHOP_PROP',
                    x: 1028, y: 210, radius: 92,
                    clickRect: { x: 960, y: 128, w: 136, h: 74 },
                    hintX: 1028, hintY: 108,
                    hint: '📰 Đọc báo [E]',
                    label: '📰 Kệ Báo Sáng Sài Gòn · Nhấn [E] xem tin thị trường hôm nay',
                    action: () => {
                        const w = getWeatherInfo();
                        const ev = dailyEvent ? `${dailyEvent.icon} ${dailyEvent.title}: ${dailyEvent.desc}` : 'Phố xá hôm nay nhịp sống ổn định, chưa có biến động giá.';
                        GameAudio?.playClick();
                        showToast(`📰 Báo Sáng Hẻm 54: Thời tiết ${w.icon} ${w.name} · ${ev}`, 280);
                    }
                }
            ];
        }
    };

    // --- 3. TIỆM SỬA XE ĐẦU HẺM 54 · 1260 x 860 ---
    const REPAIR_W = 1260;
    const REPAIR_H = 860;

    function drawToolPegboard(c, x, y, w, h) {
        pOutlinedRect(c, x, y, w, h, '#37474f');
        pRect(c, x + 5, y + 5, w - 10, h - 10, '#455a64');
        // Lỗ bảng đục lỗ & hàng cờ-lê, búa, kìm treo đều
        for (let tx = x + 16; tx < x + w - 18; tx += 26) {
            pRect(c, tx + 4, y + 10, 4, 24, '#cfd8dc'); // thân cờ-lê
            pRect(c, tx + 2, y + 8, 8, 5, '#eceff1');
            pRect(c, tx + 2, y + 32, 8, 5, '#eceff1');
            if ((tx / 26) % 2 === 0) {
                pRect(c, tx + 14, y + 14, 5, 22, '#c84b31'); // cán tua-vít đỏ
                pRect(c, tx + 15, y + 36, 3, 10, '#cfd8dc');
            }
        }
    }

    function drawMotorbikeLift(c, x, y, bikeCol, lifted = true) {
        // Vạch an toàn vàng đen dưới sàn quanh cầu nâng
        pOutlinedRect(c, x - 12, y - 10, 178, 128, 'rgba(240,182,67,0.12)', '#d9a441');
        // Bàn cầu nâng thủy lực đỏ-xám
        pRect(c, x + 6, y + 92, 152, 14, 'rgba(0,0,0,0.26)');
        pOutlinedRect(c, x, y + 16, 154, 82, '#546e7a');
        pRect(c, x + 6, y + 22, 142, 70, '#78909c');
        pRect(c, x + 6, y + 22, 142, 8, '#b71c1c'); // thanh viền đỏ thủy lực
        // Xe máy nằm trên bàn nâng
        const by = lifted ? y + 30 : y + 36;
        pOutlinedRect(c, x + 18, by + 18, 22, 22, '#1f2326'); // bánh sau
        pOutlinedRect(c, x + 112, by + 18, 22, 22, '#1f2326'); // bánh trước
        pOutlinedRect(c, x + 32, by + 6, 86, 26, bikeCol); // thân xe
        pOutlinedRect(c, x + 46, by - 2, 34, 12, '#2b2625'); // yên da đen
        pOutlinedRect(c, x + 104, by - 6, 14, 18, '#cfd8dc'); // cổ lái & đèn pha
        pRect(c, x + 114, by - 2, 6, 8, '#ffe082');
    }

    function drawAirCompressorAndTires(c, x, y) {
        // Bình máy nén khí đỏ + đồng hồ áp suất
        pRect(c, x + 4, y + 66, 98, 10, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y + 16, 96, 50, '#b71c1c');
        pRect(c, x + 6, y + 22, 84, 14, '#e53935');
        pOutlinedRect(c, x + 34, y, 28, 18, '#37474f'); // motor nén
        pOutlinedRect(c, x + 68, y + 4, 14, 14, '#fff8e1', '#37474f'); // đồng hồ áp suất
        // Cuộn dây bơm hơi màu cam
        pOutlinedRect(c, x + 108, y + 30, 34, 34, '#e67e22');
        pRect(c, x + 116, y + 38, 18, 18, '#7f8c8d');
        // Chồng vỏ lốp xe cao su đen
        for (const [tx, ty] of [[x + 164, y + 18], [x + 216, y + 18], [x + 190, y + 44]]) {
            pOutlinedRect(c, tx, ty, 44, 42, '#212529');
            pOutlinedRect(c, tx + 10, ty + 10, 24, 22, '#607d8b');
        }
    }

    function drawCartUpgradeShowcase(c, x, y) {
        pRect(c, x + 4, y + 126, 286, 12, 'rgba(0,0,0,0.22)');
        pOutlinedRect(c, x, y, 286, 132, '#455a64');
        pRect(c, x + 6, y + 6, 274, 120, '#cfd8dc');
        // Mẫu Dù Che Nắng Mưa 5AM bên trái
        pOutlinedRect(c, x + 22, y + 22, 94, 44, '#c84b31');
        for (let i = 0; i < 4; i += 2) pRect(c, x + 26 + i * 22, y + 26, 20, 36, '#fff3d6');
        pRect(c, x + 67, y + 66, 5, 42, '#5d4037');
        // Mẫu Bộ Ghế Gỗ Ngồi Tại Chỗ bên phải
        for (const gx of [x + 154, x + 206]) {
            pOutlinedRect(c, gx, y + 48, 36, 36, '#8c5a3c');
            pRect(c, gx + 5, y + 53, 26, 26, '#c89260');
        }
        pOutlinedRect(c, x + 168, y + 24, 58, 18, '#6e4736'); // bàn gỗ nhỏ kèm bộ ghế
        c.save();
        c.textAlign = 'center';
        c.font = "bold 11px 'Chakra Petch', sans-serif";
        c.fillStyle = coffeeCart.umbrella ? '#1e6b3a' : '#7b241c';
        c.fillText(coffeeCart.umbrella ? '☂️ Dù: ĐÃ LẮP ✓' : '☂️ Dù Che · 900k', x + 70, y + 118);
        c.fillStyle = coffeeCart.seating ? '#1e6b3a' : '#7b241c';
        c.fillText(coffeeCart.seating ? '🪑 Ghế: ĐÃ LẮP ✓' : '🪑 Bộ Ghế · 1.4Tr', x + 204, y + 118);
        c.restore();
    }

    const REPAIR_SHOP_SCENE = {
        id: 'TIEM_SUA_XE',
        match: (shop) => Boolean(shop && shop.name && shop.name.includes('SỬA XE')),
        width: REPAIR_W,
        height: REPAIR_H,
        spawn: { x: 612, y: 748, dir: 'up' },
        exitZone: { x: 554, y: 790, w: 152, h: 48 },
        guideCounter: { x: 960, y: 268 },
        bounds: { minX: 28, maxX: REPAIR_W - 28, minY: 112, maxY: REPAIR_H - 22 },
        visitorSpots: [
            { x: 248, y: 396, dir: 'up', isSeated: false },    // Anh Phúc / thợ coi xe trên cầu nâng
            { x: 754, y: 582, dir: 'right', isSeated: false }, // Anh Hưng đứng xem góc độ xe
            { x: 520, y: 400, dir: 'left', isSeated: false }
        ],
        shopkeepers: [
            {
                id: 'chu_bay_sua_xe',
                name: 'Chú Bảy (Thợ Máy)',
                x: 942,
                y: 176,
                defaultDir: 'down',
                genderIndex: 0,
                look: [1.04, 1.0, 'crop', '#3b3532', 2, 'none', 'plain', '#345e85', '#213f5c'],
                shirt: '#345e85',
                shadow: '#213f5c',
                shorts: '#24292e',
                accessory: 'cap',
                phase: 1.7,
                working: false
            }
        ],
        colliders: [
            // Bàn tiếp nhận & tủ phụ tùng Chú Bảy (Đông-Bắc)
            { x: 780, y: 112, w: 404, h: 188 },
            // Bảng treo đồ nghề sát tường Tây-Bắc
            { x: 78, y: 114, w: 454, h: 52 },
            // 2 Cầu nâng sửa xe máy
            { x: 96, y: 240, w: 162, h: 102 },
            { x: 326, y: 240, w: 162, h: 102 },
            // Máy nén khí & chồng vỏ lốp Tây-Nam
            { x: 84, y: 588, w: 268, h: 88 },
            // Góc trưng bày Dù & Bộ Ghế độ Xe Cà Phê Đông-Nam
            { x: 880, y: 544, w: 290, h: 136 },
            // Thùng nhớt & bàn hàn nhỏ sát tường phải
            { x: 1170, y: 360, w: 58, h: 110 }
        ],
        onEnter() {
            setShopBubble(
                !cartServiced ? 'Xe đẩy kêu cọc cọc hả? Lại đây Chú siết ốc cho chạy êm ru!' : 'Ghé coi gắn Dù hay Bộ Ghế cho xe cà phê hả cháu?',
                960, 172, 230
            );
        },
        drawBase(c, shop) {
            pRect(c, -8, -8, REPAIR_W + 16, REPAIR_H + 16, 'rgba(0,0,0,0.45)');
            pOutlinedRect(c, 0, 0, REPAIR_W, REPAIR_H, '#37474f');

            // Tường gara xám sáng + chân tường xám thép công nghiệp
            pRect(c, 10, 8, REPAIR_W - 20, 104, '#cfd8dc');
            pRect(c, 10, 78, REPAIR_W - 20, 30, '#607d8b');
            pRect(c, 10, 76, REPAIR_W - 20, 4, '#37474f');
            pRect(c, 10, 108, REPAIR_W - 20, 4, '#263238');

            drawIndoorWindow(c, 128, 18, 92, 54, '#37474f');
            drawIndoorWindow(c, 926, 18, 92, 54, '#37474f');

            // Biển hiệu Gara Sửa Xe & Độ Xe Cà Phê
            pOutlinedRect(c, 424, 14, 412, 62, '#263238');
            pOutlinedRect(c, 430, 20, 400, 50, '#1e3d59');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 16.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#ffe082';
            c.fillText('🔧 TIỆM SỬA XE & ĐỘ XE CÀ PHÊ HẺM 54', 630, 41, 384);
            c.font = "bold 11.5px 'Chakra Petch', sans-serif";
            c.fillStyle = '#cfd8dc';
            c.fillText(`Siết bánh 15k · Lắp Dù 900k · Bộ Ghế 1.4Tr · Mở ${shopHoursLabel(shop)}`, 630, 60, 384);
            c.restore();

            // Sàn bê tông xi măng gara + khe co giãn + vệt dầu nhớt nhẹ
            pRect(c, 16, 112, REPAIR_W - 32, REPAIR_H - 128, '#9fa8ad');
            for (let y = 112; y < REPAIR_H - 16; y += 64) pRect(c, 16, y, REPAIR_W - 32, 2, 'rgba(38,50,56,0.14)');
            for (let x = 16; x < REPAIR_W - 16; x += 64) pRect(c, x, 112, 2, REPAIR_H - 128, 'rgba(38,50,56,0.14)');
            pRect(c, 226, 464, 52, 22, 'rgba(30,34,38,0.18)');
            pRect(c, 640, 410, 68, 26, 'rgba(30,34,38,0.14)');

            c.save();
            c.font = "bold 11px 'Chakra Petch', sans-serif";
            c.textAlign = 'center';
            c.fillStyle = 'rgba(38, 50, 56, 0.72)';
            c.fillText('— KHU CẦU NÂNG SỬA XE MÁY —', 292, 220);
            c.fillText('— XƯỞNG NÂNG CẤP XE ĐẨY CÀ PHÊ 5AM —', 1024, 524);
            c.restore();

            // Cửa cuốn lớn ra Hẻm 54
            pOutlinedRect(c, 558, 790, 144, 42, '#37474f');
            pRect(c, 566, 796, 128, 30, '#f0b643');
            c.save();
            c.textAlign = 'center';
            c.font = "bold 12px 'Chakra Petch', sans-serif";
            c.fillStyle = PAL.OUTLINE;
            c.fillText('🚪 RA HẺM 54 [Q / E]', 630, 816);
            c.restore();

            // Viền tường
            pRect(c, 8, 112, 14, REPAIR_H - 120, '#37474f');
            pRect(c, REPAIR_W - 22, 112, 14, REPAIR_H - 120, '#37474f');
            pRect(c, 8, REPAIR_H - 16, 550, 14, '#37474f');
            pRect(c, 702, REPAIR_H - 16, REPAIR_W - 710, 14, '#37474f');
        },
        buildRenderables() {
            const items = [];
            // Bảng treo đồ nghề
            items.push({ sortY: 168, draw: (c) => drawToolPegboard(c, 78, 114, 454, 54) });

            // Quầy phụ tùng Chú Bảy (Đông-Bắc)
            items.push({
                sortY: 300,
                draw: (c) => {
                    pRect(c, 784, 294, 400, 14, 'rgba(0,0,0,0.22)');
                    pOutlinedRect(c, 780, 232, 404, 68, '#37474f');
                    pRect(c, 786, 236, 392, 18, '#b0bec5');
                    pRect(c, 786, 256, 392, 38, '#546e7a');
                    // Bình nhớt vàng/xanh, hộp đồ nghề đỏ, khay ốc vít
                    pOutlinedRect(c, 804, 224, 20, 24, '#f0b643');
                    pOutlinedRect(c, 830, 224, 20, 24, '#2e7d32');
                    pOutlinedRect(c, 1106, 226, 48, 22, '#c84b31');
                    pRect(c, 1122, 222, 16, 5, '#cfd8dc');
                    c.save();
                    c.textAlign = 'center';
                    c.font = "bold 12px 'Chakra Petch', sans-serif";
                    c.fillStyle = '#ffe082';
                    c.fillText('🔧 Quầy Bảo Dưỡng & Độ Xe CF [E]', 982, 280);
                    c.restore();
                }
            });

            // 2 Cầu nâng sửa xe máy
            items.push({ sortY: 342, draw: (c) => drawMotorbikeLift(c, 98, 240, '#2e7d8a', true) });
            items.push({ sortY: 342, draw: (c) => drawMotorbikeLift(c, 328, 240, '#b73c32', false) });

            // Máy nén khí & chồng lốp Tây-Nam
            items.push({ sortY: 676, draw: (c) => drawAirCompressorAndTires(c, 84, 588) });

            // Góc trưng bày nâng cấp Xe Đẩy Cà Phê (Dù + Bộ ghế)
            items.push({ sortY: 680, draw: (c) => drawCartUpgradeShowcase(c, 880, 544) });

            // 2 thùng phuy nhớt xanh sát tường phải
            items.push({
                sortY: 470,
                draw: (c) => {
                    for (const py of [362, 418]) {
                        pOutlinedRect(c, 1174, py, 46, 48, '#29568f');
                        pRect(c, 1178, py + 12, 38, 6, '#f0b643');
                        pRect(c, 1178, py + 30, 38, 6, '#f0b643');
                    }
                }
            });
            return items;
        },
        drawLighting(c) {
            drawWindowSunShaft(c, 128, 18, 92, 165);
            drawWindowSunShaft(c, 926, 18, 92, 165);
            drawWarmLampPool(c, 290, 295, 195, 110);
            drawWarmLampPool(c, 982, 256, 175, 95);
            drawWarmLampPool(c, 1024, 608, 165, 105);
        },
        getInteractables() {
            return [
                {
                    id: 'repair_counter',
                    type: 'SHOP_COUNTER',
                    x: 982, y: 312, radius: 118,
                    clickRect: { x: 780, y: 168, w: 404, h: 142 },
                    hintX: 982, hintY: 152,
                    hint: '🔧 Sửa & Độ xe [E]',
                    label: '🔧 Quầy Chú Bảy · Nhấn [E] siết bánh xe đẩy, lắp Dù che hoặc Bộ Ghế ngồi',
                    action: () => {
                        setShopBubble('Độ thêm Dù che nắng mưa bán mùa mưa ngon lắm cháu!', 960, 172);
                        useShopCounter();
                    }
                },
                {
                    id: 'cart_showcase',
                    type: 'SHOP_COUNTER',
                    x: 1024, y: 690, radius: 110,
                    clickRect: { x: 880, y: 544, w: 290, h: 136 },
                    hintX: 1024, hintY: 524,
                    hint: '☂️ Xem gói độ [E]',
                    label: '☂️ Khu Mẫu Nâng Cấp Xe Cà Phê · Nhấn [E] mở bảng lắp Dù / Bộ Ghế',
                    action: () => useShopCounter()
                },
                {
                    id: 'bike_lifts',
                    type: 'SHOP_PROP',
                    x: 292, y: 356, radius: 115,
                    clickRect: { x: 96, y: 240, w: 392, h: 104 },
                    hintX: 292, hintY: 222,
                    hint: '🛵 Cầu nâng [E]',
                    label: '🛵 Khu Cầu Nâng Sửa Xe · Nhấn [E] kiểm tra tình trạng Xe Đẩy Cà Phê',
                    action: () => {
                        GameAudio?.playClick();
                        showToast(
                            `🛵 Tình trạng Xe Cà Phê 5AM: Bảo dưỡng hôm nay (${cartServiced ? 'Đã siết ốc ✓' : 'Chưa'}) · Dù che (${coffeeCart.umbrella ? 'Đã lắp ✓' : 'Chưa'}) · Bộ Ghế (${coffeeCart.seating ? 'Đã lắp ✓' : 'Chưa'}).`,
                            260
                        );
                    }
                },
                {
                    id: 'air_pump',
                    type: 'SHOP_PROP',
                    x: 196, y: 682, radius: 95,
                    clickRect: { x: 84, y: 588, w: 268, h: 88 },
                    hintX: 196, hintY: 568,
                    hint: '💨 Bơm hơi [E]',
                    label: '💨 Máy Nén Khí Bơm Hơi · Nhấn [E] bơm thử áp suất bánh xe',
                    action: () => {
                        GameAudio?.playClick();
                        showToast('💨 Xììì... Máy nén khí chạy rầm rầm, áp suất đủ chuẩn 3 ký bơm bánh xe đẩy căng đét!', 220);
                    }
                }
            ];
        }
    };

    // Danh sách các tiệm đã được thiết kế nội thất riêng (Đợt 1 + Đợt 2: Tiệm May + Cụm Hẻm 54)
    const CUSTOM_SHOPS = [TAILOR_SCENE, MARKET_CO_BA_SCENE, BREAKFAST_SCENE, REPAIR_SHOP_SCENE];

    function findCustomShop(shop) {
        if (!shop) return null;
        return CUSTOM_SHOPS.find((def) => def.match(shop)) || null;
    }

    // =========================================================================
    // 5. MODAL TỦ QUẦN ÁO & GƯƠNG THỬ ĐỒ (WARDROBE / MIRROR)
    // =========================================================================
    function openWardrobe(mode = 'home') {
        closeAllModals();
        wardrobeState.open = true;
        wardrobeState.mode = mode;
        wardrobeState.previewDirIndex = 0;
        wardrobeState.previewOutfit = null;
        wardrobeState.scrollOffset = 0;
        GameAudio?.playModalOpen();
    }

    function closeWardrobe() {
        wardrobeState.open = false;
        wardrobeState.previewOutfit = null;
    }

    function isWardrobeOpen() {
        return wardrobeState.open;
    }

    function drawWardrobeModal() {
        if (!wardrobeState.open) return;
        pRect(ctx, 0, 0, canvas.width, canvas.height, 'rgba(18, 13, 10, 0.78)');
        const title = wardrobeState.mode === 'tailor_mirror'
            ? '🪞 GƯƠNG THỬ ĐỒ · NHÀ MAY CHÚ TÁM'
            : '👗 TỦ QUẦN ÁO · NHÀ RIÊNG HẺM 54';

        drawStandardModalFrame({
            x: 138, y: 76, w: 724, h: 498,
            title, titleSize: 18, closeButton: false
        });

        // Cột trái: Gương soi nhân vật lớn (x: 164..394, y: 142..486)
        pOutlinedRect(ctx, 164, 142, 230, 344, '#6e4736');
        pOutlinedRect(ctx, 174, 152, 210, 242, '#c4e0e5', '#3e271c');
        pRect(ctx, 184, 162, 16, 120, 'rgba(255,255,255,0.28)');
        pRect(ctx, 206, 172, 8, 86, 'rgba(255,255,255,0.18)');
        pRect(ctx, 174, 340, 210, 54, '#cfa87e'); // nền sàn trong gương

        const previewCfg = wardrobeState.previewOutfit
            ? { ...playerConfig, outfits: [wardrobeState.previewOutfit], outfitIndex: 0 }
            : playerConfig;
        const previewDir = wardrobeState.dirs[wardrobeState.previewDirIndex] || 'down';
        drawBitmapCharacter(230, 224, previewCfg, previewDir, 0, false, 2.8);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe099';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        const shownName = wardrobeState.previewOutfit
            ? `Thử mẫu: ${wardrobeState.previewOutfit.name}`
            : (playerConfig.outfits[playerConfig.outfitIndex]?.name || 'Trang phục');
        ctx.fillText(shownName, 279, 418, 212);

        // Nút xoay 4 hướng
        pOutlinedRect(ctx, 182, 434, 90, 36, '#f0b643');
        pOutlinedRect(ctx, 286, 434, 90, 36, '#f0b643');
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
        ctx.fillText('◀ Xoay', 227, 457);
        ctx.fillText('Xoay ▶', 331, 457);

        // Cột phải: Danh sách trang phục đã sở hữu + phụ kiện
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText(`👕 TRANG PHỤC ĐÃ SỞ HỮU (${playerConfig.outfits.length})`, 418, 160);

        const maxVisible = 5;
        const maxScroll = Math.max(0, playerConfig.outfits.length - maxVisible);
        wardrobeState.scrollOffset = Math.max(0, Math.min(maxScroll, wardrobeState.scrollOffset));
        const visibleOutfits = playerConfig.outfits.slice(wardrobeState.scrollOffset, wardrobeState.scrollOffset + maxVisible);

        visibleOutfits.forEach((outfit, i) => {
            const realIdx = wardrobeState.scrollOffset + i;
            const ry = 172 + i * 44;
            const isEquipped = !wardrobeState.previewOutfit && playerConfig.outfitIndex === realIdx;
            pOutlinedRect(ctx, 418, ry, 418, 38, isEquipped ? '#b6e2a1' : '#fff3d6');
            // Ô màu áo + quần
            pOutlinedRect(ctx, 428, ry + 7, 24, 24, outfit.color);
            pRect(ctx, 438, ry + 19, 12, 10, outfit.shorts || '#333');
            ctx.textAlign = 'left';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13px 'Chakra Petch', sans-serif";
            ctx.fillText(outfit.name, 464, ry + 24, 260);
            ctx.textAlign = 'right';
            ctx.fillStyle = isEquipped ? '#1e6b3a' : '#7c4d34';
            ctx.fillText(isEquipped ? '✓ Đang mặc' : 'Bấm để mặc', 824, ry + 24);
        });

        if (maxScroll > 0) {
            pOutlinedRect(ctx, 742, 142, 42, 24, '#e6d2b5');
            pOutlinedRect(ctx, 792, 142, 42, 24, '#e6d2b5');
            ctx.textAlign = 'center';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText('▲', 763, 159);
            ctx.fillText('▼', 813, 159);
        }

        // Hàng phụ kiện
        ctx.textAlign = 'left';
        ctx.fillStyle = PAL.OUTLINE;
        ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
        ctx.fillText('👒 PHỤ KIỆN ĐỘI ĐẦU', 418, 414);

        playerConfig.accessories.forEach((acc, i) => {
            const ax = 418 + i * 141;
            const isSel = playerConfig.accessoryIndex === i;
            pOutlinedRect(ctx, ax, 424, 134, 42, isSel ? '#b6e2a1' : '#fff3d6');
            ctx.textAlign = 'center';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.fillText(acc.name, ax + 67, 450, 124);
        });

        // Nếu đang đứng ở Gương Tiệm May -> thêm nút mở nhanh Bảng Đặt May
        if (wardrobeState.mode === 'tailor_mirror') {
            pOutlinedRect(ctx, 270, 514, 210, 40, '#f0b643');
            ctx.textAlign = 'center';
            ctx.fillStyle = PAL.OUTLINE;
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText('🧵 Ra quầy Đặt May', 375, 539);

            pOutlinedRect(ctx, 510, 514, 180, 40, '#c84b31');
            ctx.fillStyle = '#ffffff';
            ctx.fillText('Đóng [Q]', 600, 539);
        } else {
            pOutlinedRect(ctx, 410, 514, 180, 40, '#c84b31');
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffffff';
            ctx.font = "bold 13.5px 'Chakra Petch', sans-serif";
            ctx.fillText('Đóng [Q]', 500, 539);
        }
    }

    function handleWardrobeClick(mx, my) {
        if (!wardrobeState.open) return false;
        // Nút xoay trái / phải
        if (mx >= 182 && mx <= 272 && my >= 434 && my <= 470) {
            wardrobeState.previewDirIndex = (wardrobeState.previewDirIndex + 3) % 4;
            GameAudio?.playClick();
            return true;
        }
        if (mx >= 286 && mx <= 376 && my >= 434 && my <= 470) {
            wardrobeState.previewDirIndex = (wardrobeState.previewDirIndex + 1) % 4;
            GameAudio?.playClick();
            return true;
        }
        // Cuộn danh sách nếu > 5 bộ
        const maxScroll = Math.max(0, playerConfig.outfits.length - 5);
        if (maxScroll > 0 && my >= 142 && my <= 166) {
            if (mx >= 742 && mx <= 784) {
                wardrobeState.scrollOffset = Math.max(0, wardrobeState.scrollOffset - 1);
                GameAudio?.playClick();
                return true;
            }
            if (mx >= 792 && mx <= 834) {
                wardrobeState.scrollOffset = Math.min(maxScroll, wardrobeState.scrollOffset + 1);
                GameAudio?.playClick();
                return true;
            }
        }
        // Chọn trang phục
        if (mx >= 418 && mx <= 836 && my >= 172 && my <= 392) {
            const rel = Math.floor((my - 172) / 44);
            const offsetInRow = (my - 172) % 44;
            const realIdx = wardrobeState.scrollOffset + rel;
            if (offsetInRow <= 38 && playerConfig.outfits[realIdx]) {
                playerConfig.outfitIndex = realIdx;
                wardrobeState.previewOutfit = null;
                GameAudio?.playClick();
                showToast(`👕 Đã mặc: ${playerConfig.outfits[realIdx].name}`, 160);
                return true;
            }
        }
        // Chọn phụ kiện
        if (my >= 424 && my <= 466 && mx >= 418 && mx <= 836) {
            const idx = Math.floor((mx - 418) / 141);
            if (playerConfig.accessories[idx]) {
                playerConfig.accessoryIndex = idx;
                GameAudio?.playClick();
                showToast(`👒 Đã đổi phụ kiện: ${playerConfig.accessories[idx].name}`, 160);
                return true;
            }
        }
        // Nút dưới cùng
        if (wardrobeState.mode === 'tailor_mirror') {
            if (mx >= 270 && mx <= 480 && my >= 514 && my <= 554) {
                closeWardrobe();
                useShopCounter();
                return true;
            }
            if (mx >= 510 && mx <= 690 && my >= 514 && my <= 554) {
                closeWardrobe();
                GameAudio?.playModalClose();
                return true;
            }
        } else {
            if (mx >= 410 && mx <= 590 && my >= 514 && my <= 554) {
                closeWardrobe();
                GameAudio?.playModalClose();
                return true;
            }
        }
        return true;
    }

    // =========================================================================
    // 6. CẬP NHẬT & VẼ CHUNG CHO NHÀ CỬA MỚI (CAMERA + Y-SORTING + TƯƠNG TÁC)
    // =========================================================================
    function findNearestInteractable(list) {
        const px = player.x + 18;
        const py = player.y + 24;
        let best = null;
        let bestDist = Infinity;
        for (const item of list) {
            const d = Math.hypot(px - item.x, py - item.y);
            if (d <= item.radius && d < bestDist) {
                bestDist = d;
                best = item;
            }
        }
        return best;
    }

    function getPlacedVisitors(scene, shop) {
        const visitors = getShopVisitors(shop);
        return visitors.map((npc, idx) => {
            const ov = typeof scene.placeVisitorOverride === 'function' ? scene.placeVisitorOverride(npc, shop) : null;
            let baseX, baseY, baseDir, isSeated, action, actionOpts;
            if (ov) {
                baseX = ov.x;
                baseY = ov.y;
                baseDir = ov.dir || 'down';
                isSeated = Boolean(ov.isSeated);
                action = ov.action || null;
                actionOpts = ov;
            } else {
                const spot = scene.visitorSpots[idx % scene.visitorSpots.length] || { x: 640 + idx * 60, y: 520, dir: 'down', isSeated: false };
                const extraOffset = idx >= scene.visitorSpots.length ? (idx - scene.visitorSpots.length + 1) * 44 : 0;
                baseX = spot.x + extraOffset;
                baseY = spot.y;
                baseDir = spot.dir || 'down';
                isSeated = Boolean(spot.isSeated);
                action = spot.action || null;
                actionOpts = spot;
            }
            const phase = (idx * 1.37) + (npc.id ? npc.id.length * 0.4 : 0);
            const pose = action ? computeActionPose(baseX, baseY, baseDir, action, phase, actionOpts) : null;
            return {
                npc,
                x: pose ? pose.x : baseX,
                y: pose ? pose.y : baseY,
                drawY: pose ? (pose.y - pose.bob) : baseY,
                dir: pose ? pose.dir : baseDir,
                animFrame: pose ? pose.animFrame : 0,
                isMoving: pose ? pose.isMoving : false,
                isSeated,
                pose
            };
        });
    }

    // --- NHÀ CỦA MÌNH (TỰ ĐỘNG THEO CẤP ĐỘ NHÀ houseLevel: 0 -> 1 -> 2) ---
    function enterHome(spawnType = 'door') {
        const scene = getActiveHomeScene();
        const sp = scene.spawns[spawnType] || scene.spawns.door;
        player.x = sp.x;
        player.y = sp.y;
        player.dir = sp.dir;
        nearbyInteractable = null;
        updateIndoorCamera(scene.width, scene.height, true);
    }

    function ensureValidHomePosition() {
        const scene = getActiveHomeScene();
        const b = scene.bounds;
        const outOfBounds = player.x < b.minX || player.x > b.maxX - player.size || player.y < b.minY || player.y > b.maxY - player.size;
        const stuck = checkWorldCollision(player.x, player.y, scene.colliders);
        if (outOfBounds || stuck) {
            enterHome('center');
        } else {
            updateIndoorCamera(scene.width, scene.height, true);
        }
    }

    function updateHome() {
        const scene = getActiveHomeScene();
        const b = scene.bounds;
        if (player.x < b.minX || player.x > b.maxX - player.size || player.y < b.minY || player.y > b.maxY - player.size ||
            checkWorldCollision(player.x, player.y, scene.colliders)) {
            enterHome('center');
        }
        updatePlayerMovement(b.minX, b.maxX, b.minY, b.maxY, scene.colliders);
        updateIndoorCamera(scene.width, scene.height, false);

        const interactables = scene.getInteractables();
        const best = findNearestInteractable(interactables);
        nearbyInteractable = best ? {
            type: best.type,
            label: best.label,
            hintX: best.hintX,
            hintY: best.hintY,
            hint: best.hint,
            action: best.action
        } : null;

        // Đi thẳng xuống thảm cửa ra phố -> tự ra ngoài giống Stardew Valley
        const footX = player.x + 18;
        const footY = player.y + player.size;
        const ez = scene.exitZone;
        if (!isAnyModalOpen() && footX >= ez.x && footX <= ez.x + ez.w && footY >= ez.y + 18 && (keys.s || keys.ArrowDown)) {
            leaveHome();
        }
    }

    function drawHome() {
        const scene = getActiveHomeScene();
        // Nền tối xung quanh căn nhà
        pRect(ctx, 0, 0, canvas.width, canvas.height, '#171215');

        ctx.save();
        ctx.translate(-Math.round(indoorCamera.x), -Math.round(indoorCamera.y));

        scene.drawBase(ctx);

        // Layer Y-sorted: đồ nội thất + nhân vật người chơi
        const renderables = scene.buildRenderables();
        renderables.push({
            sortY: player.y + 38,
            draw: () => {
                drawBitmapCharacter(player.x, player.y, playerConfig, player.dir, player.animFrame, player.isMoving, 1.5);
                drawPlayerNameLabel(player.x, player.y);
            }
        });
        renderables.sort((a, b) => a.sortY - b.sortY);
        for (const r of renderables) r.draw(ctx);

        scene.drawLighting(ctx);

        // Badge gợi ý nổi ngay trên đồ vật đang đứng gần
        if (!isAnyModalOpen() && nearbyInteractable?.hint && nearbyInteractable.hintX != null) {
            drawInteractiveHintBadge(ctx, nearbyInteractable.hintX, nearbyInteractable.hintY, nearbyInteractable.hint);
        }

        ctx.restore();

        // Thanh mẹo gọn bên dưới theo cấp nhà hiện tại
        pOutlinedRect(ctx, 14, canvas.height - 38, 760, 30, '#ecd3ab');
        ctx.font = "bold 11.5px 'Chakra Petch', sans-serif";
        ctx.fillStyle = PAL.OUTLINE;
        ctx.textAlign = 'left';
        ctx.fillText(scene.tipText, 24, canvas.height - 19, 740);

        if (vipRushTimer > 0) {
            const secsLeft = Math.ceil(vipRushTimer / 60);
            pOutlinedRect(ctx, 14, activeDeliveryOrder ? 152 : 118, 260, 26, '#f0b643');
            ctx.fillStyle = '#7b241c';
            ctx.font = "bold 12px 'Chakra Petch', sans-serif";
            ctx.textAlign = 'left';
            ctx.fillText(`🔥 GIỜ CAO ĐIỂM VIP (${secsLeft}s · Khách x1.6)`, 24, (activeDeliveryOrder ? 152 : 118) + 17);
        }

        drawInteractionBanner();
        drawGuideCompassAndBeacon();
        drawMinimalHUD(scene.hudTitle);
        drawToastOverlay();
        drawMapModal();
        drawNPCSchedule();
        drawWallCalendar();
        drawTVModal();
        drawPCModal();
        drawWardrobeModal();
        drawSleepSummaryModal();
    }

    function handleHomeClick(mouseX, mouseY) {
        if (wardrobeState.open) return handleWardrobeClick(mouseX, mouseY);
        if (isAnyModalOpen()) return false;
        const scene = getActiveHomeScene();
        const wx = mouseX + indoorCamera.x;
        const wy = mouseY + indoorCamera.y;
        const list = scene.getInteractables();
        for (const item of list) {
            const r = item.clickRect;
            if (r && wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
                if (item.action) {
                    item.action();
                } else {
                    triggerInteractable({ type: item.type, label: item.label });
                }
                return true;
            }
        }
        return false;
    }

    function getHomeGuidePoint(kind) {
        const scene = getActiveHomeScene();
        if (kind === 'BED') return scene.guideBed;
        if (kind === 'EXIT') return scene.guideExit;
        return { x: scene.width / 2, y: scene.height / 2 };
    }

    // --- CỬA TIỆM CHI TIẾT (ĐỢT 1: TIỆM MAY) ---
    function enterShop(shop) {
        const scene = findCustomShop(shop);
        if (!scene) return false;
        player.x = scene.spawn.x;
        player.y = scene.spawn.y;
        player.dir = scene.spawn.dir || 'up';
        nearbyInteractable = null;
        updateIndoorCamera(scene.width, scene.height, true);
        // Chủ tiệm chào ngay khi khách vừa mở cửa bước vào!
        if (typeof scene.onEnter === 'function') {
            scene.onEnter(shop);
        } else if (scene.id === 'TIEM_MAY') {
            const hasReady = Array.from(tailoringOrders.values()).some((d) => playerStats.day >= d);
            setShopBubble(
                hasReady ? 'Chào cháu! Có áo may xong rồi nè!' : 'Chào cháu ghé Nhà May Chú Tám!',
                680, 186, 220
            );
        }
        return true;
    }

    function updateShop(shop) {
        const scene = findCustomShop(shop);
        if (!scene) return false;

        if (!shopIsOpen(shop)) {
            const name = shop.name;
            leaveShop();
            showToast(`${name} đã đóng cửa.`);
            return true;
        }

        if (indoorShop && indoorShop.rental) updateShopCustomers();
        if (typeof scene.update === 'function') scene.update(shop);
        if (activeShopGreet.timer > 0) activeShopGreet.timer = Math.max(0, activeShopGreet.timer - dt);
        if (playerDanceTimer > 0) {
            if (player.isMoving || isAnyModalOpen()) playerDanceTimer = 0;
            else playerDanceTimer = Math.max(0, playerDanceTimer - dt);
        }

        // Colliders gồm đồ đạc + NPC khách ghé tiệm
        const placedVisitors = getPlacedVisitors(scene, shop);
        const baseColliders = typeof scene.getColliders === 'function' ? scene.getColliders(shop) : scene.colliders;
        const cols = baseColliders.slice();
        placedVisitors.forEach((v) => {
            if (!v.isSeated) {
                cols.push({ x: v.x + 6, y: v.y + 18, w: 24, h: 18, dynamic: true });
            }
        });

        const b = scene.bounds;
        if (checkWorldCollision(player.x, player.y, baseColliders)) {
            player.x = scene.spawn.x;
            player.y = scene.spawn.y;
        }
        updatePlayerMovement(b.minX, b.maxX, b.minY, b.maxY, cols);
        updateIndoorCamera(scene.width, scene.height, false);

        // Tính tương tác gần nhất (ưu tiên NPC khách, đồ vật/chủ tiệm, cửa ra)
        const interactables = scene.getInteractables(shop);
        placedVisitors.forEach((v) => {
            interactables.push({
                id: `visitor_${v.npc.id}`,
                type: 'NPC',
                x: v.x + 18,
                y: v.y + 24,
                radius: 78,
                clickRect: { x: v.x - 6, y: v.y - 12, w: 48, h: 64 },
                hintX: v.x + 18,
                hintY: v.y - 36,
                hint: `💬 ${v.npc.name} [E]`,
                label: `💬 ${v.npc.name} (${v.npc.role}) · Nhấn [E] để trò chuyện`,
                action: () => openNPCDialogue(v.npc)
            });
        });

        const ez = scene.exitZone;
        interactables.push({
            id: 'shop_exit',
            type: 'SHOP_EXIT',
            x: ez.x + ez.w / 2,
            y: ez.y + 16,
            radius: 78,
            clickRect: ez,
            hintX: ez.x + ez.w / 2,
            hintY: ez.y - 26,
            hint: '🚪 Ra ngoài [E]',
            label: '🚪 Cửa Ra Phố · Nhấn [E], [Q] hoặc đi xuống để ra ngoài',
            action: () => leaveShop()
        });

        const best = findNearestInteractable(interactables);
        nearbyInteractable = best ? {
            type: best.type,
            label: best.label,
            hintX: best.hintX,
            hintY: best.hintY,
            hint: best.hint,
            action: best.action
        } : null;

        // Đi xuống thảm cửa để tự động ra phố
        const footX = player.x + 18;
        const footY = player.y + player.size;
        if (!isAnyModalOpen() && footX >= ez.x && footX <= ez.x + ez.w && footY >= ez.y + 18 && (keys.s || keys.ArrowDown)) {
            leaveShop();
        }
        return true;
    }

    function drawShop(shop) {
        const scene = findCustomShop(shop);
        if (!scene) return false;

        pRect(ctx, 0, 0, canvas.width, canvas.height, '#161116');

        ctx.save();
        ctx.translate(-Math.round(indoorCamera.x), -Math.round(indoorCamera.y));

        scene.drawBase(ctx, shop);

        // Gom toàn bộ vật thể có chiều sâu Y-Sorting
        const renderables = scene.buildRenderables(shop);

        // NPC chủ tiệm & thợ phụ (hỗ trợ danh sách động cho quán thuê có nhân viên!)
        const shopkeepers = typeof scene.getShopkeepers === 'function' ? scene.getShopkeepers(shop) : (scene.shopkeepers || []);
        shopkeepers.forEach((sk) => {
            renderables.push({
                sortY: sk.y + 38,
                draw: (c) => drawShopkeeperNPC(c, sk, player.x, player.y)
            });
        });

        // NPC khách nền / vũ công / ban nhạc sân khấu (giúp bar, club, nhà hát luôn sôi động!)
        const ambientActors = typeof scene.getAmbientActors === 'function' ? scene.getAmbientActors(shop) : (scene.ambientActors || []);
        ambientActors.forEach((act, idx) => {
            const pose = act.action ? computeActionPose(act.x, act.y, act.dir || 'down', act.action, act.phase ?? idx * 1.1, act) : null;
            const ax = pose ? pose.x : act.x;
            const ay = pose ? pose.y : act.y;
            const drawY = pose ? (pose.y - pose.bob) : act.y;
            renderables.push({
                sortY: ay + 38,
                draw: (c) => {
                    drawBitmapCharacter(ax, drawY, {
                        genderIndex: act.genderIndex || 0,
                        look: act.look,
                        outfitIndex: 0,
                        outfits: [{ color: act.shirt, shadow: act.shadow, shorts: act.shorts || '#212529' }],
                        accessoryIndex: 0,
                        accessories: [{ type: act.accessory || 'none' }]
                    }, pose ? pose.dir : (act.dir || 'down'), pose ? pose.animFrame : 0, pose ? pose.isMoving : false, 1.42, Boolean(act.isSeated));
                    if (pose) drawActionPropAndEmote(c, ax, drawY, pose);
                }
            });
        });

        // NPC khách ghé tiệm theo lịch trình (có đầy đủ hành động nhảy, hát, DJ, cụng ly, vỗ tay!)
        const placedVisitors = getPlacedVisitors(scene, shop);
        placedVisitors.forEach((v) => {
            renderables.push({
                sortY: v.y + 38,
                draw: (c) => {
                    drawBitmapCharacter(v.x, v.drawY, {
                        genderIndex: v.npc.genderIndex,
                        look: v.npc.look,
                        outfitIndex: 0,
                        outfits: [{ color: v.npc.shirt, shadow: v.npc.shadow, shorts: v.npc.shorts }],
                        accessoryIndex: 0,
                        accessories: [{ type: v.npc.accessory || 'none' }]
                    }, v.dir, v.animFrame, v.isMoving, 1.45, v.isSeated);
                    if (v.pose) drawActionPropAndEmote(c, v.x, v.drawY, v.pose);
                    c.save();
                    c.font = "bold 11.5px 'Chakra Petch', sans-serif";
                    const tw = c.measureText(v.npc.name).width + 12;
                    pRect(c, Math.round(v.x + 18 - tw / 2), Math.round(v.drawY - 18), Math.round(tw), 16, 'rgba(43,29,22,0.75)');
                    c.textAlign = 'center';
                    c.fillStyle = '#fff3d6';
                    c.fillText(v.npc.name, Math.round(v.x + 18), Math.round(v.drawY - 6));
                    c.restore();
                }
            });
        });

        // Nhân vật người chơi (hỗ trợ cả hiệu ứng nhún nhảy khi quẩy trên sàn LED!)
        renderables.push({
            sortY: player.y + 38,
            draw: (c) => {
                if (playerDanceTimer > 0 && !player.isMoving) {
                    const pPose = computeActionPose(player.x, player.y, player.dir, 'dance', 0.2, { rangeX: 10 });
                    drawBitmapCharacter(pPose.x, pPose.y - pPose.bob, playerConfig, pPose.dir, pPose.animFrame, true, 1.5);
                    drawActionPropAndEmote(c, pPose.x, pPose.y - pPose.bob, pPose);
                    drawPlayerNameLabel(pPose.x, pPose.y - pPose.bob);
                } else {
                    drawBitmapCharacter(player.x, player.y, playerConfig, player.dir, player.animFrame, player.isMoving, 1.5);
                    drawPlayerNameLabel(player.x, player.y);
                }
            }
        });

        renderables.sort((a, b) => a.sortY - b.sortY);
        for (const r of renderables) r.draw(ctx);

        if (scene.drawLighting) scene.drawLighting(ctx, shop);

        // Bong bóng lời chào của Chủ tiệm
        if (activeShopGreet.timer > 0 && activeShopGreet.text) {
            drawSpeechBubbleWorld(ctx, activeShopGreet.x, activeShopGreet.y, activeShopGreet.text);
        }

        // Badge tương tác nổi trên vật đang đứng gần
        if (!isAnyModalOpen() && nearbyInteractable?.hint && nearbyInteractable.hintX != null) {
            drawInteractiveHintBadge(ctx, nearbyInteractable.hintX, nearbyInteractable.hintY, nearbyInteractable.hint);
        }

        ctx.restore();

        // Nút Ra ngoài nhanh cố định ở góc dưới phải (và nút Quản lý quán [K] nếu là quán thuê của người chơi)
        if (shop.rental) {
            pOutlinedRect(ctx, canvas.width - 322, canvas.height - 46, 156, 34, '#f0b643');
            ctx.textAlign = 'center';
            ctx.font = "bold 12.5px 'Chakra Petch', sans-serif";
            ctx.fillStyle = PAL.OUTLINE;
            ctx.fillText('⚙️ Quản lý [K]', canvas.width - 244, canvas.height - 24, 146);
        }
        pOutlinedRect(ctx, canvas.width - 156, canvas.height - 46, 142, 34, '#6e432c');
        ctx.textAlign = 'center';
        ctx.font = "bold 13px 'Chakra Petch', sans-serif";
        ctx.fillStyle = '#fff6e5';
        ctx.fillText('🚪 Ra ngoài [Q]', canvas.width - 85, canvas.height - 24, 132);

        drawInteractionBanner();
        const hudShopName = (shop.rental && businesses[shop.rental.id]?.customName)
            ? businesses[shop.rental.id].customName
            : shop.name;
        drawMinimalHUD(hudShopName);
        drawGuideCompassAndBeacon();
        if (showShopMenu) drawShopMenu();
        if (showManagementModal) drawManagementModal();
        if (showBankModal) drawBankModal();
        drawWardrobeModal();
        drawDialogueModal();
        drawMarketModal();
        drawBrewModal();
        drawSleepSummaryModal();
        drawToastOverlay();
        drawScreenPopups();
        return true;
    }

    function interactShop() {
        if (!nearbyInteractable) return false;
        if (typeof nearbyInteractable.action === 'function') {
            nearbyInteractable.action();
            return true;
        }
        return false;
    }

    function handleShopClick(shop, mouseX, mouseY) {
        const scene = findCustomShop(shop);
        if (!scene) return false;

        if (wardrobeState.open) return handleWardrobeClick(mouseX, mouseY);

        // Nút Quản lý quán [K] góc dưới phải (nếu là quán của người chơi)
        if (shop.rental && mouseX >= canvas.width - 322 && mouseX <= canvas.width - 166 &&
            mouseY >= canvas.height - 46 && mouseY <= canvas.height - 12) {
            closeAllModals();
            selectedManagementShop = shop.rental;
            showManagementModal = true;
            GameAudio?.playModalOpen();
            return true;
        }
        // Nút Ra ngoài góc dưới phải
        if (mouseX >= canvas.width - 156 && mouseX <= canvas.width - 14 &&
            mouseY >= canvas.height - 46 && mouseY <= canvas.height - 12) {
            leaveShop();
            return true;
        }

        const wx = mouseX + indoorCamera.x;
        const wy = mouseY + indoorCamera.y;

        // Kiểm tra click NPC khách ghé tiệm
        const placedVisitors = getPlacedVisitors(scene, shop);
        for (const v of placedVisitors) {
            if (wx >= v.x - 10 && wx <= v.x + 46 && wy >= v.y - 16 && wy <= v.y + 52) {
                openNPCDialogue(v.npc);
                return true;
            }
        }

        // Kiểm tra click đồ vật / quầy / ma-nơ-canh / gương / cửa ra
        const interactables = scene.getInteractables(shop);
        interactables.push({
            clickRect: scene.exitZone,
            action: () => leaveShop()
        });
        for (const item of interactables) {
            const r = item.clickRect;
            if (r && wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
                if (item.action) item.action();
                return true;
            }
        }
        return true;
    }

    function getShopGuidePoint(shop, kind) {
        const scene = findCustomShop(shop);
        if (!scene) return null;
        if (kind === 'EXIT') return { x: scene.exitZone.x + scene.exitZone.w / 2, y: scene.exitZone.y + 16 };
        if (kind === 'COUNTER' && scene.guideCounter) return scene.guideCounter;
        return { x: scene.width / 2, y: 260 };
    }

    function isCameraActive() {
        return currentGameState === GAME_STATES.PLAYING_HOME || Boolean(findCustomShop(indoorShop));
    }

    function registerShopScene(scene) {
        if (!scene || !scene.id) return;
        const idx = CUSTOM_SHOPS.findIndex((s) => s.id === scene.id);
        if (idx >= 0) CUSTOM_SHOPS[idx] = scene;
        else CUSTOM_SHOPS.push(scene);
    }

    // =========================================================================
    // 7. XUẤT API CHO GAME.JS & CÁC MODULE NỘI THẤT MỞ RỘNG (interiors_city.js, interiors_night.js)
    // =========================================================================
    window.GameInteriors = {
        camera: indoorCamera,
        registerShop: registerShopScene,
        getAllShopScenes: () => CUSTOM_SHOPS.slice(),
        setShopBubble,
        triggerPlayerDance,
        draw: {
            drawWoodPlankFloor,
            drawSaigonBongTileFloor,
            drawCheckerTileFloor,
            drawOrnateRug,
            drawIndoorWindow,
            drawWindowSunShaft,
            drawWarmLampPool,
            drawPartitionWall,
            drawFloorLamp,
            drawFittingBooth,
            drawFullLengthMirror,
            drawGarmentRack,
            drawWaitingSofaAndTable,
            drawProduceCrateIsland,
            drawBanhMiGlassCase
        },
        hasCustomShop: (shop) => Boolean(findCustomShop(shop)),
        getShopSceneId: (shop) => findCustomShop(shop)?.id || null,
        isCameraActive,
        enterHome,
        ensureValidHomePosition,
        updateHome,
        drawHome,
        handleHomeClick,
        getHomeGuidePoint,
        enterShop,
        updateShop,
        drawShop,
        interactShop,
        handleShopClick,
        getShopGuidePoint,
        openWardrobe,
        closeWardrobe,
        isWardrobeOpen,
        drawWardrobeModal,
        handleWardrobeClick
    };
})();
