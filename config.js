// 後端 Google Apps Script 網址（重新部署後若網址變更，只需改這一行）
var GAS_API_URL = 'https://script.google.com/macros/s/AKfycbx6G-_ssqzHPZEsEYJEQNPX6ttUqbPVdKmdSJkMap_BR_f6I3OqCeAIx_g15MtUVWM3/exec';

var STANDARD_PASSAGES = [
  '《六國論》', '《出師表》', '《師說》', '《逍遙遊》',
  '《魚我所欲也》', '《勸學》', '《詞三首·念奴嬌》', '《詞三首·青玉案》',
  '《詞三首·聲聲慢》', '《詩三首·山居秋暝》', '《詩三首·登樓》', '《詩三首·月下獨酌》',
  '《廉頗藺相如列傳》', '《論仁、論孝、論君子》', '《始得西山宴遊記》', '《岳陽樓記》'
];

// 計分測驗關卡設定（終極比較題：1 題、15 秒、100 分）
var EXAM_LEVEL_CONFIG = {
  1: { label: '第1關', count: 5, timePerQ: 25, pointsPerQ: 2,   passScore: 6,   maxPassages: 1 },
  2: { label: '第2關', count: 5, timePerQ: 20, pointsPerQ: 4,   passScore: 12,  maxPassages: 2 },
  3: { label: '第3關', count: 5, timePerQ: 18, pointsPerQ: 8,   passScore: 24,  maxPassages: 3 },
  4: { label: '第4關', count: 3, timePerQ: 15, pointsPerQ: 10,  passScore: 0,   maxPassages: 16 },
  5: { label: '終極比較題', count: 1, timePerQ: 15, pointsPerQ: 100, passScore: 100, maxPassages: 16 }
};

// 小遊戲 5 關統一設定（Level 1-4 必答，Level 5 比較題可選；全對 10 倍大賞）
var MG_UNIFIED_LEVELS = [
  { name: 'Level 1', count: 4, points: 1,  time: 25, maxPassages: 1,  diffMin: 1, diffMax: 2, isComp: false, gridSize: 2, pass: 2, passTitle: '童生' },
  { name: 'Level 2', count: 4, points: 2,  time: 22, maxPassages: 2,  diffMin: 2, diffMax: 3, isComp: false, gridSize: 3, pass: 2, passTitle: '秀才' },
  { name: 'Level 3', count: 4, points: 3,  time: 19, maxPassages: 3,  diffMin: 3, diffMax: 4, isComp: false, gridSize: 4, pass: 2, passTitle: '舉人' },
  { name: 'Level 4', count: 4, points: 4,  time: 16, maxPassages: 16, diffMin: 4, diffMax: 5, isComp: false, gridSize: 5, pass: 2, passTitle: '進士' },
  { name: 'Level 5（比較題）', count: 3, points: 10, time: 20, maxPassages: 16, diffMin: 3, diffMax: 4, isComp: true, gridSize: 3, pass: 2, passTitle: '狀元' }
];

var MG_RULES_HTML = {
  mg_exam:   '<strong>📜 科舉闖關（選擇題）：</strong>Level 1–4 各 4 題（1/2/3/4 分，難度 1-2 至 4-5），完成後可選答 Level 5 比較題（3 題×10 分），全部答對獲 10 倍終極大賞！',
  mg_match:  '<strong>🔗 字詞配對（配對題｜每關 5 條生命值）：</strong>左邊「題目」配右邊「正確答案」，依關卡限定篇章數與難度。',
  mg_flip:   '<strong>🂠 水墨翻牌（記憶配對｜每關 5 條生命值）：</strong>3D 翻開水墨牌配對，配錯扣除 1 條生命值。',
  mg_speed:  '<strong>⚡ 限時疾答（是非判斷）：</strong>限時遞減（25→22→19→16 秒），每關最少答對一半才能晉級。',
  mg_grid:   '<strong>🔍 詞海尋蹤（挑錯字｜每關 5 條生命值）：</strong>從 2×2 至 5×5 網格找出唯一配對錯誤的一格（全級維持 25 秒/題）。',
  mg_streak: '<strong>🔥 連擊擂台（選擇題）：</strong>即時統計最高連勝紀錄，每關最少答對一半才能晉級。',
  mg_cloze:  '<strong>✍️ 詩句填空（點選歸位｜僅限原文背誦）：</strong>僅從「原文背誦」題型抽題，點選正確選項即時填入空白格。'
};

var MG_GAME_TITLES = {
  mg_exam:   '📜 科舉闖關',
  mg_match:  '🔗 字詞配對',
  mg_flip:   '🂠 水墨翻牌',
  mg_speed:  '⚡ 限時疾答',
  mg_grid:   '🔍 詞海尋蹤',
  mg_streak: '🔥 連擊擂台',
  mg_cloze:  '✍️ 詩句填空'
};

// 8 階功名（童生 → 狀元；榜眼 6000 分、狀元 10000 分）
var RANK_TIERS = [
  { level: 1, title: '童生', minScore: 0,     minItems: 0,  discount: 1.00, label: '原價' },
  { level: 2, title: '秀才', minScore: 100,   minItems: 0,  discount: 0.95, label: '95 折' },
  { level: 3, title: '舉人', minScore: 500,   minItems: 1,  discount: 0.90, label: '9 折' },
  { level: 4, title: '貢士', minScore: 1000,  minItems: 2,  discount: 0.88, label: '88 折' },
  { level: 5, title: '進士', minScore: 2000,  minItems: 4,  discount: 0.85, label: '85 折' },
  { level: 6, title: '探花', minScore: 3000,  minItems: 6,  discount: 0.82, label: '82 折' },
  { level: 7, title: '榜眼', minScore: 6000,  minItems: 8,  discount: 0.80, label: '8 折' },
  { level: 8, title: '狀元', minScore: 10000, minItems: 10, discount: 0.75, label: '75 折' }
];

// 10 大個人造型部位商店
var SHOP_ITEMS = [
  { id: 'eye_calm',     cat: 'eye',    name: '丹鳳眼',     price: 40,  tag: '眼睛款式' },
  { id: 'eye_bright',   cat: 'eye',    name: '明眸亮眼',   price: 60,  tag: '眼睛款式' },
  { id: 'nose_slim',    cat: 'nose',   name: '秀氣直鼻',   price: 40,  tag: '鼻款式' },
  { id: 'mouth_smile',  cat: 'mouth',  name: '微笑唇',     price: 40,  tag: '嘴巴款式' },
  { id: 'face_oval',    cat: 'face',   name: '清秀瓜子臉', price: 60,  tag: '面型' },
  { id: 'ear_jade',     cat: 'ear',    name: '垂珠福耳',   price: 50,  tag: '耳型' },
  { id: 'hair_bun',     cat: 'hair',   name: '書生束髮',   price: 60,  tag: '髮型' },
  { id: 'hair_cat',     cat: 'hair',   name: '貓耳髮箍',   price: 100, tag: '髮型' },
  { id: 'outfit_qing',  cat: 'outfit', name: '竹林青衫',   price: 80,  tag: '服式' },
  { id: 'outfit_hood',  cat: 'outfit', name: '學院衛衣',   price: 120, tag: '服式' },
  { id: 'outfit_red',   cat: 'outfit', name: '緋紅舉人袍', price: 240, tag: '服式' },
  { id: 'outfit_gold',  cat: 'outfit', name: '金絲狀元袍', price: 500, tag: '服式' },
  { id: 'head_hat',     cat: 'head',   name: '儒生方巾',   price: 150, tag: '髮飾／頭飾' },
  { id: 'head_crown',   cat: 'head',   name: '狀元金冠',   price: 400, tag: '髮飾／頭飾' },
  { id: 'tool_fan',     cat: 'tool',   name: '羽扇',       price: 90,  tag: '所持工具' },
  { id: 'tool_brush',   cat: 'tool',   name: '狼毫毛筆',   price: 90,  tag: '所持工具' },
  { id: 'shoe_cloud',   cat: 'shoe',   name: '祥雲皂靴',   price: 70,  tag: '鞋款' }
];
