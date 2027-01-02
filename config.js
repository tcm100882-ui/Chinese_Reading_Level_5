// 後端 Google Apps Script 網址（重新部署後若網址變更，只需改這一行）
var GAS_API_URL = 'https://script.google.com/macros/s/AKfycbx6G-_ssqzHPZEsEYJEQNPX6ttUqbPVdKmdSJkMap_BR_f6I3OqCeAIx_g15MtUVWM3/exec';

var STANDARD_PASSAGES = [
  '《六國論》', '《出師表》', '《師說》', '《逍遙遊》',
  '《魚我所欲也》', '《勸學》', '《詞三首·念奴嬌》', '《詞三首·青玉案》',
  '《詞三首·聲聲慢》', '《詩三首·山居秋暝》', '《詩三首·登樓》', '《詩三首·月下獨酌》',
  '《廉頗藺相如列傳》', '《論仁、論孝、論君子》', '《始得西山宴遊記》', '《岳陽樓記》'
];

// 計分測驗關卡設定（前 4 關滿分 420 分；終極比較題 1 題、15 秒、280 分；合計 700 分）
var EXAM_LEVEL_CONFIG = {
  1: { label: '第1關', count: 5, timePerQ: 25, pointsPerQ: 10,  passScore: 30,  maxPassages: 1 },
  2: { label: '第2關', count: 5, timePerQ: 20, pointsPerQ: 20,  passScore: 60,  maxPassages: 2 },
  3: { label: '第3關', count: 5, timePerQ: 18, pointsPerQ: 30,  passScore: 90,  maxPassages: 3 },
  4: { label: '第4關', count: 3, timePerQ: 15, pointsPerQ: 40,  passScore: 0,   maxPassages: 16 },
  5: { label: '終極比較題', count: 1, timePerQ: 15, pointsPerQ: 280, passScore: 280, maxPassages: 16 }
};

// 小遊戲 5 關統一設定（基礎滿分 450 分；Level 1-4 必答，Level 5 比較題可選；全對 2 倍大賞，最高 900 分）
var MG_UNIFIED_LEVELS = [
  { name: 'Level 1', count: 4, points: 10, time: 25, maxPassages: 1,  diffMin: 1, diffMax: 2, isComp: false, gridSize: 2, pass: 2, passTitle: '童生' },
  { name: 'Level 2', count: 4, points: 15, time: 22, maxPassages: 2,  diffMin: 2, diffMax: 3, isComp: false, gridSize: 3, pass: 2, passTitle: '秀才' },
  { name: 'Level 3', count: 4, points: 20, time: 19, maxPassages: 3,  diffMin: 3, diffMax: 4, isComp: false, gridSize: 4, pass: 2, passTitle: '舉人' },
  { name: 'Level 4', count: 4, points: 30, time: 16, maxPassages: 16, diffMin: 4, diffMax: 5, isComp: false, gridSize: 5, pass: 2, passTitle: '進士' },
  { name: 'Level 5（比較題）', count: 3, points: 50, time: 20, maxPassages: 16, diffMin: 3, diffMax: 4, isComp: true, gridSize: 3, pass: 2, passTitle: '狀元' }
];

var MG_RULES_HTML = {
  mg_exam:   '<strong>📜 科舉闖關（選擇題）：</strong>Level 1–4 各 4 題（10/15/20/30 分，難度 1-2 至 4-5），完成後可選答 Level 5 比較題（3 題×50 分），全部答對獲 2 倍終極大賞（900 分）！',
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

// 8 階功名（配合全站統一積分平衡；童生 → 狀元 120,000 分）
var RANK_TIERS = [
  { level: 1, title: '童生', minScore: 0,      minItems: 0,  discount: 1.00, label: '原價' },
  { level: 2, title: '秀才', minScore: 1500,   minItems: 0,  discount: 0.95, label: '95 折' },
  { level: 3, title: '舉人', minScore: 5000,   minItems: 1,  discount: 0.90, label: '9 折' },
  { level: 4, title: '貢士', minScore: 12000,  minItems: 2,  discount: 0.88, label: '88 折' },
  { level: 5, title: '進士', minScore: 25000,  minItems: 4,  discount: 0.85, label: '85 折' },
  { level: 6, title: '探花', minScore: 45000,  minItems: 6,  discount: 0.82, label: '82 折' },
  { level: 7, title: '榜眼', minScore: 75000,  minItems: 8,  discount: 0.80, label: '8 折' },
  { level: 8, title: '狀元', minScore: 120000, minItems: 10, discount: 0.75, label: '75 折' }
];

// 稀有度設定
var RARITY_META = {
  common:    { label: '普通', color: '#8a8275' },
  rare:      { label: '精良', color: '#2b6cb0' },
  epic:      { label: '稀有', color: '#6b46c1' },
  legendary: { label: '傳說', color: '#c6922c' }
};

// 首波推出 4 大高辨識度分類
var SHOP_CATEGORIES = [
  { id: 'eye',    name: '👁️ 眼睛款式' },
  { id: 'mouth',  name: '👄 嘴巴款式' },
  { id: 'outfit', name: '👘 服式' },
  { id: 'head',   name: '👑 髮飾／頭飾／帽／頭盔' }
];

// 4 大分類 × 10 款 = 40 款商品（已配合新積分體系重新定價：普通 300-600 / 精良 1200-2500 / 稀有 4000-6500 / 傳說 10000-15000）
var SHOP_ITEMS = [
  // 1. 眼睛款式 (10)
  { id: 'eye_calm',       cat: 'eye', name: '丹鳳眼',     price: 350,   rarity: 'common',    tag: '眼睛款式' },
  { id: 'eye_peach',      cat: 'eye', name: '桃花電眼',   price: 1200,  rarity: 'rare',      tag: '眼睛款式' },
  { id: 'eye_wink',       cat: 'eye', name: '俏皮眨眼',   price: 400,   rarity: 'common',    tag: '眼睛款式' },
  { id: 'eye_star',       cat: 'eye', name: '星辰閃眸',   price: 4200,  rarity: 'epic',      tag: '眼睛款式' },
  { id: 'eye_sharp',      cat: 'eye', name: '英氣劍眉眼', price: 1500,  rarity: 'rare',      tag: '眼睛款式' },
  { id: 'eye_glasses',    cat: 'eye', name: '圓框金絲鏡', price: 1800,  rarity: 'rare',      tag: '眼睛款式' },
  { id: 'eye_sunglasses', cat: 'eye', name: '帥氣墨鏡',   price: 4800,  rarity: 'epic',      tag: '眼睛款式' },
  { id: 'eye_monocle',    cat: 'eye', name: '偵探單片鏡', price: 5000,  rarity: 'epic',      tag: '眼睛款式' },
  { id: 'eye_red',        cat: 'eye', name: '緋紅寫輪眼', price: 11000, rarity: 'legendary', tag: '眼睛款式' },
  { id: 'eye_gold',       cat: 'eye', name: '金瞳慧眼',   price: 12500, rarity: 'legendary', tag: '眼睛款式' },

  // 2. 嘴巴款式 (10)
  { id: 'mouth_smile',    cat: 'mouth', name: '微笑唇',     price: 300,   rarity: 'common',    tag: '嘴巴款式' },
  { id: 'mouth_grin',     cat: 'mouth', name: '露齒大笑',   price: 380,   rarity: 'common',    tag: '嘴巴款式' },
  { id: 'mouth_cat',      cat: 'mouth', name: '貓咪嘴',     price: 1200,  rarity: 'rare',      tag: '嘴巴款式' },
  { id: 'mouth_o',        cat: 'mouth', name: '驚訝圓嘴',   price: 350,   rarity: 'common',    tag: '嘴巴款式' },
  { id: 'mouth_cherry',   cat: 'mouth', name: '櫻桃小嘴',   price: 1350,  rarity: 'rare',      tag: '嘴巴款式' },
  { id: 'mouth_tongue',   cat: 'mouth', name: '吐舌調皮',   price: 1500,  rarity: 'rare',      tag: '嘴巴款式' },
  { id: 'mouth_bamboo',   cat: 'mouth', name: '叼青竹葉',   price: 4500,  rarity: 'epic',      tag: '嘴巴款式' },
  { id: 'mouth_brush',    cat: 'mouth', name: '口含毛筆',   price: 5000,  rarity: 'epic',      tag: '嘴巴款式' },
  { id: 'mouth_beard',    cat: 'mouth', name: '仙風長髯',   price: 10000, rarity: 'legendary', tag: '嘴巴款式' },
  { id: 'mouth_flame',    cat: 'mouth', name: '炎龍吐息',   price: 12000, rarity: 'legendary', tag: '嘴巴款式' },

  // 3. 服式 (10)
  { id: 'outfit_qing',    cat: 'outfit', name: '竹林青衫',   price: 500,   rarity: 'common',    tag: '服式' },
  { id: 'outfit_ink',     cat: 'outfit', name: '水墨長袍',   price: 600,   rarity: 'common',    tag: '服式' },
  { id: 'outfit_hood',    cat: 'outfit', name: '學院衛衣',   price: 1800,  rarity: 'rare',      tag: '服式' },
  { id: 'outfit_lotus',   cat: 'outfit', name: '荷粉襦裙',   price: 2000,  rarity: 'rare',      tag: '服式' },
  { id: 'outfit_indigo',  cat: 'outfit', name: '雲紋靛袍',   price: 2200,  rarity: 'rare',      tag: '服式' },
  { id: 'outfit_purple',  cat: 'outfit', name: '紫霞仙衣',   price: 5200,  rarity: 'epic',      tag: '服式' },
  { id: 'outfit_red',     cat: 'outfit', name: '緋紅舉人袍', price: 5800,  rarity: 'epic',      tag: '服式' },
  { id: 'outfit_armor',   cat: 'outfit', name: '玄鐵輕甲',   price: 6500,  rarity: 'epic',      tag: '服式' },
  { id: 'outfit_jade',    cat: 'outfit', name: '翡翠朝服',   price: 12000, rarity: 'legendary', tag: '服式' },
  { id: 'outfit_gold',    cat: 'outfit', name: '金絲狀元袍', price: 15000, rarity: 'legendary', tag: '服式' },

  // 4. 髮飾／頭飾／帽／頭盔 (10)
  { id: 'head_ribbon',    cat: 'head', name: '青絲髮帶',   price: 450,   rarity: 'common',    tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_pin',       cat: 'head', name: '白玉髮簪',   price: 600,   rarity: 'common',    tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_flower',    cat: 'head', name: '海棠步搖',   price: 1800,  rarity: 'rare',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_hat',       cat: 'head', name: '儒生方巾',   price: 2000,  rarity: 'rare',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_bamboo',    cat: 'head', name: '江湖斗笠',   price: 4500,  rarity: 'epic',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_grad',      cat: 'head', name: '學士方帽',   price: 2500,  rarity: 'rare',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_off',       cat: 'head', name: '展翅烏紗',   price: 5500,  rarity: 'epic',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_helm',      cat: 'head', name: '玄鐵戰盔',   price: 6200,  rarity: 'epic',      tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_phoenix',   cat: 'head', name: '赤金鳳冠',   price: 13000, rarity: 'legendary', tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_crown',     cat: 'head', name: '狀元金龍冠', price: 15000, rarity: 'legendary', tag: '髮飾／頭飾／帽／頭盔' }
];
