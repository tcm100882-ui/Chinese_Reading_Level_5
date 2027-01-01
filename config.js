// ====== 【重要設定區】日後更新網址、商品或關卡設定，只需修改這個檔案 ======
const QUESTION_API_URL = "https://script.google.com/macros/s/AKfycbwRV7wajuVa24lNmgThZkgD2QlVmyElAS4dhqSL2Qz7NWYvyLmEmmwCgi25A1UmwYRR/exec";
const SCORE_API_URL = "https://script.google.com/macros/s/AKfycbyRaa-EgT2ejVTAuxGEyVoFsZg7Ly2-lzkF5uKlHSB2CkgK_C0zY0j9FTTduNBBucbL7w/exec";
const GAS_URL = "https://script.google.com/macros/s/AKfycbx6G-_ssqzHPZEsEYJEQNPX6ttUqbPVdKmdSJkMap_BR_f6I3OqCeAIx_g15MtUVWM3/exec";

const MAX_LIVES = 5;

const FALLBACK_BANK = {
  "山居秋暝": [
    { term: "「山居秋暝」暝", q: "「山居秋暝」中「暝」字的語譯是什麼？", options: ["清晨時候", "正午時候", "深夜時候", "黃昏時候"], ans: 3 },
    { term: "「空山新雨後」空", q: "「空山新雨後」中「空」字的語譯是什麼？", options: ["空洞無物", "空曠寂靜", "天空", "空虛"], ans: 1 },
    { term: "「空山新雨後」新", q: "「空山新雨後」中「新」字的語譯是什麼？", options: ["嶄新", "新奇", "剛剛、新近", "重新"], ans: 2 },
    { term: "「天氣晚來秋」晚", q: "「天氣晚來秋」中「晚」字的語譯是什麼？", options: ["深夜", "遲到", "晚年", "傍晚"], ans: 3 },
    { term: "「明月松間照」間", q: "「明月松間照」中「間」字的語譯是什麼？", options: ["房間", "之間、當中", "時間", "間隔"], ans: 1 },
    { term: "「清泉石上流」清", q: "「清泉石上流」中「清」字的語譯是什麼？", options: ["清冷", "清楚", "清靜", "清澈"], ans: 3 },
    { term: "「竹喧歸浣女」喧", q: "「竹喧歸浣女」中「喧」字的語譯是什麼？", options: ["吵架聲", "喧鬧聲、談笑聲", "哭喊聲", "歌唱聲"], ans: 1 },
    { term: "「竹喧歸浣女」浣", q: "「竹喧歸浣女」中「浣」字的語譯是什麼？", options: ["編織", "採摘", "烹飪", "洗滌、洗衣"], ans: 3 },
    { term: "「蓮動下漁舟」下", q: "「蓮動下漁舟」中「下」字的語譯是什麼？", options: ["沉下", "下船", "下面", "順流而下"], ans: 3 },
    { term: "「隨意春芳歇」歇", q: "「隨意春芳歇」中「歇」字的語譯是什麼？", options: ["休息", "停止", "凋謝、消逝", "呼喊"], ans: 2 }
  ],
  "月下獨酌": [
    { term: "「月下獨酌」酌", q: "「月下獨酌」中「酌」字的語譯是什麼？", options: ["斟酌", "飲酒", "倒水", "品茶"], ans: 1 },
    { term: "「花間一壺酒」間", q: "「花間一壺酒」中「間」字的語譯是什麼？", options: ["房間", "當中、叢中", "時間", "間隔"], ans: 1 },
    { term: "「獨酌無相親」親", q: "「獨酌無相親」中「親」字的語譯是什麼？", options: ["親戚", "父母", "親近的人", "親吻"], ans: 2 },
    { term: "「月既不解飲」既", q: "「月既不解飲」中「既」字的語譯是什麼？", options: ["既然、已經", "即使", "既定", "既而"], ans: 0 },
    { term: "「月既不解飲」解", q: "「月既不解飲」中「解」字的語譯是什麼？", options: ["解開", "解釋", "懂得、理解", "解除"], ans: 2 },
    { term: "「影徒隨我身」徒", q: "「影徒隨我身」中「徒」字的語譯是什麼？", options: ["徒弟", "徒步", "徒然、白白地", "叛徒"], ans: 2 },
    { term: "「暫伴月將影」將", q: "「暫伴月將影」中「將」字的語譯是什麼？", options: ["將要", "將軍", "和、與", "拿著"], ans: 2 },
    { term: "「行樂須及春」及", q: "「行樂須及春」中「及」字的語譯是什麼？", options: ["及格", "趕上、趁著", "以及", "達到"], ans: 1 },
    { term: "「我舞影零亂」零", q: "「我舞影零亂」中「零」字的語譯是什麼？", options: ["零碎、散亂", "零星", "零落", "數字零"], ans: 0 },
    { term: "「相期邈雲漢」漢", q: "「相期邈雲漢」中「漢」字的語譯是什麼？", options: ["男子漢", "漢朝", "銀河", "漢水"], ans: 2 }
  ]
};

// 原有「科舉闖關」設定（滿分 100 分）
const LEVELS = [
  { name: "第一關", rank: "童生試", count: 8, time: 25, pass: 4, points: 1,  passTitle: "童生" },
  { name: "第二關", rank: "秀才試", count: 6, time: 20, pass: 4, points: 3,  passTitle: "秀才" },
  { name: "第三關", rank: "舉人試", count: 4, time: 18, pass: 3, points: 8,  passTitle: "舉人" },
  { name: "第四關", rank: "殿試",   count: 2, time: 15, pass: 2, points: 21, passTitle: "狀元" }
];

// 新模式統一四級設定（滿分 100 分）
const NEW_MODE_LEVELS = [
  { name: "第一級", topicCount: 1, count: 8, time: 25, points: 1,  gridSize: 2, passTitle: "童生" },
  { name: "第二級", topicCount: 2, count: 6, time: 22, points: 3,  gridSize: 3, passTitle: "秀才" },
  { name: "第三級", topicCount: 4, count: 4, time: 19, points: 8,  gridSize: 4, passTitle: "舉人" },
  { name: "第四級", topicCount: 6, count: 3, time: 16, points: 14, gridSize: 5, passTitle: "狀元" }
];

// 「字詞配對」設定（滿分 100 分）
const MATCH_LEVELS = [
  { name: "第一關", pairs: 6,  points: 1, passTitle: "配對童生" },
  { name: "第二關", pairs: 8,  points: 2, passTitle: "配對秀才" },
  { name: "第三關", pairs: 10, points: 3, passTitle: "配對舉人" },
  { name: "第四關", pairs: 12, points: 4, passTitle: "配對狀元" }
];

// 「水墨翻牌」設定（滿分 100 分）
const FLIP_LEVELS = [
  { name: "第一關", cards: 6,  pairs: 3, points: 2, passTitle: "記憶童生" },
  { name: "第二關", cards: 8,  pairs: 4, points: 4, passTitle: "記憶秀才" },
  { name: "第三關", cards: 10, pairs: 5, points: 6, passTitle: "記憶舉人" },
  { name: "第四關", cards: 12, pairs: 6, points: 8, passTitle: "記憶狀元" }
];

const GAME_MODES_META = [
  { key: "科舉闖關", icon: "📜", title: "科舉闖關" },
  { key: "字詞配對", icon: "🔗", title: "字詞配對" },
  { key: "水墨翻牌", icon: "🂠", title: "水墨翻牌" },
  { key: "限時疾答", icon: "⚡", title: "限時疾答" },
  { key: "詞海尋蹤", icon: "🔍", title: "詞海尋蹤" },
  { key: "連擊擂台", icon: "🔥", title: "連擊擂台" },
  { key: "詩句填空", icon: "✍️", title: "詩句填空" }
];

// 墨林衣冠鋪：10 種個人造型（全部使用 SVG 渲染）
const SHOP_ITEMS = [
  { id:'eye_gentle',   cat:'eye',    name:'溫潤杏眼',   price:30  },
  { id:'eye_sharp',    cat:'eye',    name:'凌厲劍眉眼', price:50  },
  { id:'nose_small',   cat:'nose',   name:'秀氣挺鼻',   price:20  },
  { id:'mouth_smile',  cat:'mouth',  name:'微笑嘴型',   price:20  },
  { id:'mouth_serene', cat:'mouth',  name:'沉靜嘴型',   price:30  },
  { id:'hair_bun',     cat:'hair',   name:'書生束髻',   price:60  },
  { id:'hair_long',    cat:'hair',   name:'飄逸長髮',   price:80  },
  { id:'face_oval',    cat:'face',   name:'清俊瓜子臉', price:40  },
  { id:'ear_jade',     cat:'ear',    name:'玉潤耳型',   price:30  },
  { id:'outfit_blue',  cat:'outfit', name:'青衫學子袍', price:120 },
  { id:'outfit_red',   cat:'outfit', name:'朱紅狀元服', price:300 },
  { id:'acc_cap',      cat:'acc',    name:'文士烏紗帽', price:150 },
  { id:'acc_jade',     cat:'acc',    name:'白玉髮簪',   price:100 },
  { id:'tool_fan',     cat:'tool',   name:'羽扇',       price:180 },
  { id:'tool_brush',   cat:'tool',   name:'御賜毛筆',   price:200 },
  { id:'shoe_cloth',   cat:'shoe',   name:'雲履布鞋',   price:50  }
];
const CAT_LABEL = {
  eye:'眼睛', nose:'鼻子', mouth:'嘴巴', hair:'髮型', face:'面型',
  ear:'耳型', outfit:'服飾', acc:'頭飾/髮飾', tool:'手持工具', shoe:'鞋款'
};
