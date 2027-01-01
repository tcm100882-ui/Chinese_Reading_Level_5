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

// 10 大個人造型分類
var SHOP_CATEGORIES = [
  { id: 'eye',    name: '眼睛款式' },
  { id: 'nose',   name: '鼻款式' },
  { id: 'mouth',  name: '嘴巴款式' },
  { id: 'hair',   name: '髮型' },
  { id: 'face',   name: '面型' },
  { id: 'ear',    name: '耳型' },
  { id: 'outfit', name: '服式' },
  { id: 'head',   name: '髮飾／頭飾／帽／頭盔' },
  { id: 'tool',   name: '所持工具' },
  { id: 'shoe',   name: '鞋款' }
];

// 每類 10 款商品，共 100 款，各有不同價格
var SHOP_ITEMS = [
  // 1. 眼睛款式 (10)
  { id: 'eye_calm',     cat: 'eye', name: '丹鳳眼',   price: 40,  tag: '眼睛款式' },
  { id: 'eye_bright',   cat: 'eye', name: '明眸亮眼', price: 50,  tag: '眼睛款式' },
  { id: 'eye_wink',     cat: 'eye', name: '俏皮眨眼', price: 60,  tag: '眼睛款式' },
  { id: 'eye_sleepy',   cat: 'eye', name: '微醺睡眼', price: 70,  tag: '眼睛款式' },
  { id: 'eye_star',     cat: 'eye', name: '星辰閃眸', price: 90,  tag: '眼睛款式' },
  { id: 'eye_sharp',    cat: 'eye', name: '英氣劍眉眼', price: 110, tag: '眼睛款式' },
  { id: 'eye_happy',    cat: 'eye', name: '笑眼彎彎', price: 120, tag: '眼睛款式' },
  { id: 'eye_glasses',  cat: 'eye', name: '金絲圓鏡', price: 150, tag: '眼睛款式' },
  { id: 'eye_red',      cat: 'eye', name: '緋紅靈眸', price: 180, tag: '眼睛款式' },
  { id: 'eye_gold',     cat: 'eye', name: '金瞳慧眼', price: 240, tag: '眼睛款式' },

  // 2. 鼻款式 (10)
  { id: 'nose_dot',     cat: 'nose', name: '點墨小鼻', price: 20,  tag: '鼻款式' },
  { id: 'nose_slim',    cat: 'nose', name: '秀氣直鼻', price: 35,  tag: '鼻款式' },
  { id: 'nose_round',   cat: 'nose', name: '圓潤瓊鼻', price: 45,  tag: '鼻款式' },
  { id: 'nose_up',      cat: 'nose', name: '俏麗翹鼻', price: 55,  tag: '鼻款式' },
  { id: 'nose_high',    cat: 'nose', name: '英挺高鼻', price: 65,  tag: '鼻款式' },
  { id: 'nose_curve',   cat: 'nose', name: '婉約弧鼻', price: 75,  tag: '鼻款式' },
  { id: 'nose_blush',   cat: 'nose', name: '紅潤鼻頭', price: 85,  tag: '鼻款式' },
  { id: 'nose_cat',     cat: 'nose', name: '萌貓小鼻', price: 100, tag: '鼻款式' },
  { id: 'nose_band',    cat: 'nose', name: '俠客鼻貼', price: 115, tag: '鼻款式' },
  { id: 'nose_jade',    cat: 'nose', name: '白玉鼻飾', price: 140, tag: '鼻款式' },

  // 3. 嘴巴款式 (10)
  { id: 'mouth_smile',  cat: 'mouth', name: '微笑唇',   price: 30,  tag: '嘴巴款式' },
  { id: 'mouth_grin',   cat: 'mouth', name: '露齒大笑', price: 45,  tag: '嘴巴款式' },
  { id: 'mouth_cat',    cat: 'mouth', name: '貓咪嘴',   price: 60,  tag: '嘴巴款式' },
  { id: 'mouth_o',      cat: 'mouth', name: '驚訝圓嘴', price: 50,  tag: '嘴巴款式' },
  { id: 'mouth_flat',   cat: 'mouth', name: '沉穩抿嘴', price: 40,  tag: '嘴巴款式' },
  { id: 'mouth_cherry', cat: 'mouth', name: '櫻桃小嘴', price: 75,  tag: '嘴巴款式' },
  { id: 'mouth_smirk',  cat: 'mouth', name: '得意歪笑', price: 85,  tag: '嘴巴款式' },
  { id: 'mouth_tongue', cat: 'mouth', name: '吐舌調皮', price: 95,  tag: '嘴巴款式' },
  { id: 'mouth_fang',   cat: 'mouth', name: '小虎牙笑', price: 120, tag: '嘴巴款式' },
  { id: 'mouth_beard',  cat: 'mouth', name: '儒雅小鬚', price: 150, tag: '嘴巴款式' },

  // 4. 髮型 (10)
  { id: 'hair_bun',     cat: 'hair', name: '書生束髮', price: 60,  tag: '髮型' },
  { id: 'hair_short',   cat: 'hair', name: '俐落短髮', price: 70,  tag: '髮型' },
  { id: 'hair_long',    cat: 'hair', name: '飄逸長髮', price: 90,  tag: '髮型' },
  { id: 'hair_twins',   cat: 'hair', name: '雙髻丸子', price: 100, tag: '髮型' },
  { id: 'hair_ponytail',cat: 'hair', name: '高馬尾',   price: 110, tag: '髮型' },
  { id: 'hair_cat',     cat: 'hair', name: '貓耳髮箍', price: 130, tag: '髮型' },
  { id: 'hair_wave',    cat: 'hair', name: '雲捲墨髮', price: 150, tag: '髮型' },
  { id: 'hair_silver',  cat: 'hair', name: '銀霜仙髮', price: 220, tag: '髮型' },
  { id: 'hair_blue',    cat: 'hair', name: '靛青俠髮', price: 240, tag: '髮型' },
  { id: 'hair_gold',    cat: 'hair', name: '鎏金天驕', price: 320, tag: '髮型' },

  // 5. 面型 (10)
  { id: 'face_oval',    cat: 'face', name: '清秀瓜子臉', price: 50,  tag: '面型' },
  { id: 'face_round',   cat: 'face', name: '圓潤福氣臉', price: 60,  tag: '面型' },
  { id: 'face_square',  cat: 'face', name: '端莊國字臉', price: 65,  tag: '面型' },
  { id: 'face_sharp',   cat: 'face', name: '冷峻削瘦臉', price: 75,  tag: '面型' },
  { id: 'face_blush',   cat: 'face', name: '粉腮嬌顏',   price: 90,  tag: '面型' },
  { id: 'face_peach',   cat: 'face', name: '桃花紅妝',   price: 110, tag: '面型' },
  { id: 'face_freckle', cat: 'face', name: '陽光雀斑',   price: 100, tag: '面型' },
  { id: 'face_mark',    cat: 'face', name: '眉間花鈿',   price: 140, tag: '面型' },
  { id: 'face_jade',    cat: 'face', name: '凝脂玉容',   price: 180, tag: '面型' },
  { id: 'face_glow',    cat: 'face', name: '仙氣光暈',   price: 260, tag: '面型' },

  // 6. 耳型 (10)
  { id: 'ear_jade',     cat: 'ear', name: '垂珠福耳', price: 40,  tag: '耳型' },
  { id: 'ear_point',    cat: 'ear', name: '精靈尖耳', price: 80,  tag: '耳型' },
  { id: 'ear_stud',     cat: 'ear', name: '珍珠耳釘', price: 90,  tag: '耳型' },
  { id: 'ear_gold',     cat: 'ear', name: '金環耳墜', price: 110, tag: '耳型' },
  { id: 'ear_tassel',   cat: 'ear', name: '赤繩流蘇', price: 120, tag: '耳型' },
  { id: 'ear_drop',     cat: 'ear', name: '翡翠水滴', price: 140, tag: '耳型' },
  { id: 'ear_fox',      cat: 'ear', name: '靈狐獸耳', price: 170, tag: '耳型' },
  { id: 'ear_rabbit',   cat: 'ear', name: '玉兔長耳', price: 180, tag: '耳型' },
  { id: 'ear_wing',     cat: 'ear', name: '飛羽耳飾', price: 210, tag: '耳型' },
  { id: 'ear_dragon',   cat: 'ear', name: '龍鱗耳掛', price: 280, tag: '耳型' },

  // 7. 服式 (10)
  { id: 'outfit_qing',   cat: 'outfit', name: '竹林青衫',   price: 80,  tag: '服式' },
  { id: 'outfit_ink',    cat: 'outfit', name: '水墨長袍',   price: 100, tag: '服式' },
  { id: 'outfit_hood',   cat: 'outfit', name: '學院衛衣',   price: 120, tag: '服式' },
  { id: 'outfit_lotus',  cat: 'outfit', name: '荷粉襦裙',   price: 150, tag: '服式' },
  { id: 'outfit_indigo', cat: 'outfit', name: '雲紋靛袍',   price: 180, tag: '服式' },
  { id: 'outfit_purple', cat: 'outfit', name: '紫霞仙衣',   price: 210, tag: '服式' },
  { id: 'outfit_red',    cat: 'outfit', name: '緋紅舉人袍', price: 260, tag: '服式' },
  { id: 'outfit_armor',  cat: 'outfit', name: '玄鐵輕甲',   price: 340, tag: '服式' },
  { id: 'outfit_jade',   cat: 'outfit', name: '翡翠朝服',   price: 420, tag: '服式' },
  { id: 'outfit_gold',   cat: 'outfit', name: '金絲狀元袍', price: 550, tag: '服式' },

  // 8. 髮飾／頭飾／帽／頭盔 (10)
  { id: 'head_ribbon',  cat: 'head', name: '青絲髮帶', price: 70,  tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_pin',     cat: 'head', name: '白玉髮簪', price: 100, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_flower',  cat: 'head', name: '海棠步搖', price: 130, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_hat',     cat: 'head', name: '儒生方巾', price: 150, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_bamboo',  cat: 'head', name: '江湖斗笠', price: 180, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_grad',    cat: 'head', name: '學士方帽', price: 220, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_off',     cat: 'head', name: '展翅烏紗', price: 280, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_helm',    cat: 'head', name: '玄鐵頭盔', price: 320, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_phoenix', cat: 'head', name: '赤金鳳冠', price: 420, tag: '髮飾／頭飾／帽／頭盔' },
  { id: 'head_crown',   cat: 'head', name: '狀元金冠', price: 500, tag: '髮飾／頭飾／帽／頭盔' },

  // 9. 所持工具 (10)
  { id: 'tool_fan',     cat: 'tool', name: '羽扇',     price: 90,  tag: '所持工具' },
  { id: 'tool_brush',   cat: 'tool', name: '狼毫毛筆', price: 95,  tag: '所持工具' },
  { id: 'tool_scroll',  cat: 'tool', name: '竹簡書卷', price: 110, tag: '所持工具' },
  { id: 'tool_book',    cat: 'tool', name: '線裝古籍', price: 120, tag: '所持工具' },
  { id: 'tool_lantern', cat: 'tool', name: '紅紙燈籠', price: 140, tag: '所持工具' },
  { id: 'tool_flute',   cat: 'tool', name: '青玉竹笛', price: 160, tag: '所持工具' },
  { id: 'tool_gourd',   cat: 'tool', name: '詩仙酒葫蘆', price: 180, tag: '所持工具' },
  { id: 'tool_umb',     cat: 'tool', name: '油紙雨傘', price: 200, tag: '所持工具' },
  { id: 'tool_sword',   cat: 'tool', name: '青鋒佩劍', price: 260, tag: '所持工具' },
  { id: 'tool_tablet',  cat: 'tool', name: '金榜玉簡', price: 380, tag: '所持工具' },

  // 10. 鞋款 (10)
  { id: 'shoe_cloth',   cat: 'shoe', name: '青布便鞋', price: 40,  tag: '鞋款' },
  { id: 'shoe_straw',   cat: 'shoe', name: '行旅草鞋', price: 50,  tag: '鞋款' },
  { id: 'shoe_cloud',   cat: 'shoe', name: '祥雲皂靴', price: 70,  tag: '鞋款' },
  { id: 'shoe_embro',   cat: 'shoe', name: '繡花羅鞋', price: 90,  tag: '鞋款' },
  { id: 'shoe_white',   cat: 'shoe', name: '白鹿錦靴', price: 110, tag: '鞋款' },
  { id: 'shoe_red',     cat: 'shoe', name: '朱紅官靴', price: 130, tag: '鞋款' },
  { id: 'shoe_jade',    cat: 'shoe', name: '青玉履',   price: 150, tag: '鞋款' },
  { id: 'shoe_iron',    cat: 'shoe', name: '玄鐵戰靴', price: 190, tag: '鞋款' },
  { id: 'shoe_wing',    cat: 'shoe', name: '疾風雲履', price: 230, tag: '鞋款' },
  { id: 'shoe_gold',    cat: 'shoe', name: '金縷朝靴', price: 300, tag: '鞋款' }
];
