// Where each sign is on signs.webp (x, y, width, height) and how scripts/render-signs.mjs paints it.
export const SIZE = [2048, 1536];
const shop = (x, s, back, ink) => [x, 704, 128, 512, { lines: [...s], size: 98, back, ink, edge: ink }];
export const SIGNS = {
	fju: [0, 0, 512, 512, { back: '#ffffff', round: 256, logo: 'fju', inset: 78 }],
	tiktok: [512, 0, 512, 512, { logo: 'tiktok' }],
	zhong: [1024, 0, 256, 256, { lines: ['中'], size: 232, font: 'Serif', ink: '#d01c1c' }],
	mei: [1280, 0, 256, 256, { lines: ['美'], size: 232, font: 'Serif', ink: '#d01c1c' }],
	tang: [1536, 0, 256, 256, { lines: ['堂'], size: 232, font: 'Serif', ink: '#d01c1c' }],
	clock: [1792, 0, 256, 256, { back: '#fffaf0', round: 128, clock: true }],
	tiktokName: [1024, 256, 640, 224, { lines: ['TikTok'], size: 196, ink: '#ffffff' }],
	nvidia: [0, 512, 640, 176, { eye: '#76b900', lines: ['NVIDIA'], size: 118, ink: '#1a1a1a' }],
	nvidiaDark: [0, 1280, 640, 176, { eye: '#76b900', lines: ['NVIDIA'], size: 118, ink: '#ffffff' }],
	liberty: [640, 1280, 512, 176, { lines: ['自由廣場'], size: 118, font: 'Serif', ink: '#1f2a44' }],
	longshan: [1152, 1280, 448, 128, { lines: ['龍山寺'], size: 104, font: 'Serif', ink: '#ffd76a' }],
	jiufen: [1600, 1280, 448, 96, { lines: ['阿妹茶樓'], size: 78, font: 'Serif', ink: '#ffd76a' }],
	illinois: [1152, 1408, 640, 128, { lines: ['ILLINOIS'], size: 118, ink: '#ffffff' }],
	union: [0, 1472, 576, 64, { lines: ['ILLINI UNION'], size: 50, font: 'Serif', ink: '#6a5f50' }],
	grainger: [576, 1472, 576, 64, { lines: ['GRAINGER ENGINEERING LIBRARY'], size: 30, font: 'Serif', ink: '#6a5f50' }],
	siebel: [0, 1216, 640, 64, { lines: ['SIEBEL CENTER FOR COMPUTER SCIENCE'], size: 28, font: 'Serif', ink: '#4d453a' }],
	starbucks: [640, 512, 1024, 160, { lines: ['STARBUCKS COFFEE'], size: 98, back: '#5a3a26', ink: '#ffffff' }],
	foellinger: [1664, 512, 384, 64, { lines: ['FOELLINGER AUDITORIUM'], size: 32, font: 'Serif', ink: '#6a5f50' }],
	fujen: [1664, 288, 384, 128, { lines: ['輔仁大學'], size: 88, font: 'Serif', ink: '#ffffff' }],
	alma: [1664, 592, 384, 64, { lines: ['ALMA MATER'], size: 48, font: 'Serif', ink: '#f1e3c0' }],
	shop0: shop(0, '珍珠奶茶', '#f7e3c4', '#8a3d1c'),
	shop1: shop(128, '牛肉麵', '#c62f26', '#fff3c9'),
	shop2: shop(256, '小籠包', '#ffd13f', '#b3231d'),
	shop3: shop(384, '滷肉飯', '#1f6f5c', '#fff6df'),
	shop4: shop(512, '臺北書店', '#25508f', '#ffffff'),
	shop5: shop(640, '鹽酥雞', '#ef7a2a', '#ffffff'),
	market: [768, 704, 1024, 384, { lines: ['PUBLIC MARKET', 'CENTER'], size: 142, ink: '#ff3b2e' }],
	fish: [768, 1104, 1024, 112, { lines: ['FARMERS  MARKET'], size: 96, ink: '#ff3b2e' }]
};
