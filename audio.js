// audio.js - Hệ thống âm thanh Web Audio API đa khu vực & đa nội thất cho 5AM (BGM tách riêng SFX, 21 bản nhạc tổng hợp)
(function () {
    // =========================================================================
    // KHO 21 BẢN NHẠC NỀN PROCEDURAL (32 STEP HOẶC 24 STEP WALTZ 3/4)
    // Mỗi bài có bộ nhạc cụ, nhịp trống, tempo và giai điệu A/B riêng biệt.
    // =========================================================================
    const BGM_THEMES = {
        menu: {
            title: 'Bình Minh 5AM',
            stepDur: 0.23,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.11,
            chordVol: 0.055,
            bassVol: 0.11,
            chords: [
                [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59],
                [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 59]
            ],
            melody: [
                76, 0, 72, 74, 76, 0, 79, 0, 74, 0, 72, 69, 72, 0, 67, 0,
                77, 0, 76, 74, 79, 0, 81, 79, 76, 0, 74, 72, 74, 0, 72, 0
            ],
            accent: [
                0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0,
                0, 0, 0, 0, 86, 0, 0, 0, 0, 0, 84, 0, 0, 0, 79, 0
            ],
            bass: [
                41, 0, 0, 41, 40, 0, 0, 40, 38, 0, 0, 38, 36, 0, 0, 36,
                41, 0, 0, 41, 43, 0, 0, 43, 40, 0, 0, 40, 36, 0, 43, 0
            ]
        },

        home: {
            title: 'Góc Phòng Hẻm 54',
            stepDur: 0.26,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.105,
            chordVol: 0.05,
            bassVol: 0.10,
            chords: [
                [48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 55],
                [48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 53]
            ],
            melody: [
                67, 0, 72, 0, 71, 0, 69, 67, 65, 0, 69, 0, 67, 0, 64, 0,
                72, 0, 74, 76, 72, 0, 69, 0, 65, 67, 69, 72, 71, 0, 67, 0
            ],
            accent: [
                0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0,
                0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 79, 0
            ],
            bass: [
                36, 0, 0, 36, 33, 0, 0, 33, 29, 0, 0, 29, 31, 0, 0, 31,
                36, 0, 43, 0, 33, 0, 40, 0, 29, 0, 36, 0, 31, 0, 38, 0
            ]
        },

        alley_day: {
            title: 'Nắng Sớm Hẻm Sài Gòn',
            stepDur: 0.185,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'marimba',
            drumStyle: 'street',
            melVol: 0.11,
            chordVol: 0.048,
            bassVol: 0.115,
            chords: [
                [48, 52, 55, 57], [43, 47, 50, 55], [45, 48, 52, 55], [41, 45, 48, 53],
                [48, 52, 55, 60], [41, 45, 48, 52], [43, 47, 50, 55], [48, 52, 55, 59]
            ],
            melody: [
                72, 74, 76, 0, 79, 0, 76, 74, 72, 0, 69, 72, 74, 0, 72, 0,
                76, 79, 81, 0, 79, 76, 74, 72, 74, 0, 76, 74, 72, 0, 0, 0
            ],
            accent: [
                0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 79, 0,
                0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 81, 0, 79, 0, 76, 0
            ],
            bass: [
                36, 0, 43, 0, 31, 0, 38, 0, 33, 0, 40, 0, 29, 0, 36, 0,
                36, 0, 43, 0, 29, 0, 36, 0, 31, 0, 38, 43, 36, 0, 31, 0
            ]
        },

        alley_night: {
            title: 'Hẻm Đêm Lên Đèn',
            stepDur: 0.245,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'lofi',
            melVol: 0.10,
            chordVol: 0.05,
            bassVol: 0.12,
            chords: [
                [50, 53, 57, 60], [43, 47, 53, 57], [48, 52, 55, 59], [45, 49, 55, 58],
                [50, 53, 57, 60], [41, 45, 48, 52], [43, 47, 50, 53], [48, 52, 55, 59]
            ],
            melody: [
                69, 0, 72, 74, 0, 71, 69, 0, 67, 0, 71, 72, 0, 67, 64, 0,
                69, 72, 74, 0, 76, 0, 74, 72, 71, 0, 69, 67, 67, 0, 0, 0
            ],
            accent: [
                0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0,
                0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 76, 0
            ],
            bass: [
                38, 0, 0, 38, 31, 0, 0, 31, 36, 0, 0, 36, 33, 0, 0, 33,
                38, 0, 0, 38, 29, 0, 0, 29, 31, 0, 0, 38, 36, 0, 0, 31
            ]
        },

        uptown: {
            title: 'Phố Thịnh Vượng',
            stepDur: 0.21,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'marimba',
            drumStyle: 'bossa',
            melVol: 0.11,
            chordVol: 0.048,
            bassVol: 0.115,
            chords: [
                [53, 57, 60, 64], [50, 53, 57, 60], [55, 59, 62, 65], [52, 55, 59, 62],
                [53, 57, 60, 64], [57, 60, 64, 67], [50, 53, 57, 62], [55, 59, 62, 67]
            ],
            melody: [
                76, 0, 74, 72, 74, 0, 69, 0, 71, 74, 77, 0, 76, 0, 72, 0,
                77, 0, 79, 81, 79, 0, 76, 74, 72, 74, 76, 0, 74, 0, 71, 0
            ],
            accent: [
                0, 0, 81, 0, 0, 0, 77, 0, 0, 0, 0, 79, 0, 0, 76, 0,
                0, 0, 0, 84, 0, 0, 81, 0, 0, 0, 0, 79, 0, 0, 0, 0
            ],
            bass: [
                41, 0, 0, 41, 38, 0, 0, 38, 43, 0, 0, 43, 40, 0, 0, 40,
                41, 0, 0, 41, 45, 0, 0, 45, 38, 0, 0, 38, 43, 0, 40, 0
            ]
        },

        downtown: {
            title: 'Nhịp Sống Đại Lộ',
            stepDur: 0.16,
            stepsPerBar: 4,
            melInst: 'synth_pop',
            chordInst: 'epiano',
            bassInst: 'club_bass',
            accentInst: 'marimba',
            drumStyle: 'funk',
            melVol: 0.11,
            chordVol: 0.048,
            bassVol: 0.13,
            chords: [
                [50, 53, 57, 60], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67],
                [50, 53, 57, 62], [55, 59, 62, 67], [53, 57, 60, 64], [55, 59, 62, 65]
            ],
            melody: [
                77, 0, 76, 74, 79, 0, 77, 74, 76, 0, 74, 72, 76, 79, 81, 0,
                77, 79, 81, 0, 83, 0, 79, 77, 76, 0, 77, 79, 74, 0, 72, 0
            ],
            accent: [
                0, 0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, 0, 84, 0,
                0, 0, 0, 84, 0, 0, 0, 0, 0, 81, 0, 0, 79, 0, 0, 0
            ],
            bass: [
                38, 0, 38, 45, 43, 0, 41, 43, 40, 0, 40, 47, 45, 0, 43, 40,
                38, 0, 45, 38, 43, 0, 47, 43, 41, 0, 45, 41, 43, 0, 38, 40
            ]
        },

        district1_night: {
            title: 'Quận 1 · Phố Đêm Neon',
            stepDur: 0.155,
            stepsPerBar: 4,
            melInst: 'synth_pop',
            chordInst: 'pad',
            bassInst: 'club_bass',
            accentInst: 'club_lead',
            drumStyle: 'synthwave',
            melVol: 0.11,
            chordVol: 0.05,
            bassVol: 0.145,
            chords: [
                [45, 48, 52, 55], [41, 45, 48, 52], [48, 52, 55, 59], [43, 47, 50, 55],
                [45, 48, 52, 57], [41, 45, 48, 53], [50, 53, 57, 60], [40, 44, 47, 52]
            ],
            melody: [
                76, 0, 72, 76, 79, 0, 76, 0, 74, 0, 72, 71, 72, 0, 67, 0,
                81, 0, 79, 76, 77, 0, 76, 74, 76, 0, 74, 72, 71, 0, 76, 0
            ],
            accent: [
                0, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 79, 0,
                0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 79, 0, 83, 0
            ],
            bass: [
                33, 33, 45, 33, 29, 29, 41, 29, 36, 36, 48, 36, 31, 31, 43, 31,
                33, 33, 45, 33, 29, 29, 41, 29, 38, 38, 50, 38, 28, 28, 40, 43
            ]
        },

        club: {
            title: 'Skyline Club · Đêm Cháy Phố',
            stepDur: 0.118, // ~127 BPM 16th-note EDM/House cực sung!
            stepsPerBar: 4,
            melInst: 'club_lead',
            chordInst: 'saw_stab',
            bassInst: 'club_bass',
            accentInst: 'synth_pop',
            drumStyle: 'club',
            melVol: 0.135,
            chordVol: 0.055,
            bassVol: 0.175,
            chords: [
                [45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 60], [43, 47, 50, 55],
                [45, 48, 52, 57], [41, 45, 48, 53], [50, 53, 57, 62], [40, 44, 47, 52]
            ],
            melody: [
                76, 0, 76, 79, 81, 0, 79, 76, 72, 0, 72, 76, 79, 0, 76, 74,
                81, 0, 81, 84, 83, 0, 81, 79, 76, 79, 81, 0, 79, 0, 76, 74
            ],
            accent: [
                0, 69, 0, 72, 0, 69, 0, 76, 0, 65, 0, 69, 0, 67, 0, 71,
                0, 69, 0, 72, 0, 74, 0, 76, 0, 74, 0, 77, 0, 76, 79, 83
            ],
            bass: [
                33, 0, 45, 33, 29, 0, 41, 29, 36, 0, 48, 36, 31, 0, 43, 31,
                33, 0, 45, 33, 29, 0, 41, 29, 38, 0, 50, 38, 28, 40, 31, 43
            ]
        },

        rooftop_chill: {
            title: 'Đêm Sân Thượng & Phố Nướng',
            stepDur: 0.195,
            stepsPerBar: 4,
            melInst: 'pluck',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'epiano',
            drumStyle: 'lofi',
            melVol: 0.115,
            chordVol: 0.05,
            bassVol: 0.125,
            chords: [
                [48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 55],
                [48, 52, 55, 59], [40, 43, 47, 52], [41, 45, 48, 52], [43, 47, 50, 55]
            ],
            melody: [
                72, 0, 76, 79, 76, 0, 72, 0, 74, 76, 77, 0, 74, 0, 71, 0,
                76, 0, 79, 81, 79, 0, 76, 74, 72, 0, 74, 76, 74, 0, 72, 0
            ],
            accent: [
                0, 0, 0, 0, 0, 79, 0, 0, 0, 0, 0, 77, 0, 0, 0, 0,
                0, 0, 0, 84, 0, 0, 0, 0, 0, 76, 0, 0, 79, 0, 0, 0
            ],
            bass: [
                36, 0, 0, 36, 33, 0, 0, 33, 38, 0, 0, 38, 31, 0, 38, 0,
                36, 0, 0, 36, 40, 0, 0, 40, 29, 0, 0, 29, 31, 0, 38, 0
            ]
        },

        park: {
            title: 'Hồ Sen Công Viên',
            stepDur: 0.215,
            stepsPerBar: 4,
            melInst: 'marimba',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.115,
            chordVol: 0.05,
            bassVol: 0.10,
            chords: [
                [53, 57, 60, 64], [48, 52, 55, 60], [50, 53, 57, 60], [48, 52, 55, 59],
                [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64], [53, 57, 60, 64]
            ],
            melody: [
                77, 0, 81, 79, 76, 0, 72, 0, 74, 77, 76, 74, 72, 0, 67, 0,
                77, 79, 81, 0, 84, 0, 81, 79, 76, 0, 79, 76, 77, 0, 72, 0
            ],
            accent: [
                0, 0, 0, 84, 0, 0, 79, 0, 0, 0, 0, 81, 0, 0, 76, 0,
                0, 0, 0, 86, 0, 0, 84, 0, 0, 0, 81, 0, 0, 0, 77, 0
            ],
            bass: [
                41, 0, 48, 0, 36, 0, 43, 0, 38, 0, 45, 0, 36, 0, 43, 0,
                41, 0, 48, 0, 43, 0, 50, 0, 40, 0, 47, 0, 41, 0, 36, 0
            ]
        },

        festival: {
            title: 'Quảng Trường Lễ Hội',
            stepDur: 0.155,
            stepsPerBar: 4,
            melInst: 'marimba',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'synth_pop',
            drumStyle: 'street',
            melVol: 0.125,
            chordVol: 0.055,
            bassVol: 0.13,
            chords: [
                [53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69], [55, 59, 62, 67],
                [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64], [53, 57, 60, 65]
            ],
            melody: [
                77, 79, 81, 79, 77, 74, 72, 74, 77, 79, 81, 84, 81, 79, 77, 0,
                84, 81, 79, 81, 84, 86, 84, 81, 79, 77, 76, 79, 77, 0, 81, 0
            ],
            accent: [
                0, 0, 84, 0, 0, 0, 79, 0, 0, 0, 86, 0, 0, 0, 84, 0,
                0, 0, 88, 0, 0, 0, 86, 0, 0, 0, 83, 0, 84, 0, 0, 0
            ],
            bass: [
                41, 0, 41, 45, 43, 0, 43, 47, 45, 0, 45, 48, 43, 0, 43, 38,
                41, 0, 45, 48, 43, 0, 47, 50, 40, 0, 43, 47, 41, 0, 48, 41
            ]
        },

        elderly: {
            title: 'Phố Cổ Hoa Giấy',
            stepDur: 0.31, // Chậm rãi, du dương nhịp Waltz 3/4 (24 step = 8 ô nhịp 3 phách)
            stepsPerBar: 3,
            melInst: 'piano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.11,
            chordVol: 0.055,
            bassVol: 0.095,
            chords: [
                [48, 52, 55, 59], [45, 48, 52, 57], [50, 53, 57, 60], [43, 47, 50, 55],
                [52, 55, 59, 64], [45, 48, 52, 55], [41, 45, 48, 53], [43, 47, 50, 55]
            ],
            melody: [
                72, 76, 79, 76, 74, 72, 74, 0, 69, 71, 0, 67,
                76, 79, 81, 79, 76, 72, 74, 72, 69, 71, 0, 67
            ],
            accent: [
                0, 0, 84, 0, 0, 81, 0, 0, 77, 0, 0, 79,
                0, 0, 84, 0, 0, 81, 0, 0, 77, 0, 0, 74
            ],
            bass: [
                36, 48, 48, 33, 45, 45, 38, 50, 50, 31, 43, 43,
                40, 52, 52, 33, 45, 45, 29, 41, 41, 31, 43, 43
            ]
        },

        breeze_sea: {
            title: 'Gió Biển & Bãi Sau',
            stepDur: 0.19,
            stepsPerBar: 4,
            melInst: 'marimba',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'pluck',
            drumStyle: 'bossa',
            melVol: 0.115,
            chordVol: 0.05,
            bassVol: 0.115,
            chords: [
                [48, 52, 55, 59], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59],
                [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 67]
            ],
            melody: [
                76, 0, 79, 76, 74, 0, 77, 74, 71, 74, 79, 0, 76, 0, 72, 0,
                81, 0, 79, 76, 79, 0, 76, 74, 74, 76, 77, 0, 74, 0, 79, 0
            ],
            accent: [
                0, 72, 0, 0, 0, 74, 0, 0, 0, 71, 0, 74, 0, 72, 0, 0,
                0, 77, 0, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, 71, 74, 0
            ],
            bass: [
                36, 0, 0, 43, 38, 0, 0, 45, 43, 0, 0, 38, 36, 0, 43, 0,
                41, 0, 0, 48, 40, 0, 0, 47, 38, 0, 0, 45, 43, 0, 38, 0
            ]
        },

        dalat: {
            title: 'Sương Mù Phố Dốc Đà Lạt',
            stepDur: 0.255,
            stepsPerBar: 4,
            melInst: 'pluck',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.115,
            chordVol: 0.055,
            bassVol: 0.095,
            chords: [
                [45, 48, 52, 55], [41, 45, 48, 52], [48, 52, 55, 59], [43, 47, 50, 55],
                [50, 53, 57, 60], [45, 48, 52, 55], [41, 45, 48, 52], [40, 44, 47, 52]
            ],
            melody: [
                76, 0, 72, 69, 72, 0, 74, 0, 76, 79, 76, 72, 74, 0, 71, 0,
                77, 0, 76, 74, 72, 0, 69, 72, 74, 0, 72, 69, 71, 0, 68, 0
            ],
            accent: [
                0, 81, 0, 0, 0, 77, 0, 0, 0, 84, 0, 0, 0, 79, 0, 0,
                0, 81, 0, 0, 0, 76, 0, 0, 0, 77, 0, 0, 0, 76, 0, 0
            ],
            bass: [
                33, 0, 40, 0, 29, 0, 36, 0, 36, 0, 43, 0, 31, 0, 38, 0,
                38, 0, 45, 0, 33, 0, 40, 0, 29, 0, 36, 0, 28, 0, 35, 0
            ]
        },

        mekong: {
            title: 'Chợ Nổi Miền Tây',
            stepDur: 0.18,
            stepsPerBar: 4,
            melInst: 'pluck',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'marimba',
            drumStyle: 'street',
            melVol: 0.12,
            chordVol: 0.045,
            bassVol: 0.115,
            // Thang âm ngũ cung Nam Bộ (C D E G A) tươi rộn rã
            chords: [
                [48, 52, 55, 57], [50, 55, 57, 62], [45, 48, 52, 55], [43, 48, 50, 55],
                [48, 52, 55, 60], [50, 55, 57, 62], [45, 50, 52, 57], [48, 52, 55, 57]
            ],
            melody: [
                72, 74, 76, 79, 76, 74, 72, 69, 72, 0, 74, 76, 79, 0, 74, 0,
                81, 79, 76, 74, 76, 79, 81, 84, 79, 76, 74, 72, 74, 76, 72, 0
            ],
            accent: [
                0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 79, 0,
                0, 0, 84, 0, 0, 0, 88, 0, 0, 0, 81, 0, 0, 0, 79, 0
            ],
            bass: [
                36, 0, 43, 0, 38, 0, 45, 0, 33, 0, 40, 0, 31, 0, 38, 0,
                36, 0, 43, 0, 38, 0, 45, 0, 33, 0, 43, 0, 36, 0, 31, 0
            ]
        },

        cafe_lofi: {
            title: 'Quán Cà Phê 5AM',
            stepDur: 0.23,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'lofi',
            melVol: 0.105,
            chordVol: 0.055,
            bassVol: 0.12,
            chords: [
                [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59],
                [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 64], [45, 48, 52, 55]
            ],
            melody: [
                72, 0, 76, 0, 74, 72, 71, 0, 69, 0, 72, 74, 71, 0, 67, 0,
                76, 0, 79, 77, 76, 0, 74, 72, 71, 72, 74, 0, 72, 0, 69, 0
            ],
            accent: [
                0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 77, 0, 0, 76, 0,
                0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 76, 0
            ],
            bass: [
                41, 0, 0, 41, 40, 0, 0, 40, 38, 0, 0, 38, 36, 0, 0, 36,
                41, 0, 0, 41, 43, 0, 0, 43, 40, 0, 0, 40, 33, 0, 40, 0
            ]
        },

        french_cafe: {
            title: "Hương Bơ L'Amour & Sách",
            stepDur: 0.205,
            stepsPerBar: 4,
            melInst: 'piano',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'pluck',
            drumStyle: 'bossa',
            melVol: 0.11,
            chordVol: 0.048,
            bassVol: 0.11,
            chords: [
                [48, 52, 55, 59], [45, 48, 52, 57], [50, 53, 57, 60], [43, 47, 50, 56],
                [48, 52, 55, 59], [53, 57, 60, 64], [50, 53, 57, 62], [43, 47, 50, 55]
            ],
            melody: [
                76, 79, 76, 0, 72, 0, 76, 74, 74, 77, 74, 0, 71, 0, 74, 72,
                76, 79, 81, 0, 77, 0, 76, 74, 72, 74, 76, 74, 71, 0, 72, 0
            ],
            accent: [
                0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0,
                0, 0, 0, 77, 0, 0, 0, 0, 0, 0, 79, 0, 0, 0, 76, 0
            ],
            bass: [
                36, 0, 0, 43, 33, 0, 0, 40, 38, 0, 0, 45, 31, 0, 0, 38,
                36, 0, 0, 43, 41, 0, 0, 48, 38, 0, 0, 45, 31, 0, 38, 0
            ]
        },

        zen_tea: {
            title: 'An Lạc Trà Đạo & Đồ Cổ',
            stepDur: 0.30,
            stepsPerBar: 4,
            melInst: 'pluck',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.115,
            chordVol: 0.045,
            bassVol: 0.085,
            // Ngũ cung Á Đông tĩnh tại (D E G A B)
            chords: [
                [50, 57, 62, 64], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 64],
                [50, 57, 62, 66], [43, 50, 55, 62], [45, 52, 57, 62], [50, 57, 62, 64]
            ],
            melody: [
                74, 0, 76, 79, 76, 0, 74, 0, 71, 0, 74, 0, 69, 0, 67, 0,
                79, 0, 81, 79, 76, 0, 74, 71, 74, 0, 71, 69, 74, 0, 0, 0
            ],
            accent: [
                0, 0, 0, 86, 0, 0, 0, 0, 0, 0, 83, 0, 0, 0, 0, 0,
                0, 0, 0, 88, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 86, 0
            ],
            bass: [
                38, 0, 0, 0, 35, 0, 0, 0, 31, 0, 0, 0, 33, 0, 0, 0,
                38, 0, 0, 0, 31, 0, 0, 0, 33, 0, 0, 0, 38, 0, 0, 0
            ]
        },

        theater: {
            title: 'Nhà Hát Lớn Sài Gòn',
            stepDur: 0.27, // Waltz 3/4 cổ điển sang trọng (24 step)
            stepsPerBar: 3,
            melInst: 'piano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'piano',
            drumStyle: 'none',
            melVol: 0.115,
            chordVol: 0.06,
            bassVol: 0.105,
            chords: [
                [45, 48, 52, 57], [50, 53, 57, 62], [43, 47, 50, 55], [48, 52, 55, 60],
                [41, 45, 48, 53], [50, 53, 57, 60], [40, 44, 47, 52], [45, 48, 52, 57]
            ],
            melody: [
                76, 81, 79, 77, 76, 74, 79, 76, 74, 72, 76, 79,
                81, 79, 77, 76, 74, 72, 76, 74, 71, 69, 0, 76
            ],
            accent: [
                0, 69, 72, 0, 74, 77, 0, 71, 74, 0, 72, 76,
                0, 69, 72, 0, 74, 77, 0, 68, 71, 0, 69, 72
            ],
            bass: [
                33, 0, 0, 38, 0, 0, 31, 0, 0, 36, 0, 0,
                29, 0, 0, 38, 0, 0, 28, 0, 0, 33, 0, 0
            ]
        },

        cozy_shop: {
            title: 'Tiệm Nhỏ Sài Gòn',
            stepDur: 0.215,
            stepsPerBar: 4,
            melInst: 'epiano',
            chordInst: 'epiano',
            bassInst: 'warm_bass',
            accentInst: 'pluck',
            drumStyle: 'lofi',
            melVol: 0.10,
            chordVol: 0.048,
            bassVol: 0.105,
            chords: [
                [48, 52, 55, 57], [41, 45, 48, 53], [43, 47, 50, 55], [48, 52, 55, 59],
                [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 55], [48, 52, 55, 57]
            ],
            melody: [
                72, 0, 74, 76, 77, 0, 76, 72, 74, 0, 71, 74, 72, 0, 67, 0,
                76, 0, 72, 76, 77, 0, 74, 72, 74, 76, 74, 71, 72, 0, 0, 0
            ],
            accent: [
                0, 0, 0, 79, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0,
                0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 79, 0, 76, 0, 0, 0
            ],
            bass: [
                36, 0, 43, 0, 29, 0, 36, 0, 31, 0, 38, 0, 36, 0, 43, 0,
                33, 0, 40, 0, 38, 0, 45, 0, 31, 0, 38, 0, 36, 0, 31, 0
            ]
        },

        hospital: {
            title: 'Phòng Nghỉ Bệnh Viện',
            stepDur: 0.34,
            stepsPerBar: 4,
            melInst: 'musicbox',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.085,
            chordVol: 0.05,
            bassVol: 0.07,
            chords: [
                [48, 52, 55, 59], [53, 57, 60, 64], [48, 52, 55, 59], [43, 47, 50, 55],
                [45, 48, 52, 55], [53, 57, 60, 64], [43, 47, 50, 55], [48, 52, 55, 60]
            ],
            melody: [
                72, 0, 76, 0, 77, 0, 76, 0, 72, 0, 67, 0, 71, 0, 0, 0,
                72, 0, 76, 0, 81, 0, 79, 0, 74, 0, 71, 0, 72, 0, 0, 0
            ],
            accent: [
                0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 79, 0,
                0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 79, 0
            ],
            bass: [
                36, 0, 0, 0, 41, 0, 0, 0, 36, 0, 0, 0, 31, 0, 0, 0,
                33, 0, 0, 0, 41, 0, 0, 0, 31, 0, 0, 0, 36, 0, 0, 0
            ]
        },

        wedding_hall: {
            title: 'Đại Sảnh Hoa Hồng',
            stepDur: 0.28, // Waltz 3/4 lãng mạn sang trọng ngày thường (24 step)
            stepsPerBar: 3,
            melInst: 'piano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'musicbox',
            drumStyle: 'none',
            melVol: 0.11,
            chordVol: 0.058,
            bassVol: 0.095,
            chords: [
                [53, 57, 60, 64], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 60],
                [53, 57, 60, 65], [52, 55, 59, 64], [50, 53, 57, 62], [55, 59, 62, 67]
            ],
            melody: [
                77, 81, 84, 81, 79, 77, 79, 76, 74, 72, 76, 79,
                81, 84, 86, 84, 81, 79, 77, 79, 81, 79, 0, 72
            ],
            accent: [
                0, 72, 77, 0, 69, 74, 0, 71, 74, 0, 72, 76,
                0, 77, 81, 0, 76, 79, 0, 74, 77, 0, 74, 79
            ],
            bass: [
                41, 0, 0, 38, 0, 0, 43, 0, 0, 36, 0, 0,
                41, 0, 0, 40, 0, 0, 38, 0, 0, 43, 0, 0
            ]
        },

        wedding_ceremony: {
            title: 'Khúc Hôn Lễ 5AM',
            stepDur: 0.195, // Rộn ràng, hạnh phúc lấy cảm hứng Wedding March (32 step)
            stepsPerBar: 4,
            melInst: 'piano',
            chordInst: 'pad',
            bassInst: 'warm_bass',
            accentInst: 'marimba',
            drumStyle: 'bossa',
            melVol: 0.125,
            chordVol: 0.06,
            bassVol: 0.115,
            chords: [
                [48, 52, 55, 60], [53, 57, 60, 65], [55, 59, 62, 67], [48, 52, 55, 60],
                [45, 48, 52, 57], [50, 53, 57, 62], [55, 59, 62, 67], [48, 52, 55, 60]
            ],
            melody: [
                72, 0, 77, 77, 77, 0, 79, 81, 83, 0, 79, 77, 76, 0, 79, 0,
                81, 0, 84, 81, 79, 77, 76, 74, 76, 79, 83, 81, 84, 0, 79, 0
            ],
            accent: [
                0, 0, 84, 0, 0, 0, 86, 0, 0, 0, 83, 0, 0, 0, 84, 0,
                0, 0, 88, 0, 0, 0, 86, 0, 0, 0, 83, 0, 84, 0, 88, 0
            ],
            bass: [
                36, 0, 43, 0, 41, 0, 48, 0, 43, 0, 50, 0, 36, 0, 43, 0,
                33, 0, 40, 0, 38, 0, 45, 0, 43, 0, 50, 43, 36, 0, 48, 0
            ]
        }
    };

    const INDOOR_THEME_MAP = {
        WEDDING_PALACE: 'wedding_hall',
        NIGHTLIFE_CLUB: 'club',
        NHA_HAT_LON: 'theater',
        AN_LAC_TRA_DAO: 'zen_tea',
        TIEM_DO_CO: 'zen_tea',
        BIA_SAN_THUONG: 'rooftop_chill',
        NIGHT_BBQ_HOTPOT: 'rooftop_chill',
        TIEM_BANH_LAMOUR: 'french_cafe',
        NHA_SACH_CENTER: 'french_cafe',
        TIEM_HOA: 'french_cafe',
        SAIGON_CHIC: 'french_cafe',
        TIEM_TRANG_SUC: 'french_cafe',
        PLAYER_RENTED_SHOP: 'cafe_lofi',
        HOSPITAL: 'hospital',
        TIEM_CO_BA: 'cozy_shop',
        QUAN_AN_SANG: 'cozy_shop',
        TIEM_MAY: 'cozy_shop',
        TIEM_SUA_XE: 'cozy_shop',
        SHOWROOM_XE: 'downtown',
        TIEM_GIAY: 'cozy_shop',
        VIETBANK_247: 'cozy_shop',
        OFFICE_TOWER: 'cozy_shop',
        COM_TRUA_AND_CANAL: 'cozy_shop',
        THUE_XE_DAP: 'breeze_sea'
    };

    class GameAudioEngine {
        constructor() {
            this.ctx = null;
            this.compressor = null;
            this.masterGain = null;
            this.bgmGain = null;
            this.bgmFadeGain = null;
            this.bgmToneFilter = null;
            this.ambienceGain = null;
            this.sfxGain = null;

            this.volume = 1.0;    // Master multiplier (tương thích ngược)
            this.bgmVolume = 0.7; // Âm lượng nhạc nền riêng
            this.sfxVolume = 0.7; // Âm lượng hiệu ứng + môi trường riêng
            this.unlocked = false;

            // BGM state & smooth crossfade
            this.currentTheme = 'none';
            this.pendingTheme = null;
            this.themeSwitchTime = 0;
            this.bgmTimer = null;
            this.bgmStep = 0;
            this.nextNoteTime = 0;
            this.bgmBrightness = 5200;

            // Continuous ambience / vehicle nodes
            this.noiseBuffer = null;
            this.rainSource = null;
            this.rainFilter = null;
            this.rainGain = null;

            this.trafficOsc1 = null;
            this.trafficOsc2 = null;
            this.trafficFilter = null;
            this.trafficGain = null;
            this.trafficPan = null;

            this.playerVehOsc1 = null;
            this.playerVehOsc2 = null;
            this.playerVehFilter = null;
            this.playerVehGain = null;

            this.lastFootstepFrame = -1;
            this.lastBikeClickTime = 0;
            this.lastCartRattleTime = 0;
            this.nextHornTime = 0;
            this.nextBellTime = 0;
            this.nextThunderTime = 0;
            this.nextNatureTime = 0;
        }

        init() {
            if (this.ctx) {
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume().catch(() => {});
                }
                return true;
            }
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return false;

            this.ctx = new AudioCtx();
            this.compressor = this.ctx.createDynamicsCompressor();
            this.compressor.threshold.value = -16;
            this.compressor.knee.value = 18;
            this.compressor.ratio.value = 4;
            this.compressor.attack.value = 0.005;
            this.compressor.release.value = 0.15;

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;

            this.bgmToneFilter = this.ctx.createBiquadFilter();
            this.bgmToneFilter.type = 'lowpass';
            this.bgmToneFilter.frequency.value = this.bgmBrightness;

            this.bgmFadeGain = this.ctx.createGain();
            this.bgmFadeGain.gain.value = 1.0;

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.30 * this.bgmVolume;

            this.ambienceGain = this.ctx.createGain();
            this.ambienceGain.gain.value = 0.44 * this.sfxVolume;

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.58 * this.sfxVolume;

            this.bgmToneFilter.connect(this.bgmFadeGain);
            this.bgmFadeGain.connect(this.bgmGain);
            this.bgmGain.connect(this.compressor);
            this.ambienceGain.connect(this.compressor);
            this.sfxGain.connect(this.compressor);
            this.compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            this._createNoiseBuffer();
            this._setupContinuousLoops();
            this._startBGMScheduler();
            this.unlocked = true;
            return true;
        }

        unlock() {
            if (!this.ctx) this.init();
            else if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        }

        setVolume(val) {
            this.volume = Math.max(0, Math.min(1, Number(val) || 0));
            if (this.masterGain && this.ctx) {
                this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
            }
        }

        setBgmVolume(val) {
            this.bgmVolume = Math.max(0, Math.min(1, Number(val) || 0));
            if (this.bgmGain && this.ctx) {
                this.bgmGain.gain.setTargetAtTime(0.30 * this.bgmVolume, this.ctx.currentTime, 0.03);
            }
        }

        getBgmVolume() {
            return this.bgmVolume;
        }

        setSfxVolume(val) {
            this.sfxVolume = Math.max(0, Math.min(1, Number(val) || 0));
            if (this.ctx) {
                if (this.sfxGain) {
                    this.sfxGain.gain.setTargetAtTime(0.58 * this.sfxVolume, this.ctx.currentTime, 0.03);
                }
                if (this.ambienceGain) {
                    this.ambienceGain.gain.setTargetAtTime(0.44 * this.sfxVolume, this.ctx.currentTime, 0.03);
                }
            }
        }

        getSfxVolume() {
            return this.sfxVolume;
        }

        getCurrentTrackInfo() {
            const activeId = this.pendingTheme || this.currentTheme;
            if (!activeId || activeId === 'none') return null;
            const theme = BGM_THEMES[activeId];
            return theme ? { id: activeId, title: theme.title } : null;
        }

        _createNoiseBuffer() {
            const sampleRate = this.ctx.sampleRate;
            const length = sampleRate * 2;
            const buffer = this.ctx.createBuffer(1, length, sampleRate);
            const data = buffer.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < length; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99765 * b0 + white * 0.099046;
                b1 = 0.96300 * b1 + white * 0.2965164;
                b2 = 0.57000 * b2 + white * 1.0526913;
                data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
            }
            this.noiseBuffer = buffer;
        }

        _setupContinuousLoops() {
            const now = this.ctx.currentTime;

            // 1. Rain / Storm loop
            this.rainSource = this.ctx.createBufferSource();
            this.rainSource.buffer = this.noiseBuffer;
            this.rainSource.loop = true;
            this.rainFilter = this.ctx.createBiquadFilter();
            this.rainFilter.type = 'lowpass';
            this.rainFilter.frequency.value = 1400;
            this.rainGain = this.ctx.createGain();
            this.rainGain.gain.value = 0;
            this.rainSource.connect(this.rainFilter);
            this.rainFilter.connect(this.rainGain);
            this.rainGain.connect(this.ambienceGain);
            this.rainSource.start(now);

            // 2. Street passing motorbike traffic loop
            this.trafficOsc1 = this.ctx.createOscillator();
            this.trafficOsc1.type = 'sawtooth';
            this.trafficOsc1.frequency.value = 68;
            this.trafficOsc2 = this.ctx.createOscillator();
            this.trafficOsc2.type = 'triangle';
            this.trafficOsc2.frequency.value = 136;
            this.trafficFilter = this.ctx.createBiquadFilter();
            this.trafficFilter.type = 'lowpass';
            this.trafficFilter.frequency.value = 320;
            this.trafficGain = this.ctx.createGain();
            this.trafficGain.gain.value = 0;
            this.trafficPan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

            this.trafficOsc1.connect(this.trafficFilter);
            this.trafficOsc2.connect(this.trafficFilter);
            this.trafficFilter.connect(this.trafficGain);
            if (this.trafficPan) {
                this.trafficGain.connect(this.trafficPan);
                this.trafficPan.connect(this.ambienceGain);
            } else {
                this.trafficGain.connect(this.ambienceGain);
            }
            this.trafficOsc1.start(now);
            this.trafficOsc2.start(now);

            // 3. Player vehicle engine loop
            this.playerVehOsc1 = this.ctx.createOscillator();
            this.playerVehOsc1.type = 'sawtooth';
            this.playerVehOsc1.frequency.value = 72;
            this.playerVehOsc2 = this.ctx.createOscillator();
            this.playerVehOsc2.type = 'triangle';
            this.playerVehOsc2.frequency.value = 144;
            this.playerVehFilter = this.ctx.createBiquadFilter();
            this.playerVehFilter.type = 'lowpass';
            this.playerVehFilter.frequency.value = 280;
            this.playerVehGain = this.ctx.createGain();
            this.playerVehGain.gain.value = 0;

            this.playerVehOsc1.connect(this.playerVehFilter);
            this.playerVehOsc2.connect(this.playerVehFilter);
            this.playerVehFilter.connect(this.playerVehGain);
            this.playerVehGain.connect(this.ambienceGain);
            this.playerVehOsc1.start(now);
            this.playerVehOsc2.start(now);
        }

        // =====================================================================
        // NHẠC NỀN ĐA NHẠC CỤ (WEB AUDIO SYNTHESIS ENGINE)
        // =====================================================================
        _startBGMScheduler() {
            if (this.bgmTimer) clearInterval(this.bgmTimer);
            this.nextNoteTime = this.ctx.currentTime + 0.05;
            this.bgmTimer = setInterval(() => this._scheduleBGM(), 70);
        }

        _midiToFreq(midi) {
            return 440 * Math.pow(2, (midi - 69) / 12);
        }

        _playInstrument(preset, freq, time, dur, gainPeak) {
            if (!freq || !this.ctx || !this.bgmToneFilter || gainPeak <= 0.0001) return;

            if (preset === 'epiano') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'sine';
                osc2.type = 'triangle';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq * 2, time);

                const g2 = this.ctx.createGain();
                g2.gain.setValueAtTime(0.18, time);
                g2.gain.exponentialRampToValueAtTime(0.01, time + Math.min(dur, 0.25));

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(2200, time);
                filter.frequency.exponentialRampToValueAtTime(950, time + dur);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak, time + 0.014);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

                osc1.connect(filter);
                osc2.connect(g2);
                g2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur + 0.03);
                osc2.stop(time + dur + 0.03);
                return;
            }

            if (preset === 'piano') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'triangle';
                osc2.type = 'sine';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq * 2, time);

                const g2 = this.ctx.createGain();
                g2.gain.setValueAtTime(0.24, time);
                g2.gain.exponentialRampToValueAtTime(0.01, time + Math.min(dur, 0.18));

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(2900, time);
                filter.frequency.exponentialRampToValueAtTime(1100, time + dur);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak, time + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 1.15);

                osc1.connect(filter);
                osc2.connect(g2);
                g2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur * 1.15 + 0.03);
                osc2.stop(time + dur * 1.15 + 0.03);
                return;
            }

            if (preset === 'pluck') {
                // Giả lập tiếng gảy dây (đàn tranh / guitar acoustic)
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'triangle';
                osc2.type = 'sawtooth';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq, time);

                const g2 = this.ctx.createGain();
                g2.gain.setValueAtTime(0.22, time);

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(3400, time);
                filter.frequency.exponentialRampToValueAtTime(520, time + Math.min(dur, 0.34));

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 1.15, time + 0.006);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.95);

                osc1.connect(filter);
                osc2.connect(g2);
                g2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur + 0.03);
                osc2.stop(time + dur + 0.03);
                return;
            }

            if (preset === 'marimba') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                const g2 = this.ctx.createGain();

                osc1.type = 'sine';
                osc2.type = 'sine';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq * 4, time);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 1.1, time + 0.005);
                g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur, 0.28));

                g2.gain.setValueAtTime(gainPeak * 0.28, time);
                g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

                osc1.connect(g);
                osc2.connect(g2);
                g.connect(this.bgmToneFilter);
                g2.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + Math.min(dur, 0.28) + 0.02);
                osc2.stop(time + 0.07);
                return;
            }

            if (preset === 'musicbox') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                const g2 = this.ctx.createGain();

                osc1.type = 'sine';
                osc2.type = 'sine';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq * 3, time);

                const bellDur = Math.max(dur, 0.45);
                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.9, time + 0.006);
                g.gain.exponentialRampToValueAtTime(0.0001, time + bellDur);

                g2.gain.setValueAtTime(gainPeak * 0.22, time);
                g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

                osc1.connect(g);
                osc2.connect(g2);
                g.connect(this.bgmToneFilter);
                g2.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + bellDur + 0.03);
                osc2.stop(time + 0.16);
                return;
            }

            if (preset === 'club_lead') {
                // Supersaw EDM Lead detuned
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'sawtooth';
                osc2.type = 'sawtooth';
                osc1.frequency.setValueAtTime(freq * 0.9955, time);
                osc2.frequency.setValueAtTime(freq * 1.0045, time);

                filter.type = 'lowpass';
                filter.Q.value = 3.2;
                filter.frequency.setValueAtTime(2800, time);
                filter.frequency.exponentialRampToValueAtTime(1150, time + dur);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.65, time + 0.01);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

                osc1.connect(filter);
                osc2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur + 0.03);
                osc2.stop(time + dur + 0.03);
                return;
            }

            if (preset === 'saw_stab') {
                const osc = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, time);
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(1600, time);
                filter.frequency.exponentialRampToValueAtTime(480, time + Math.min(dur, 0.22));

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.85, time + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur, 0.24));

                osc.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);
                osc.start(time);
                osc.stop(time + Math.min(dur, 0.24) + 0.02);
                return;
            }

            if (preset === 'synth_pop') {
                const osc = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, time);
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(2100, time);
                filter.frequency.exponentialRampToValueAtTime(900, time + dur);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.52, time + 0.012);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

                osc.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);
                osc.start(time);
                osc.stop(time + dur + 0.02);
                return;
            }

            if (preset === 'club_bass') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'sawtooth';
                osc2.type = 'sine';
                osc1.frequency.setValueAtTime(freq, time);
                osc2.frequency.setValueAtTime(freq, time);

                filter.type = 'lowpass';
                filter.Q.value = 2.4;
                filter.frequency.setValueAtTime(720, time);
                filter.frequency.exponentialRampToValueAtTime(210, time + dur);

                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.75, time + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

                osc1.connect(filter);
                osc2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur + 0.02);
                osc2.stop(time + dur + 0.02);
                return;
            }

            if (preset === 'pad') {
                const osc1 = this.ctx.createOscillator();
                const osc2 = this.ctx.createOscillator();
                const filter = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();

                osc1.type = 'sine';
                osc2.type = 'triangle';
                osc1.frequency.setValueAtTime(freq * 0.997, time);
                osc2.frequency.setValueAtTime(freq * 1.003, time);

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(1050, time);

                const attack = Math.min(0.12, dur * 0.25);
                g.gain.setValueAtTime(0.0001, time);
                g.gain.exponentialRampToValueAtTime(gainPeak * 0.72, time + attack);
                g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

                osc1.connect(filter);
                osc2.connect(filter);
                filter.connect(g);
                g.connect(this.bgmToneFilter);

                osc1.start(time);
                osc2.start(time);
                osc1.stop(time + dur + 0.04);
                osc2.stop(time + dur + 0.04);
                return;
            }

            // Default: warm_bass / triangle
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const g = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(620, time);

            g.gain.setValueAtTime(0.0001, time);
            g.gain.exponentialRampToValueAtTime(gainPeak, time + 0.014);
            g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

            osc.connect(filter);
            filter.connect(g);
            g.connect(this.bgmToneFilter);
            osc.start(time);
            osc.stop(time + dur + 0.02);
        }

        _playBGMPerc(time, kind = 'hat', strength = 1.0) {
            if (!this.ctx || !this.bgmToneFilter) return;
            const g = this.ctx.createGain();

            if (kind === 'kick' || kind === 'club_kick') {
                const isClub = kind === 'club_kick';
                const osc = this.ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(isClub ? 155 : 112, time);
                osc.frequency.exponentialRampToValueAtTime(isClub ? 40 : 44, time + (isClub ? 0.11 : 0.09));
                g.gain.setValueAtTime((isClub ? 0.34 : 0.21) * strength, time);
                g.gain.exponentialRampToValueAtTime(0.0001, time + (isClub ? 0.16 : 0.12));
                osc.connect(g);
                g.connect(this.bgmToneFilter);
                osc.start(time);
                osc.stop(time + 0.18);
                return;
            }

            if (kind === 'rim') {
                const osc = this.ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(920, time);
                osc.frequency.exponentialRampToValueAtTime(480, time + 0.03);
                g.gain.setValueAtTime(0.08 * strength, time);
                g.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
                osc.connect(g);
                g.connect(this.bgmToneFilter);
                osc.start(time);
                osc.stop(time + 0.05);
                return;
            }

            if (!this.noiseBuffer) return;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const filter = this.ctx.createBiquadFilter();

            let peak = 0.032;
            let dur = 0.04;
            if (kind === 'clap') {
                filter.type = 'bandpass';
                filter.frequency.value = 1650;
                peak = 0.115 * strength;
                dur = 0.11;
            } else if (kind === 'snare') {
                filter.type = 'highpass';
                filter.frequency.value = 1350;
                peak = 0.075 * strength;
                dur = 0.09;
            } else if (kind === 'open_hat') {
                filter.type = 'highpass';
                filter.frequency.value = 5200;
                peak = 0.052 * strength;
                dur = 0.13;
            } else {
                filter.type = 'highpass';
                filter.frequency.value = 4600;
                peak = 0.032 * strength;
                dur = 0.035;
            }

            g.gain.setValueAtTime(peak, time);
            g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
            src.connect(filter);
            filter.connect(g);
            g.connect(this.bgmToneFilter);
            src.start(time);
            src.stop(time + dur + 0.015);
        }

        _triggerDrums(style, step, t) {
            if (!style || style === 'none') return;
            const s16 = step % 16;

            if (style === 'club') {
                if (s16 % 4 === 0) this._playBGMPerc(t, 'club_kick', 1.0);
                if (step === 30 || step === 31) this._playBGMPerc(t, 'club_kick', 0.72); // fill cuối vòng
                if (s16 === 4 || s16 === 12) this._playBGMPerc(t, 'clap', 1.0);
                if (s16 % 4 === 2) this._playBGMPerc(t, 'open_hat', 0.95);
                else this._playBGMPerc(t, 'hat', 0.65);
                return;
            }

            if (style === 'synthwave') {
                if (s16 === 0 || s16 === 8 || s16 === 10) this._playBGMPerc(t, 'club_kick', 0.82);
                if (s16 === 4 || s16 === 12) this._playBGMPerc(t, 'clap', 0.85);
                if (s16 % 2 === 0) this._playBGMPerc(t, 'hat', 0.75);
                return;
            }

            if (style === 'funk') {
                if (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 14) this._playBGMPerc(t, 'kick', 0.95);
                if (s16 === 4 || s16 === 12) this._playBGMPerc(t, 'snare', 0.95);
                if (s16 % 2 === 1) this._playBGMPerc(t, 'hat', 0.85);
                if (s16 === 10) this._playBGMPerc(t, 'open_hat', 0.65);
                return;
            }

            if (style === 'bossa') {
                if (s16 === 0 || s16 === 3 || s16 === 6 || s16 === 8 || s16 === 11 || s16 === 14) {
                    this._playBGMPerc(t, 'kick', 0.55);
                }
                if (s16 === 0 || s16 === 3 || s16 === 6 || s16 === 10 || s16 === 12) {
                    this._playBGMPerc(t, 'rim', 0.75);
                }
                if (s16 % 2 === 0) this._playBGMPerc(t, 'hat', 0.45);
                return;
            }

            if (style === 'lofi') {
                if (s16 === 0 || s16 === 7 || s16 === 10) this._playBGMPerc(t, 'kick', 0.72);
                if (s16 === 4 || s16 === 12) this._playBGMPerc(t, 'snare', 0.62);
                if (s16 % 2 === 1) this._playBGMPerc(t, 'hat', 0.55);
                return;
            }

            // Default: 'street'
            if (s16 % 4 === 0) this._playBGMPerc(t, 'kick', 0.85);
            if (s16 % 4 === 2) this._playBGMPerc(t, 'snare', 0.8);
            if (s16 % 2 === 1) this._playBGMPerc(t, 'hat', 0.75);
        }

        _scheduleBGM() {
            if (!this.ctx || this.ctx.state !== 'running') return;
            const now = this.ctx.currentTime;

            // Xử lý chuyển bài mượt (fade-out -> đổi bài -> fade-in)
            if (this.pendingTheme !== null && now >= this.themeSwitchTime) {
                this.currentTheme = this.pendingTheme;
                this.pendingTheme = null;
                this.bgmStep = 0;
                this.nextNoteTime = now + 0.03;
                if (this.bgmFadeGain) {
                    this.bgmFadeGain.gain.cancelScheduledValues(now);
                    if (this.currentTheme === 'none') {
                        this.bgmFadeGain.gain.setValueAtTime(0.0001, now);
                    } else {
                        this.bgmFadeGain.gain.setValueAtTime(0.0001, now);
                        this.bgmFadeGain.gain.linearRampToValueAtTime(1.0, now + 0.35);
                    }
                }
            }

            if (this.currentTheme === 'none' || this.volume <= 0.001 || this.bgmVolume <= 0.001) {
                this.nextNoteTime = now + 0.05;
                return;
            }

            const data = BGM_THEMES[this.currentTheme];
            if (!data) return;

            if (this.nextNoteTime < now - 0.2) {
                this.nextNoteTime = now + 0.05;
            }

            const totalSteps = data.melody.length;
            const barSteps = data.stepsPerBar || 4;

            while (this.nextNoteTime < now + 0.16) {
                const step = this.bgmStep % totalSteps;
                const chordIdx = Math.floor(step / barSteps) % data.chords.length;
                const t = this.nextNoteTime;

                if (step % barSteps === 0) {
                    const chord = data.chords[chordIdx];
                    const chordDur = data.stepDur * (barSteps - 0.2);
                    chord.forEach((m, idx) => {
                        this._playInstrument(
                            data.chordInst || 'pad',
                            this._midiToFreq(m),
                            t + idx * 0.014,
                            chordDur,
                            data.chordVol || 0.05
                        );
                    });
                } else if (data.chordInst === 'saw_stab' && step % 4 === 2) {
                    // Đánh stab off-beat cho Club tăng độ sung
                    const chord = data.chords[chordIdx];
                    chord.forEach((m) => {
                        this._playInstrument('saw_stab', this._midiToFreq(m), t, data.stepDur * 1.1, (data.chordVol || 0.05) * 0.65);
                    });
                }

                const bassMidi = data.bass[step];
                if (bassMidi) {
                    this._playInstrument(
                        data.bassInst || 'warm_bass',
                        this._midiToFreq(bassMidi),
                        t,
                        data.stepDur * 1.45,
                        data.bassVol || 0.11
                    );
                }

                const melMidi = data.melody[step];
                if (melMidi) {
                    this._playInstrument(
                        data.melInst || 'epiano',
                        this._midiToFreq(melMidi),
                        t,
                        data.stepDur * 1.65,
                        data.melVol || 0.11
                    );
                }

                if (data.accent) {
                    const accMidi = data.accent[step];
                    if (accMidi) {
                        this._playInstrument(
                            data.accentInst || 'musicbox',
                            this._midiToFreq(accMidi),
                            t,
                            data.stepDur * 1.5,
                            (data.melVol || 0.10) * 0.58
                        );
                    }
                }

                this._triggerDrums(data.drumStyle, step, t);

                this.nextNoteTime += data.stepDur;
                this.bgmStep = (this.bgmStep + 1) % totalSteps;
            }
        }

        setTheme(theme) {
            const target = theme || 'none';
            const activeTarget = this.pendingTheme !== null ? this.pendingTheme : this.currentTheme;
            if (activeTarget === target) return;

            if (!this.ctx || !this.bgmFadeGain) {
                this.currentTheme = target;
                this.pendingTheme = null;
                this.bgmStep = 0;
                return;
            }

            const now = this.ctx.currentTime;
            if (this.currentTheme === 'none') {
                this.currentTheme = target;
                this.pendingTheme = null;
                this.bgmStep = 0;
                this.nextNoteTime = now + 0.04;
                this.bgmFadeGain.gain.cancelScheduledValues(now);
                this.bgmFadeGain.gain.setValueAtTime(0.0001, now);
                this.bgmFadeGain.gain.linearRampToValueAtTime(1.0, now + 0.35);
                return;
            }

            this.pendingTheme = target;
            this.themeSwitchTime = now + 0.26;
            this.bgmFadeGain.gain.cancelScheduledValues(now);
            this.bgmFadeGain.gain.setValueAtTime(Math.max(0.0001, this.bgmFadeGain.gain.value), now);
            this.bgmFadeGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        }

        resolveTheme(state) {
            if (state.gameState === 'INTRO') return 'none';
            if (state.gameState === 'WELCOME' || state.gameState === 'MENU' || state.gameState === 'CHARACTER_CREATION') {
                return 'menu';
            }
            if (state.gameState === 'PLAYING_HOME') return 'home';
            if (state.gameState !== 'PLAYING_STREET') return 'none';

            // Tầng 1: Nội thất có bản sắc riêng
            if (state.isIndoors) {
                if (state.isWeddingEvent) return 'wedding_ceremony';
                if (state.indoorId && INDOOR_THEME_MAP[state.indoorId]) {
                    return INDOOR_THEME_MAP[state.indoorId];
                }
                const shopName = String(state.indoorName || '').toUpperCase();
                if (shopName.includes('TIỆC CƯỚI')) return 'wedding_hall';
                if (shopName.includes('SKYLINE') || shopName.includes('CLUB') || shopName.includes('LOUNGE')) return 'club';
                if (shopName.includes('BỆNH VIỆN')) return 'hospital';
                if (shopName.includes('NHÀ HÁT')) return 'theater';
                if (shopName.includes('TRÀ ĐẠO') || shopName.includes('ĐỒ CỔ')) return 'zen_tea';
                if (shopName.includes('SÂN THƯỢNG') || shopName.includes('BBQ') || shopName.includes('NƯỚNG')) return 'rooftop_chill';
                if (shopName.includes('BÁNH') || shopName.includes('SÁCH') || shopName.includes('HOA')) return 'french_cafe';
                return 'cozy_shop';
            }

            // Tầng 2: Đám cưới ngoài trời & Lễ hội
            if (state.isWeddingEvent) return 'wedding_ceremony';
            if (state.isFestival) return 'festival';

            // Tầng 3: Khu phố ngoài trời (Sài Gòn + 3 tỉnh Năm 2)
            const zone = state.zone || 'HOME_STREET';
            const isNight = state.hour >= 18.0 || state.hour < 5.5;

            if (zone.startsWith('DALAT_')) return 'dalat';
            if (zone.startsWith('MEKONG_')) return 'mekong';
            if (zone.startsWith('VUNGTAU_') || zone === 'BREEZE_AREA') return 'breeze_sea';

            if (zone === 'ELDERLY_AREA') return 'elderly';
            if (zone === 'DISTRICT_1') return isNight ? 'district1_night' : 'downtown';
            if (zone === 'DOWNTOWN' || zone === 'OFFICE_DISTRICT') return 'downtown';
            if (zone === 'PARK') return isNight ? 'alley_night' : 'park';
            if (zone === 'BETTER_STREET' || zone === 'VILLAS') return isNight ? 'alley_night' : 'uptown';

            // HOME_STREET, CANAL_MARKET và mặc định
            return isNight ? 'alley_night' : 'alley_day';
        }

        // =====================================================================
        // CẬP NHẬT LIÊN TỤC: NHẠC NỀN, XE CHẠY, THỜI TIẾT, BƯỚC CHÂN, MÔI TRƯỜNG
        // =====================================================================
        updateFrame(state) {
            if (!this.ctx || this.ctx.state !== 'running') return;
            const now = this.ctx.currentTime;

            // 1. Chọn nhạc nền theo tầng ưu tiên (Nội thất -> Lễ hội -> Khu phố + Ngày/Đêm)
            const nextTheme = this.resolveTheme(state);
            this.setTheme(nextTheme);

            // Điều chỉnh sắc thái độ sáng âm thanh nhẹ nhàng theo trời mưa / đêm (giữ Club luôn sáng cháy)
            if (this.bgmToneFilter) {
                const isClub = nextTheme === 'club' || nextTheme === 'district1_night';
                const isRainy = state.weather === 'RAIN' || state.weather === 'STORM';
                const isNight = state.hour >= 18.5 || state.hour < 5.5;
                let targetCutoff = 5400;
                if (isClub) targetCutoff = 6800;
                else if (isRainy && !state.isIndoors) targetCutoff = 3200;
                else if (isNight) targetCutoff = 3800;
                if (Math.abs(targetCutoff - this.bgmBrightness) > 40) {
                    this.bgmBrightness = targetCutoff;
                    this.bgmToneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.35);
                }
            }

            const isPlaying = state.gameState === 'PLAYING_HOME' || state.gameState === 'PLAYING_STREET';

            // 2. Thời tiết (Mưa / Bão)
            if (isPlaying && (state.weather === 'RAIN' || state.weather === 'STORM')) {
                const isStorm = state.weather === 'STORM';
                const targetGain = state.isIndoors ? (isStorm ? 0.09 : 0.045) : (isStorm ? 0.24 : 0.13);
                const targetFreq = state.isIndoors ? 420 : (isStorm ? 2100 : 1350);
                this.rainGain.gain.setTargetAtTime(targetGain, now, 0.25);
                this.rainFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);

                if (isStorm && now > this.nextThunderTime) {
                    this.nextThunderTime = now + 9 + Math.random() * 14;
                    this._playThunder(state.isIndoors ? 0.15 : 0.35);
                }
            } else {
                this.rainGain.gain.setTargetAtTime(0, now, 0.25);
            }

            // 3. Tiếng xe máy chạy ngoài đường (Street traffic)
            const noTrafficZones = ['PARK', 'BREEZE_AREA', 'ELDERLY_AREA', 'VUNGTAU_FISHING'];
            const hearTraffic = state.gameState === 'PLAYING_STREET' && !state.isIndoors && !noTrafficZones.includes(state.zone) && state.nearestBike;
            if (hearTraffic) {
                const dist = state.nearestBike.dist;
                const maxDist = 620;
                const closeness = Math.max(0, 1 - dist / maxDist);
                const vol = Math.pow(closeness, 1.8) * 0.065;
                const pan = Math.max(-0.85, Math.min(0.85, state.nearestBike.dx / 500));
                const speedFreq = 58 + Math.abs(state.nearestBike.speed) * 16;

                this.trafficOsc1.frequency.setTargetAtTime(speedFreq, now, 0.08);
                this.trafficOsc2.frequency.setTargetAtTime(speedFreq * 2.02, now, 0.08);
                this.trafficFilter.frequency.setTargetAtTime(180 + closeness * 260, now, 0.08);
                this.trafficGain.gain.setTargetAtTime(vol, now, 0.08);
                if (this.trafficPan) this.trafficPan.pan.setTargetAtTime(pan, now, 0.08);

                // Thỉnh thoảng có tiếng còi xe máy Sài Gòn khi chạy gần
                if (closeness > 0.45 && now > this.nextHornTime) {
                    this.nextHornTime = now + 6 + Math.random() * 11;
                    this.playHorn(pan, 0.11 * closeness);
                }
            } else {
                this.trafficGain.gain.setTargetAtTime(0, now, 0.12);
            }

            // 4. Tiếng chuông xe đạp ở Khu Đón Gió
            if (state.gameState === 'PLAYING_STREET' && !state.isIndoors && state.zone === 'BREEZE_AREA' && state.nearestCyclistDist < 360) {
                if (now > this.nextBellTime) {
                    this.nextBellTime = now + 5 + Math.random() * 8;
                    this.playBikeBell(0.14);
                }
            }

            // 5. Tiếng xe của người chơi (Xe máy, Xe hơi, Siêu xe, Xe đạp, Xe đẩy cà phê)
            if (state.gameState === 'PLAYING_STREET' && !state.isIndoors && state.activeVehicle && state.activeVehicle !== 'bike') {
                const moving = state.isMoving;
                let baseFreq = 64;
                let filterFreq = 260;
                let gainVal = moving ? 0.06 : 0.018;

                if (state.activeVehicle === 'scooter') {
                    baseFreq = moving ? 92 : 58;
                    filterFreq = moving ? 460 : 210;
                } else if (state.activeVehicle === 'car') {
                    baseFreq = moving ? 68 : 44;
                    filterFreq = moving ? 340 : 170;
                } else if (state.activeVehicle === 'supercar') {
                    baseFreq = moving ? 112 : 62;
                    filterFreq = moving ? 640 : 240;
                    gainVal = moving ? 0.075 : 0.024;
                }

                this.playerVehOsc1.frequency.setTargetAtTime(baseFreq, now, 0.07);
                this.playerVehOsc2.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.07);
                this.playerVehFilter.frequency.setTargetAtTime(filterFreq, now, 0.07);
                this.playerVehGain.gain.setTargetAtTime(gainVal, now, 0.07);
            } else {
                this.playerVehGain.gain.setTargetAtTime(0, now, 0.08);
            }

            // Tiếng xích xe đạp khi đạp xe
            if (state.gameState === 'PLAYING_STREET' && !state.isIndoors && state.isMoving && (state.activeVehicle === 'bike' || state.ridingBicycle)) {
                if (now - this.lastBikeClickTime > 0.22) {
                    this.lastBikeClickTime = now;
                    this._playTinyTick(1600, 0.025, 0.03);
                }
            }

            // Tiếng bánh xe đẩy cà phê lạch cạch khi đẩy
            if (state.gameState === 'PLAYING_STREET' && !state.isIndoors && state.isMoving && state.isPushingCart) {
                if (now - this.lastCartRattleTime > 0.28) {
                    this.lastCartRattleTime = now;
                    this._playTinyTick(240, 0.045, 0.04);
                }
            }

            // 6. Tiếng bước chân đi bộ
            if (isPlaying && state.isMoving && !state.activeVehicle && !state.ridingBicycle) {
                if ((state.animFrame === 1 || state.animFrame === 3) && state.animFrame !== this.lastFootstepFrame) {
                    this.lastFootstepFrame = state.animFrame;
                    this._playFootstep(state.isIndoors);
                } else if (state.animFrame === 0 || state.animFrame === 2) {
                    this.lastFootstepFrame = -1;
                }
            }

            // 7. Tiếng chim hót buổi sáng / dế kêu buổi tối (khi trời không mưa bão)
            if (state.gameState === 'PLAYING_STREET' && !state.isIndoors && state.weather !== 'RAIN' && state.weather !== 'STORM') {
                if (now > this.nextNatureTime) {
                    this.nextNatureTime = now + 4.5 + Math.random() * 6.5;
                    if (state.hour >= 5 && state.hour < 9.5) {
                        this._playBirdChirp();
                    } else if (state.hour >= 19 || state.hour < 5) {
                        this._playCricket();
                    }
                }
            }
        }

        // =====================================================================
        // CÁC HIỆU ỨNG ÂM THANH (SFX)
        // =====================================================================
        _tone(freq, dur, type = 'triangle', vol = 0.2, delay = 0, slideTo = null) {
            if (!this.ctx || this.volume <= 0.001 || this.sfxVolume <= 0.001) return;
            const t = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, t);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(t);
            osc.stop(t + dur + 0.02);
        }

        _noiseBurst(dur, filterFreq, filterType = 'bandpass', vol = 0.12, delay = 0) {
            if (!this.ctx || !this.noiseBuffer || this.volume <= 0.001 || this.sfxVolume <= 0.001) return;
            const t = this.ctx.currentTime + delay;
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = filterType;
            filter.frequency.setValueAtTime(filterFreq, t);
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(vol, t);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            src.connect(filter);
            filter.connect(g);
            g.connect(this.sfxGain);
            src.start(t);
            src.stop(t + dur + 0.02);
        }

        _playTinyTick(freq, vol, dur) {
            this._tone(freq, dur, 'square', vol, 0, freq * 0.7);
        }

        _playFootstep(isIndoors) {
            const pitch = (isIndoors ? 165 : 120) + Math.random() * 25;
            this._tone(pitch, 0.055, 'sine', 0.06, 0, pitch * 0.6);
            this._noiseBurst(0.035, isIndoors ? 700 : 1100, 'bandpass', 0.035);
        }

        _playThunder(vol = 0.3) {
            this._noiseBurst(1.8, 130, 'lowpass', vol);
            this._tone(52, 1.4, 'sine', vol * 0.6, 0, 32);
        }

        _playBirdChirp() {
            const base = 2100 + Math.random() * 500;
            this._tone(base, 0.07, 'sine', 0.045, 0, base * 1.25);
            this._tone(base * 1.15, 0.08, 'sine', 0.04, 0.1, base * 0.95);
        }

        _playCricket() {
            for (let i = 0; i < 3; i++) {
                this._tone(3800, 0.035, 'sine', 0.022, i * 0.06);
            }
        }

        playClick() {
            this._tone(620, 0.045, 'triangle', 0.14, 0, 420);
        }

        playModalOpen() {
            this._tone(420, 0.07, 'triangle', 0.12, 0, 640);
        }

        playModalClose() {
            this._tone(540, 0.07, 'triangle', 0.1, 0, 340);
        }

        playDoor() {
            this._tone(190, 0.09, 'triangle', 0.18, 0, 110);
            this._tone(320, 0.06, 'sine', 0.1, 0.06, 260);
        }

        playZoneSwitch() {
            this._noiseBurst(0.14, 850, 'bandpass', 0.08);
            this._tone(380, 0.11, 'sine', 0.1, 0, 560);
        }

        playBrew() {
            // Tiếng pha cà phê: hơi nước + rót nước + đá lách tách
            this._noiseBurst(0.28, 1900, 'bandpass', 0.12, 0);
            this._tone(1450, 0.06, 'sine', 0.12, 0.12, 1800);
            this._tone(1950, 0.05, 'sine', 0.1, 0.2, 2200);
        }

        playCoin() {
            // Tiếng thu tiền leng keng
            this._tone(987.77, 0.08, 'triangle', 0.22, 0);
            this._tone(1318.51, 0.22, 'triangle', 0.24, 0.07);
        }

        playBuy() {
            this._noiseBurst(0.1, 1600, 'bandpass', 0.09, 0);
            this._tone(660, 0.07, 'triangle', 0.16, 0.03);
            this._tone(880, 0.11, 'triangle', 0.16, 0.09);
        }

        playEat() {
            this._noiseBurst(0.06, 1200, 'bandpass', 0.12, 0);
            this._noiseBurst(0.06, 1400, 'bandpass', 0.1, 0.08);
            this._tone(523.25, 0.08, 'sine', 0.16, 0.15);
            this._tone(659.25, 0.12, 'sine', 0.16, 0.22);
        }

        playCustomerBell() {
            // Chuông cửa quán cà phê
            this._tone(1174.66, 0.18, 'sine', 0.16, 0);
            this._tone(987.77, 0.28, 'sine', 0.14, 0.14);
        }

        playDialogue(isStart = false) {
            const base = isStart ? 480 : 540 + Math.random() * 80;
            this._tone(base, 0.045, 'triangle', 0.11, 0, base * 1.1);
        }

        playError() {
            this._tone(210, 0.09, 'sawtooth', 0.12, 0, 170);
            this._tone(170, 0.12, 'sawtooth', 0.12, 0.1, 140);
        }

        playUnlock() {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((n, i) => this._tone(n, 0.14, 'triangle', 0.18, i * 0.07));
        }

        playSleep() {
            const notes = [659.25, 587.33, 523.25, 392.0];
            notes.forEach((n, i) => this._tone(n, 0.24, 'sine', 0.16, i * 0.14));
        }

        playWakeUp() {
            const notes = [523.25, 659.25, 783.99, 987.77];
            notes.forEach((n, i) => this._tone(n, 0.16, 'triangle', 0.18, i * 0.09));
        }

        playCartToggle() {
            this._tone(180, 0.08, 'square', 0.1, 0, 120);
            this._tone(310, 0.08, 'triangle', 0.14, 0.05, 390);
        }

        playBikeBell(vol = 0.2) {
            this._tone(1980, 0.16, 'sine', vol, 0);
            this._tone(2640, 0.18, 'sine', vol * 0.7, 0.02);
            this._tone(1980, 0.18, 'sine', vol * 0.8, 0.14);
        }

        playHorn(pan = 0, vol = 0.15) {
            if (!this.ctx || this.volume <= 0.001 || this.sfxVolume <= 0.001) return;
            const t = this.ctx.currentTime;
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const g = this.ctx.createGain();
            const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

            osc1.type = 'sawtooth';
            osc2.type = 'sawtooth';
            osc1.frequency.setValueAtTime(490, t);
            osc2.frequency.setValueAtTime(615, t);
            filter.type = 'lowpass';
            filter.frequency.value = 1600;

            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

            osc1.connect(filter);
            osc2.connect(filter);
            filter.connect(g);
            if (panner) {
                panner.pan.value = pan;
                g.connect(panner);
                panner.connect(this.sfxGain);
            } else {
                g.connect(this.sfxGain);
            }
            osc1.start(t);
            osc2.start(t);
            osc1.stop(t + 0.11);
            osc2.stop(t + 0.11);
        }

        playFestivalHit(good) {
            if (good) {
                this._tone(784, 0.09, 'triangle', 0.2, 0);
                this._tone(1046.5, 0.18, 'triangle', 0.22, 0.07);
            } else {
                this._tone(330, 0.12, 'triangle', 0.15, 0, 260);
            }
        }

        playOpeningCue() {
            // Âm báo nhẹ khi bắt đầu cảnh khai trương
            const notes = [523.25, 659.25, 783.99];
            notes.forEach((n, i) => this._tone(n, 0.22, 'sine', 0.14, i * 0.1));
        }

        playRibbonCut() {
            // Tiếng kéo cắt băng khánh thành "tách!" sắc gọn
            this._noiseBurst(0.055, 3600, 'highpass', 0.24, 0);
            this._tone(2450, 0.045, 'triangle', 0.15, 0.005, 1650);
            this._noiseBurst(0.06, 2600, 'bandpass', 0.18, 0.05);
            this._tone(1820, 0.055, 'sine', 0.12, 0.055, 1180);
        }

        playGrandOpeningCelebration() {
            // Pháo giấy bung + vỗ tay rộn ràng + đoạn nhạc ngắn mừng khai trương
            this._noiseBurst(0.11, 1400, 'bandpass', 0.26, 0);
            this._tone(190, 0.12, 'sine', 0.22, 0, 72);
            this._noiseBurst(0.09, 1900, 'bandpass', 0.2, 0.11);

            // Tiếng vỗ tay nhịp rộn ràng của hàng xóm
            const clapOffsets = [0.18, 0.31, 0.44, 0.57, 0.72, 0.86, 1.02, 1.18, 1.36, 1.54];
            clapOffsets.forEach((offset, idx) => {
                const freq = 1150 + (idx % 3) * 260;
                const vol = 0.09 + (idx % 2) * 0.035;
                this._noiseBurst(0.055, freq, 'bandpass', vol, offset);
            });

            // Khúc fanfare khai trương tươi vui (C5 - D5 - E5 - G5 - A5 - C6)
            const melody = [
                { f: 523.25, t: 0.08, d: 0.14, v: 0.17 },
                { f: 659.25, t: 0.21, d: 0.14, v: 0.18 },
                { f: 783.99, t: 0.34, d: 0.14, v: 0.19 },
                { f: 1046.50, t: 0.48, d: 0.24, v: 0.22 },
                { f: 880.00, t: 0.74, d: 0.14, v: 0.17 },
                { f: 783.99, t: 0.88, d: 0.14, v: 0.17 },
                { f: 1046.50, t: 1.04, d: 0.42, v: 0.23 }
            ];
            melody.forEach((m) => {
                this._tone(m.f, m.d, 'triangle', m.v, m.t);
                this._tone(m.f * 0.5, m.d, 'sine', m.v * 0.42, m.t);
            });
        }

        playWaterSplash() {
            this._noiseBurst(0.14, 950, 'bandpass', 0.2, 0);
            this._tone(360, 0.11, 'sine', 0.14, 0.02, 160);
            this._noiseBurst(0.09, 1600, 'highpass', 0.12, 0.07);
        }

        playFishBite() {
            this._tone(680, 0.07, 'triangle', 0.22, 0, 920);
            this._tone(960, 0.09, 'triangle', 0.24, 0.08, 1180);
            this._noiseBurst(0.08, 1500, 'bandpass', 0.18, 0.03);
        }

        playBikeWhoosh() {
            this._noiseBurst(0.18, 1200, 'bandpass', 0.18, 0);
            this._tone(420, 0.14, 'triangle', 0.15, 0, 840);
        }
    }

    window.GameAudio = new GameAudioEngine();
})();
