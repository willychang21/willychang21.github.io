// Where each sign is on signs.webp (x, y, width, height) and how scripts/render-signs.mjs paints it.
// Chinese signs are written stroke by stroke, not set in a font. `hand` is the way they are written:
// `board` is the thick regular script of shop boards, `gilt` the same carved and gilded, `run` a
// loaded brush in running script, `round` the round letters that sign painters and neon benders use.
// `also` puts further words and lines on one board, each with a place, a size and an ink of its own.
/** The three characters of a tea house's name in seal script, and its seal, as lines in a square of 100. */
const SEAL = {
	chun: 'M50 0V34M30 8V16H70V8M24 26V34H76V26M50 34L16 68M50 34L84 68M34 58H66V100H34ZM34 79H66',
	shui: 'M28 4C36 16 34 26 26 36M24 44C18 66 26 84 36 96M46 0C58 22 38 44 44 66C46 80 50 90 56 100M72 2V10C74 22 62 34 60 44M80 46C60 54 62 84 80 96',
	tang: 'M22 0L34 14M50 -4V22M78 0L66 14M14 100V22H86V100M34 36H66V58H34ZM50 22V36M50 58V90M36 74H64M24 90H76',
	mark: 'M0 0H100V100H0ZM16 16H42V34H16ZM58 16H84V34H58ZM16 50H84M50 16V84M16 66H36V84H16M84 66H64V84H84'
};
/** A bun with a bite taken out over the words HOT STAR, in a box of 112 × 90 times k. */
const bun = (x, y, k, ink, paper = '#ffffff') => [
	{ d: 'M0 74C6 30 34 0 66 4C70 12 70 18 78 22C82 28 90 28 94 32C102 44 106 58 110 74L98 74C96 58 92 46 86 38C76 34 72 28 66 22C62 18 60 14 58 12C36 12 16 40 12 74Z', at: [x, y, k], fill: ink, ink, line: 1 },
	{ d: 'M76 2L74 8M88 8L82 13M94 20L87 21', at: [x, y, k], ink, line: 3 },
	{ d: 'M8 66C30 34 80 34 102 66L112 88H0Z', at: [x, y, k], fill: ink, ink, line: 1 },
	{ t: 'HOT', x: x + 55 * k, y: y + 56 * k, size: 25 * k, font: 'Sans', ink: paper },
	{ t: 'STAR', x: x + 55 * k, y: y + 78 * k, size: 27 * k, font: 'Sans', ink: paper }
];
export const SIZE = [2048, 2048];
export const SIGNS = {
	tiktok: [512, 0, 512, 512, { logo: 'tiktok' }],
	tiktokName: [1024, 256, 640, 224, { lines: ['TikTok'], size: 190, font: 'Poppins', ink: '#ffffff' }],
	nvidia: [0, 512, 640, 176, { eye: '#76b900', lines: ['NVIDIA'], size: 118, font: 'Sans', ink: '#1a1a1a' }],
	nvidiaDark: [0, 1280, 640, 176, { eye: '#76b900', lines: ['NVIDIA'], size: 118, font: 'Sans', ink: '#ffffff' }],
	// the arch at the plaza was lettered in the running script of Wang Xizhi
	liberty: [640, 1280, 512, 176, { hand: 'run', lines: ['自由廣場'], size: 126, ink: '#1f2a44' }],
	// a temple board reads from the right
	longshan: [1152, 1280, 448, 128, { hand: 'gilt', lines: ['寺山龍'], size: 112, ink: '#ffd76a' }],
	jiufen: [1600, 1280, 448, 96, { hand: 'run', lines: ['阿妹茶樓'], size: 86, ink: '#ffd76a' }],
	illinois: [1152, 1408, 640, 128, { lines: ['ILLINOIS'], size: 112, font: 'Graduate', ink: '#ffffff' }],
	union: [0, 1472, 576, 64, { lines: ['ILLINI UNION'], size: 48, font: 'Cinzel', ink: '#6a5f50' }],
	grainger: [576, 1472, 576, 64, { lines: ['GRAINGER ENGINEERING LIBRARY'], size: 31, font: 'Cinzel', ink: '#5b5042' }],
	siebel: [0, 1216, 640, 64, { lines: ['THOMAS M. SIEBEL CENTER FOR COMPUTER SCIENCE'], size: 23, font: 'Poppins', ink: '#4d453a' }],
	law: [1664, 512, 384, 64, { lines: ['LAW BUILDING'], size: 47, font: 'Cinzel', ink: '#6b5847' }],
	fujen: [1664, 288, 384, 128, { hand: 'board', lines: ['輔仁大學'], size: 92, ink: '#ffffff' }],
	alma: [1664, 592, 384, 64, { lines: ['ALMA MATER'], size: 46, font: 'Cinzel', ink: '#f1e3c0' }],
	math: [1408, 1216, 384, 64, { lines: ['MATHEMATICS'], size: 44, font: 'Cinzel', ink: '#f4f1e8' }],
	almaLines: [1664, 416, 384, 96, { lines: ['TO THY HAPPY CHILDREN', 'OF THE FUTURE', 'THOSE OF THE PAST', 'SEND GREETINGS'], size: 21, font: 'Cinzel', ink: '#f1e3c0' }],
	// the boards of the halls round the square, read from the top
	cks: [1024, 0, 160, 256, { hand: 'gilt', columns: ['中正紀念堂'], size: 48, ink: '#f0c45a' }],
	drama: [1184, 0, 160, 256, { hand: 'gilt', columns: ['國家戲劇院'], size: 48, ink: '#f0c45a' }],
	concert: [1344, 0, 160, 256, { hand: 'gilt', columns: ['國家音樂廳'], size: 48, ink: '#f0c45a' }],
	lighthouse: [1504, 0, 112, 256, { hand: 'gilt', columns: ['鵝鑾鼻燈塔'], size: 48, ink: '#f0c45a' }],
	teahouse: [1792, 704, 128, 384, { hand: 'board', columns: ['阿妹茶樓'], size: 88, ink: '#1d0f0c' }],
	opera: [640, 1216, 384, 64, { hand: 'board', lines: ['臺中國家歌劇院'], size: 50, ink: '#ffffff' }],
	operaName: [1024, 1216, 384, 64, { lines: ['National Taichung Theater'], size: 28, font: 'Poppins', ink: '#ffffff' }],
	// the shops of Taipei
	// Jin Feng, Roosevelt Road: the light box round the corner, in two parts, and the board above it
	jinBox: [1280, 1536, 640, 128, { hills: 0.86, words: [['金峰', 132, 62, 92, '#ffe233', { rim: '#17301f', step: 1.12 }], ['魯肉飯', 430, 66, 84, '#d8231c', { rim: '#ffffff', step: 1.12 }]] }],
	jinBoxEnd: [160, 1536, 480, 128, { hills: 0.8, words: [['鐤邊趖', 146, 66, 78, '#d8231c', { rim: '#ffffff', step: 1.1 }], ['肉焿', 392, 66, 78, '#d8231c', { rim: '#ffffff', step: 1.1 }]] }],
	jinBlade: [0, 1536, 160, 184, { back: '#a5142c', round: 0, hills: 0.3, fields: [[0, 62, 160, 122, '#a5142c']], ranges: ['#8cc56a', '#4f9a52'], words: [['金峰', 80, 32, 48, '#ffd21f', { rim: '#2d5a2c', step: 1.2, fat: 60 }], ['魯肉飯', 80, 92, 45, '#ffffff', { rim: '#4a0b16', fat: 60 }], ['鐤邊趖', 80, 146, 45, '#ffffff', { rim: '#4a0b16', fat: 60 }]] }],
	jinMenu: [160, 1664, 480, 160, { hills: 0.7, sky: '#bfe0ee', ranges: ['#cfe6b0', '#a5d07f', '#8fc46a'], words: [
		['魯肉飯大', 23.0, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['50', 23.0, 142, 13, '#c2332b', { font: 'Sans' }],
		['魯肉飯中', 41.1, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['40', 41.1, 142, 13, '#22314f', { font: 'Sans' }],
		['魯肉飯小', 59.2, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['30', 59.2, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['肉焿飯', 77.3, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['55', 77.3, 142, 13, '#c2332b', { font: 'Sans' }],
		['控肉飯', 95.4, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['65', 95.4, 142, 13, '#22314f', { font: 'Sans' }],
		['乾麵', 113.4, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['30', 113.4, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['乾米粉', 131.5, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['30', 131.5, 142, 13, '#c2332b', { font: 'Sans' }],
		['乾冬粉', 149.6, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['30', 149.6, 142, 13, '#22314f', { font: 'Sans' }],
		['肉焿麵', 167.7, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['55', 167.7, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['肉焿米粉', 185.8, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['55', 185.8, 142, 13, '#c2332b', { font: 'Sans' }],
		['肉焿冬粉', 203.8, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['55', 203.8, 142, 13, '#22314f', { font: 'Sans' }],
		['肉焿湯', 221.9, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['55', 221.9, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['鐤邊趖', 240.0, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['55', 240.0, 142, 13, '#c2332b', { font: 'Sans' }],
		['苦瓜排骨湯', 258.1, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['55', 258.1, 142, 13, '#22314f', { font: 'Sans' }],
		['人參雞', 276.2, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['55', 276.2, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['蛤蜊雞', 294.2, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['55', 294.2, 142, 13, '#c2332b', { font: 'Sans' }],
		['豬肚湯', 312.3, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['55', 312.3, 142, 13, '#22314f', { font: 'Sans' }],
		['鳳梨苦瓜雞', 330.4, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['55', 330.4, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['排骨酥', 348.5, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['55', 348.5, 142, 13, '#c2332b', { font: 'Sans' }],
		['頭髓湯', 366.6, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['55', 366.6, 142, 13, '#22314f', { font: 'Sans' }],
		['控肉', 384.6, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['35', 384.6, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['魯蛋', 402.7, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['15', 402.7, 142, 13, '#c2332b', { font: 'Sans' }],
		['燙青菜', 420.8, 62, 20, '#22314f', { down: true, hand: 'brush', step: 1.12 }], ['30', 420.8, 142, 13, '#22314f', { font: 'Sans' }],
		['筍乾', 438.9, 62, 20, '#3a4f9a', { down: true, hand: 'brush', step: 1.12 }], ['30', 438.9, 142, 13, '#3a4f9a', { font: 'Sans' }],
		['油豆腐', 457.0, 62, 20, '#c2332b', { down: true, hand: 'brush', step: 1.12 }], ['10', 457.0, 142, 13, '#c2332b', { font: 'Sans' }]
	] }],
	jinDoor: [0, 1720, 160, 32, { back: '#1c1a1a', round: 0, words: [['教指多請敬', 80, 16, 24, '#e2342a', { step: 1.2 }]] }],
	jinSeats: [0, 1752, 80, 32, { back: '#ffffff', round: 0, words: [['座位區', 40, 16, 23, '#d8231c']] }],
	jinTakeaway: [80, 1752, 80, 32, { back: '#ffffff', round: 0, words: [['外帶區', 40, 16, 23, '#d8231c']] }],
	// Din Tai Fung, Xinyi Road: the red blade, what is under the letters on the stone, and the same name small in white and in red
	din: [1280, 1696, 128, 352, { back: '#c8161f', round: 4, words: [['鼎', 64, 58, 82, '#ffffff', { hand: 'run' }], ['DIN ディン', 64, 110, 15, '#ffffff', { font: 'Cinzel, Sans' }], ['泰', 64, 170, 82, '#ffffff', { hand: 'run' }], ['TAI タイ', 64, 222, 15, '#ffffff', { font: 'Cinzel, Sans' }], ['豐', 64, 282, 82, '#ffffff', { hand: 'run' }], ['FUNG フォン', 64, 334, 15, '#ffffff', { font: 'Cinzel, Sans' }]] }],
	dinWhite: [0, 1784, 160, 56, { words: [['鼎泰豐', 80, 28, 46, '#ffffff', { hand: 'run', step: 1.14 }]] }],
	// (its characters one by one, for the round base of the figure)
	dinWhite1: [0, 1784, 54, 56, {}],
	dinWhite2: [54, 1784, 52, 56, {}],
	dinWhite3: [106, 1784, 54, 56, {}],
	dinRed: [0, 1840, 160, 56, { words: [['鼎泰豐', 80, 28, 46, '#c8161f', { hand: 'run', step: 1.14 }]] }],
	dinName: [0, 1896, 160, 36, { words: [['DIN', 48, 18, 34, '#c8161f', { font: 'Cinzel' }], ['ディン', 122, 20, 23, '#c8161f', { font: 'Sans' }]] }],
	taiName: [0, 1932, 160, 36, { words: [['TAI', 52, 18, 34, '#c8161f', { font: 'Cinzel' }], ['タイ', 112, 20, 23, '#c8161f', { font: 'Sans' }]] }],
	fungName: [0, 1968, 160, 36, { words: [['FUNG', 46, 18, 27, '#c8161f', { font: 'Cinzel' }], ['フォン', 122, 20, 21, '#c8161f', { font: 'Sans' }]] }],
	no194: [0, 2004, 80, 44, { back: '#1f8a62', words: [['194', 40, 23, 30, '#ffffff', { font: 'Sans' }]] }],
	no10: [80, 2004, 80, 44, { back: '#1f8a62', words: [['10', 40, 23, 30, '#ffffff', { font: 'Sans' }]] }],
	// the bookshop next door to it, whose yellow board hangs down the whole front (it lies on its side here)
	kingstone: [160, 1868, 480, 64, { back: '#f6c51d', round: 0, words: [['金石文化廣場', 188, 32, 46, '#4a2413', { hand: 'run', turn: -Math.PI / 2, down: true, step: 1.2 }], ['信義店', 418, 32, 26, '#4a2413', { turn: -Math.PI / 2, down: true, step: 1.2 }]] }],
	kingstoneDoor: [160, 1932, 224, 56, { back: '#33201c', round: 0, words: [['金石堂書店', 112, 28, 40, '#f4f1ea', { hand: 'run', step: 1.06 }]] }],
	// Kuo's Astral Bookshop, Dihua Street: the trades of the old firm cut in stone (from the right), and the shop's own boards
	kuoLine: [160, 1824, 480, 44, { hand: 'board', lines: ['商卸類油粉麥糖砂產物陸海'], size: 34, ink: '#efeade', dark: '#77705f' }],
	kuoBlade: [1920, 1536, 128, 320, { back: '#f1efe9', round: 14, words: [['郭怡美書店', 80, 160, 52, '#1b2230', { hand: 'round', down: true, step: 1.08, thin: 0.72 }], ["Kuo's Astral Bookshop", 28, 160, 24, '#1b2230', { font: 'Sans', turn: Math.PI / 2 }]] }],
	kuoDoor: [384, 1932, 256, 56, { back: '#191615', round: 0, words: [['郭怡美書店', 128, 21, 34, '#f6e3b4', { hand: 'round', thin: 0.72, step: 1.1 }], ["Kuo's Astral Bookshop", 128, 47, 13, '#f6e3b4', { font: 'Sans' }]] }],
	// Chun Shui Tang, Siwei Street, Taichung: both blue boards are in seal script, the long one read from the right
	teaBoard: [0, 704, 512, 160, { back: '#23404c', round: 2, frame: '#d8c48a', also: [{ d: SEAL.tang, at: [62, 32, 0.92], ink: '#f3dc8f', line: 7 }, { d: SEAL.shui, at: [208, 32, 0.92], ink: '#f3dc8f', line: 7 }, { d: SEAL.chun, at: [338, 32, 0.92], ink: '#f3dc8f', line: 7 }, { t: '陽羨', x: 456, y: 54, size: 20, hand: 'round', ink: '#e8dcb0', down: true }, { t: '一九八三年創立', x: 484, y: 82, size: 13, hand: 'round', ink: '#e8dcb0', down: true }, { d: 'M0 0H16V20H0Z', at: [30, 100, 1], fill: '#e9ddcf', ink: '#c0443a', line: 3 }] }],
	teaPlaque: [512, 704, 128, 288, { back: '#1c6d9b', round: 0, also: [{ d: 'M8 0H62Q70 0 70 8V234Q70 242 62 242H8Q0 242 0 234V8Q0 0 8 0Z', at: [22, 24, 1], ink: '#f3d27a', line: 5 }, { d: SEAL.chun, at: [27, 32, 0.6], ink: '#ffe08a', line: 8 }, { d: SEAL.shui, at: [27, 112, 0.6], ink: '#ffe08a', line: 8 }, { d: SEAL.tang, at: [27, 190, 0.6], ink: '#ffe08a', line: 8 }, { t: '陽羨', x: 109, y: 60, size: 20, hand: 'round', ink: '#ffe08a', down: true }] }],
	teaSign: [0, 864, 320, 128, { back: '#f6f0da', round: 4, also: [{ d: SEAL.mark, at: [26, 40, 0.42], ink: '#c9382c', line: 9 }, { t: '春水堂', x: 180, y: 56, size: 62, hand: 'brush', ink: '#3a4146' }, { t: '創始店', x: 246, y: 106, size: 24, hand: 'brush', ink: '#3a4146' }] }],
	teaStone: [320, 864, 192, 128, { back: '#2b3236', round: 0, also: [...[...'世界珍珠奶茶發源地'].map((t, i) => ({ t, x: 96 + (i - 4) * 19.4, y: 34 + ((i - 4) * 1.15) ** 2, size: 20, hand: 'round', ink: '#dcb96a', turn: (i - 4) * 0.055 })), { t: 'est. 1983', x: 96, y: 74, size: 22, font: 'Poppins', ink: '#dcb96a' }, { t: 'The Origin of Pearl Milk Tea', x: 96, y: 105, size: 13, font: 'Poppins', ink: '#dcb96a' }] }],
	teaAwning: [0, 992, 512, 96, { also: [{ d: SEAL.mark, at: [78, 28, 0.36], ink: '#ffffff', line: 9 }, { t: '春水堂', x: 216, y: 46, size: 56, hand: 'run', ink: '#ffffff' }, { t: '人文茶館', x: 368, y: 50, size: 28, hand: 'brush', ink: '#ffffff' }] }],
	teaStop: [512, 992, 128, 96, { back: '#d8232c', round: 2, also: [{ t: '請勿停車', x: 64, y: 42, size: 26, hand: 'round', ink: '#ffffff' }, { t: 'NO PARKING', x: 64, y: 76, size: 14, font: 'Poppins', ink: '#ffffff' }] }],
	teaDisc: [1344, 704, 224, 224, { also: [{ d: 'M108 0A108 108 0 1 1 107.9 0Z', at: [4, 4, 1], fill: '#5b2b33', ink: '#c9a59b', line: 3 }, { d: 'M0 0H100V100H0Z', at: [70, 42, 0.84], fill: '#c8403c', ink: '#c8403c', line: 4 }, { d: SEAL.mark, at: [75, 47, 0.74], ink: '#f7d9cf', line: 7 }, ...[...'春水堂人文茶館'].map((t, i) => { const a = (i - 3) * 0.36; return { t, x: 112 + Math.sin(a) * 86, y: 112 + Math.cos(a) * 86, size: 27, hand: 'round', ink: '#f0dcd2', turn: -a }; })] }],
	teaRed: [1568, 896, 128, 64, { back: '#e8b63c', round: 0, also: [{ d: 'M0 0H100V38H0Z', at: [14, 13, 1], fill: '#cf2d2b', ink: '#cf2d2b', line: 3 }, { t: '潤陶', x: 64, y: 32, size: 36, hand: 'run', ink: '#26150f', step: 44 }] }],
	// Yongkang Beef Noodle, Jinshan South Road, Taipei
	beefTop: [792, 1536, 448, 216, { back: '#d6f1dd', round: 0, also: [{ t: '創立於民國五二年', x: 224, y: 26, size: 25, hand: 'brush', ink: '#1f2422', step: 27 }, { t: '永', x: 84, y: 102, size: 98, hand: 'run', ink: '#15191a' }, { t: '牛肉麵', x: 224, y: 100, size: 82, hand: 'run', ink: '#d2323f', step: 72 }, { t: '康', x: 366, y: 102, size: 104, hand: 'run', ink: '#15191a' }, { t: 'Since 1963', x: 224, y: 186, size: 25, font: 'Poppins', ink: '#15191a' }] }],
	beef: [640, 960, 1136, 128, { back: '#bcc238', round: 0, also: [{ d: 'M8 0H92Q100 0 100 8V92Q100 100 92 100H8Q0 100 0 92V8Q0 0 8 0Z', at: [126, 13, 1.02], fill: '#f1ecd8', ink: '#9c2230', line: 5 }, { t: '牛', x: 162, y: 48, size: 62, hand: 'run', ink: '#1a1a18' }, { t: '肉', x: 204, y: 56, size: 38, hand: 'run', ink: '#1a1a18' }, { t: '麵', x: 202, y: 91, size: 44, hand: 'run', ink: '#1a1a18' }, { d: 'M18 0A18 24 0 1 1 17.9 0Z', at: [138, 64, 1], fill: '#c62b30', ink: '#c62b30', line: 1 }, { t: '永康', x: 156, y: 88, size: 21, hand: 'brush', ink: '#fff4e0', down: true }, { t: '永康牛肉麵', x: 562, y: 50, size: 92, hand: 'run', ink: '#c02a4a', step: 117 }, { t: 'YONG-KANG BEEF NOODLE', x: 578, y: 109, size: 28, font: 'Sans', ink: '#b02a4a' }, { t: '2F', x: 952, y: 34, size: 62, font: 'Sans', ink: '#1a1f1c' }, { d: 'M0 0H118', at: [893, 64, 1], ink: '#1a1f1c', line: 5 }, { t: '雅座', x: 952, y: 94, size: 58, hand: 'board', ink: '#1a1f1c', step: 66 }] }],
	beefFlag: [640, 1536, 88, 384, { back: '#d9cf3d', round: 0, frame: '#8d8a2e', also: [{ t: '永康牛肉麵', x: 44, y: 192, size: 72, hand: 'run', ink: '#c5282c', down: true, step: 74 }] }],
	beefPost: [728, 1536, 64, 384, { back: '#eef0ea', round: 0, frame: '#23272a', also: [{ d: 'M20 0A20 20 0 1 0 38 12M-6 12L40 22M-6 20L38 30', at: [14, 24, 0.9], ink: '#b3262a', line: 3.5 }, { t: '創於民國52年', x: 32, y: 74, size: 7, hand: 'round', ink: '#2a2a2a', step: 6.4 }, { t: '永康牛肉麵', x: 32, y: 205, size: 48, hand: 'run', ink: '#b91f26', down: true, step: 50 }, { t: '專門店', x: 32, y: 352, size: 17, hand: 'board', ink: '#b91f26' }] }],
	beefSince: [640, 856, 704, 64, { also: [{ t: '創於', x: 92, y: 32, size: 44, hand: 'board', ink: '#c5282c', step: 52 }, { t: '1963', x: 206, y: 32, size: 46, font: 'Sans', ink: '#c5282c' }, { t: '年', x: 288, y: 32, size: 44, hand: 'board', ink: '#c5282c' }, { t: '50', x: 380, y: 32, size: 46, font: 'Sans', ink: '#c5282c' }, { t: '餘年老店', x: 530, y: 32, size: 44, hand: 'board', ink: '#c5282c', step: 52 }] }],
	beefDishes: [1568, 704, 208, 192, { back: '#e9e2ea', round: 0, frame: '#8a7f8c', also: [{ t: '永康', x: 104, y: 14, size: 18, hand: 'run', ink: '#1a1a1a' }, ...['粉蒸排骨', '紅油抄手', '粉蒸肥腸', '紅燒牛肉麵', '紅燒牛筋麵', '半筋半肉麵', '清燉牛肉麵', '擔擔麵', '炸醬麵'].map((t, i) => ({ t, x: 16 + (i % 3) * 65, y: 47 + Math.floor(i / 3) * 57, size: 11, hand: 'brush', ink: '#2a2024', down: true, step: 9.6 })), ...[150, 150, 150, 310, 350, 330, 310, 150, 180].map((n, i) => ({ t: 'NT$ ' + n, x: 44 + (i % 3) * 65, y: 68 + Math.floor(i / 3) * 55, size: 8, font: 'Sans', ink: '#a3242c' }))] }],
	beefMenu: [1408, 1888, 512, 160, { back: '#b8143f', round: 0, frame: '#ffffff', also: [{ d: 'M0 84H484M0 108H484' + [...Array(13)].map((_, i) => `M${52 + i * 36} 0V132`).join(''), at: [14, 14, 1], ink: '#f6dfe2', line: 2 }, { t: '名稱', x: 40, y: 56, size: 24, hand: 'board', ink: '#ffffff', down: true, step: 38 }, { t: '小', x: 40, y: 110, size: 20, hand: 'board', ink: '#ffffff' }, { t: '大', x: 40, y: 134, size: 20, hand: 'board', ink: '#ffffff' }, ...[['紅燒牛肉麵', 280, 310], ['紅燒牛筋麵', 320, 350], ['半筋半肉麵', 300, 330], ['清燉牛肉麵', 280, 310], ['清燉牛雜麵', 280, 310], ['牛肉湯麵', 150, 180], ['排骨麵', 220, 250], ['炸醬麵', 150, 180], ['擔擔麵', 130, 150], ['紅油抄手', 150, ''], ['粉蒸排骨', 150, ''], ['粉蒸肥腸', 150, '']].flatMap(([t, a, b], i) => [{ t, x: 84 + i * 36, y: 56, size: 15.5, hand: 'board', ink: '#ffffff', down: true, step: 80 / t.length }, { t: '' + a, x: 84 + i * 36, y: 111, size: 15, font: 'Sans', ink: '#ffffff' }, { t: '' + b, x: 84 + i * 36, y: 135, size: 15, font: 'Sans', ink: '#ffffff' }])] }],
	// Hot-Star Large Fried Chicken, the second shop in Shilin night market, Taipei
	hot: [640, 704, 704, 152, { back: '#d9edf6', round: 0, also: [...bun(66, 26, 1, '#1b3f9e'), { t: 'Large Fried Chicken', x: 122, y: 127, size: 12.5, font: 'Sans', ink: '#1b3f9e' }, { t: '士林', x: 250, y: 82, size: 48, hand: 'round', ink: '#1b3f9e', down: true, step: 50 }, { t: '大雞排創始店', x: 370, y: 24, size: 24, hand: 'round', ink: '#1b3f9e', step: 27 }, { t: '士林二店', x: 632, y: 28, size: 20, hand: 'round', ink: '#1b3f9e', step: 23 }, { t: '豪大大雞排', x: 484, y: 90, size: 86, hand: 'round', ink: '#ffffff', rim: '#1b4fb8', step: 80 }] }],
	hotStrip: [640, 920, 704, 40, { back: '#1787b4', round: 0, also: [{ t: '本店在中國商標為', x: 178, y: 20, size: 29, hand: 'round', ink: '#ffffff', step: 34 }, ...bun(330, 5, 0.3, '#ffffff', '#1787b4'), { t: '正豪大大雞排', x: 494, y: 20, size: 29, hand: 'round', ink: '#ffffff', step: 34 }] }],
	hotCounter: [792, 1752, 448, 96, { back: '#eaf5fb', round: 0, also: [...bun(12, 16, 0.6, '#1b3f9e'), { t: '豪大大雞排', x: 270, y: 48, size: 74, hand: 'round', ink: '#ffffff', rim: '#1b4fb8', step: 68 }] }],
	hotRule: [792, 1848, 448, 72, { back: '#1f93ad', round: 0, also: [{ t: '各位顧客請依此圖形排隊', x: 134, y: 17, size: 18, hand: 'round', ink: '#ffffff', step: 21 }, { d: 'M0 0H140V8H0V16H140', at: [288, 9, 1], ink: '#ffffff', line: 4 }, { t: '本店雞排一律不切每片', x: 176, y: 51, size: 31, hand: 'round', ink: '#ffffff', step: 32.5 }, { t: '60', x: 366, y: 51, size: 34, font: 'Sans', ink: '#ffffff' }, { t: '元', x: 408, y: 51, size: 31, hand: 'round', ink: '#ffffff' }] }]
};
