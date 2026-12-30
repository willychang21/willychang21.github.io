// Where each sign is on signs.webp (x, y, width, height) and how scripts/render-signs.mjs paints it.
// Chinese signs are written stroke by stroke, not set in a font. `hand` is the way they are written:
// `board` is the thick regular script of shop boards, `gilt` the same carved and gilded, `run` a
// loaded brush in running script, `round` the round letters that sign painters and neon benders use.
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
	tea: [0, 704, 640, 192, { hand: 'gilt', run: true, lines: ['珍珠奶茶'], size: 158, back: '#3a2219', grain: '#4c2e20', ink: '#f0c869', edge: '#b98a3e' }],
	beef: [0, 896, 512, 192, { hand: 'run', lines: ['牛肉麵'], size: 172, back: '#efdfb6', ink: '#8e1d18', worn: true }],
	beefLamp: [512, 896, 192, 192, { hand: 'board', lines: ['牛'], size: 128, back: '#f6f1e4', ink: '#c3231c', ring: '#c3231c' }],
	beefMenu: [1408, 1888, 512, 160, { hand: 'brush', columns: ['紅燒牛肉麵', '清燉牛肉麵', '牛肉湯麵', '粉蒸排骨', '燙青菜'], size: 27, back: '#a93428', ink: '#fff3cf', slips: true }],
	yan: [640, 1536, 640, 224, { hand: 'round', lines: ['鹽酥雞'], size: 196, back: '#17120f', ink: '#e6ff3c', halo: '#7c9a00' }],
	yanMenu: [640, 1760, 640, 160, { hand: 'round', columns: ['鹽酥雞', '甜不辣', '四季豆', '魷魚', '米血', '香菇', '花枝丸'], size: 42, back: '#ffb01f', ink: '#5a1a08', slips: true }],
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
	teaMenu: [1408, 1696, 512, 192, { hand: 'brush', columns: ['珍珠奶茶', '桂花烏龍', '鐵觀音', '冰紅茶', '茉香綠茶', '金萱'], size: 40, back: '#d9b27a', ink: '#2d1a10', slips: true }]
};
