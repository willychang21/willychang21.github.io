// Where each sign is on signs.webp (x, y, width, height) and how scripts/render-signs.mjs paints it.
// Chinese signs are written stroke by stroke, not set in a font. `hand` is the way they are written:
// `board` is the thick regular script of shop boards, `gilt` the same carved and gilded, `run` a
// loaded brush in running script, `round` the round letters that sign painters and neon benders use.
export const SIZE = [2048, 2048];
export const SIGNS = {
	fju: [0, 0, 512, 512, { back: '#ffffff', round: 256, logo: 'fju', inset: 78 }],
	tiktok: [512, 0, 512, 512, { logo: 'tiktok' }],
	clock: [1792, 0, 256, 256, { back: '#fffaf0', round: 128, clock: true }],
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
	starbucks: [640, 512, 1024, 160, { lines: ['STARBUCKS COFFEE'], size: 96, font: 'Poppins', back: '#5a3a26', ink: '#ffffff' }],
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
	teahouse: [1792, 704, 96, 384, { hand: 'brush', columns: ['阿妹茶樓'], size: 84, ink: '#1d0f0c' }],
	opera: [640, 1216, 384, 64, { hand: 'board', lines: ['臺中國家歌劇院'], size: 50, ink: '#ffffff' }],
	operaName: [1024, 1216, 384, 64, { lines: ['National Taichung Theater'], size: 28, font: 'Poppins', ink: '#ffffff' }],
	market: [768, 704, 1024, 384, { lines: ['PUBLIC MARKET', 'CENTER'], size: 156, font: 'Oswald', tube: '#ff3b2e' }],
	fish: [768, 1104, 1024, 112, { lines: ['FARMERS  MARKET'], size: 96, font: 'Oswald', tube: '#ff3b2e' }],
	// the shops of Taipei
	tea: [0, 704, 640, 192, { hand: 'gilt', run: true, lines: ['珍珠奶茶'], size: 158, back: '#3a2219', grain: '#4c2e20', ink: '#f0c869', edge: '#b98a3e' }],
	beef: [0, 896, 512, 192, { hand: 'run', lines: ['牛肉麵'], size: 172, back: '#efdfb6', ink: '#8e1d18', worn: true }],
	beefLamp: [512, 896, 192, 192, { hand: 'board', lines: ['牛'], size: 128, back: '#f6f1e4', ink: '#c3231c', ring: '#c3231c' }],
	beefMenu: [1408, 1888, 512, 160, { hand: 'brush', columns: ['紅燒牛肉麵', '清燉牛肉麵', '牛肉湯麵', '粉蒸排骨', '燙青菜'], size: 27, back: '#a93428', ink: '#fff3cf', slips: true }],
	lu: [0, 1536, 160, 512, { hand: 'board', lines: [...'滷肉飯'], size: 146, back: '#c8201d', ink: '#ffe14a', edge: '#ffe14a' }],
	luMenu: [160, 1536, 480, 320, { hand: 'brush', columns: ['滷肉飯二五', '雞肉飯三十', '貢丸湯三十', '赤肉羹五十', '燙青菜三十'], size: 56, back: '#ffe43d', ink: '#c3231c' }],
	yan: [640, 1536, 640, 224, { hand: 'round', lines: ['鹽酥雞'], size: 196, back: '#17120f', ink: '#e6ff3c', halo: '#7c9a00' }],
	yanMenu: [640, 1760, 640, 160, { hand: 'round', columns: ['鹽酥雞', '甜不辣', '四季豆', '魷魚', '米血', '香菇', '花枝丸'], size: 42, back: '#ffb01f', ink: '#5a1a08', slips: true }],
	book: [1280, 1536, 640, 160, { hand: 'board', lines: ['臺北書店'], size: 138, ink: '#f5e6bd', dark: '#6b4a1e' }],
	bookSide: [1920, 1536, 128, 448, { hand: 'board', lines: [...'書店'], size: 116, back: '#1f3f78', ink: '#ffffff', edge: '#ffffff' }],
	baoFlag: [1280, 1696, 128, 352, { hand: 'run', lines: [...'小籠包'], size: 112, back: '#c4211c', ink: '#fff6e4' }],
	teaMenu: [1408, 1696, 512, 192, { hand: 'brush', columns: ['珍珠奶茶', '桂花烏龍', '鐵觀音', '冰紅茶', '茉香綠茶', '金萱'], size: 40, back: '#d9b27a', ink: '#2d1a10', slips: true }]
};
