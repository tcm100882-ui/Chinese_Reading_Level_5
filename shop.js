var curAvatar = {
  body: 'male',
  skin: '#f5cfa0',
  owned: [],
  equipped: { eye: '', nose: '', mouth: '', face: '', ear: '', hair: '', outfit: '', head: '', tool: '', shoe: '' }
};

var shopState = {
  activeCat: 'eye',
  activeRarity: 'all',
  previewEquipped: null,
  selectedItemId: null
};

function getMyRankTier(stat) {
  var earned = stat ? (Number(stat.totalEarnedAllTime) || 0) : 0;
  var ownedCount = (stat && stat.avatar && Array.isArray(stat.avatar.owned)) ? stat.avatar.owned.length : (curAvatar.owned || []).length;
  var tier = RANK_TIERS[0];
  for (var i = 0; i < RANK_TIERS.length; i++) {
    if (earned >= RANK_TIERS[i].minScore && ownedCount >= RANK_TIERS[i].minItems) tier = RANK_TIERS[i];
  }
  return tier;
}

function getRankLevelByTitle(title) {
  var t = RANK_TIERS.find(function(r) { return r.title === title; });
  return t ? t.level : 1;
}

function buildAvatarSvg(av) {
  var skin = av.skin || '#f5cfa0';
  var eq = av.equipped || {};

  // 傳說背景光暈
  var auraSvg = '';
  if (eq.outfit === 'outfit_gold' || eq.head === 'head_crown' || eq.head === 'head_phoenix') {
    auraSvg = '<circle class="legend-aura" cx="65" cy="70" r="56" fill="none" stroke="#f1c40f" stroke-width="2.5" stroke-dasharray="6 4" opacity="0.75"/>';
  }

  // 服式
  var bodyColor = '#d8cfc0', trimColor = '#fffdf8', outfitExtra = '';
  if (eq.outfit === 'outfit_qing')   { bodyColor = '#3f6f68'; trimColor = '#e6f2ef'; outfitExtra = '<rect x="52" y="122" width="26" height="5" rx="2" fill="#8c6239"/>'; }
  if (eq.outfit === 'outfit_ink')    { bodyColor = '#2c2f33'; trimColor = '#d9cfbe'; outfitExtra = '<rect x="50" y="122" width="30" height="5" rx="2" fill="#d9cfbe"/><circle cx="65" cy="124.5" r="3" fill="#8c2f27"/>'; }
  if (eq.outfit === 'outfit_hood')   { bodyColor = '#4a607a'; trimColor = '#fff'; outfitExtra = '<line x1="58" y1="96" x2="58" y2="114" stroke="#fff" stroke-width="2"/><line x1="72" y1="96" x2="72" y2="114" stroke="#fff" stroke-width="2"/>'; }
  if (eq.outfit === 'outfit_lotus')  { bodyColor = '#d98a9a'; trimColor = '#fff0f3'; outfitExtra = '<path d="M44 120 Q65 130 86 120" fill="none" stroke="#f8e5b5" stroke-width="3.5"/>'; }
  if (eq.outfit === 'outfit_indigo') { bodyColor = '#2d4b73'; trimColor = '#d4e2f4'; outfitExtra = '<circle cx="48" cy="128" r="6" fill="none" stroke="#d4e2f4" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="82" cy="128" r="6" fill="none" stroke="#d4e2f4" stroke-width="1.2" stroke-dasharray="3 2"/>'; }
  if (eq.outfit === 'outfit_purple') { bodyColor = '#6b4e8e'; trimColor = '#f2e8ff'; outfitExtra = '<path d="M36 96 L24 144 L36 144 Z M94 96 L106 144 L94 144 Z" fill="#9b72cf" opacity="0.8"/>'; }
  if (eq.outfit === 'outfit_red')    { bodyColor = '#8c2f27'; trimColor = '#f8e5b5'; outfitExtra = '<rect x="53" y="106" width="24" height="14" rx="2" fill="#c6922c" stroke="#f8e5b5" stroke-width="1"/><rect x="44" y="124" width="42" height="5" fill="#f8e5b5"/>'; }
  if (eq.outfit === 'outfit_armor')  { bodyColor = '#3d3f44'; trimColor = '#c6922c'; outfitExtra = '<path d="M30 100 L44 90 L44 108 Z M100 100 L86 90 L86 108 Z" fill="#5a5f66" stroke="#c6922c" stroke-width="1.5"/><circle cx="65" cy="116" r="7" fill="#c6922c" stroke="#23201b" stroke-width="1"/>'; }
  if (eq.outfit === 'outfit_jade')   { bodyColor = '#266b43'; trimColor = '#f8e5b5'; outfitExtra = '<rect x="52" y="105" width="26" height="15" rx="2" fill="#f1c40f" stroke="#8c2f27" stroke-width="1"/><rect x="42" y="125" width="46" height="5" fill="#f1c40f"/>'; }
  if (eq.outfit === 'outfit_gold')   { bodyColor = '#c6922c'; trimColor = '#8c2f27'; outfitExtra = '<path d="M32 98 L20 146 L36 146 Z M98 98 L110 146 L94 146 Z" fill="#8c2f27"/><rect x="51" y="105" width="28" height="16" rx="2" fill="#8c2f27" stroke="#f8e5b5" stroke-width="1.5"/><circle cx="65" cy="113" r="4" fill="#f1c40f"/>'; }

  // 基礎臉部與耳朵
  var earSvg = '<circle cx="39" cy="56" r="3.5" fill="' + skin + '"/><circle cx="91" cy="56" r="3.5" fill="' + skin + '"/>';

  // 眼睛款式
  var eyeSvg = '<circle cx="55" cy="54" r="2.8" fill="#23201b"/><circle cx="75" cy="54" r="2.8" fill="#23201b"/>';
  if (eq.eye === 'eye_calm') {
    eyeSvg = '<path d="M47 54 Q55 48 63 54 Q55 57 47 54 Z" fill="#fff"/><path d="M47 54 Q55 48 63 54" stroke="#23201b" stroke-width="2" fill="none"/><circle cx="55" cy="53.5" r="2.8" fill="#23201b"/>'
           + '<path d="M67 54 Q75 48 83 54 Q75 57 67 54 Z" fill="#fff"/><path d="M67 54 Q75 48 83 54" stroke="#23201b" stroke-width="2" fill="none"/><circle cx="75" cy="53.5" r="2.8" fill="#23201b"/>';
  }
  if (eq.eye === 'eye_peach') {
    eyeSvg = '<ellipse cx="55" cy="54" rx="7" ry="4.5" fill="#fff" stroke="#23201b" stroke-width="1.5"/><circle cx="55" cy="54" r="3.4" fill="#3b5998"/><circle cx="56" cy="52.5" r="1.3" fill="#fff"/><path d="M47 52 L44 49 M83 52 L86 49" stroke="#23201b" stroke-width="1.8"/>'
           + '<ellipse cx="75" cy="54" rx="7" ry="4.5" fill="#fff" stroke="#23201b" stroke-width="1.5"/><circle cx="75" cy="54" r="3.4" fill="#3b5998"/><circle cx="76" cy="52.5" r="1.3" fill="#fff"/>';
  }
  if (eq.eye === 'eye_wink') {
    eyeSvg = '<ellipse cx="55" cy="54" rx="6.5" ry="4.5" fill="#fff" stroke="#23201b" stroke-width="1.4"/><circle cx="55" cy="54" r="3.2" fill="#23201b"/><circle cx="56" cy="52.5" r="1.2" fill="#fff"/>'
           + '<path d="M69 55 Q75 48 81 55" stroke="#23201b" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="60" rx="4" ry="2" fill="#f29cb0" opacity="0.7"/>';
  }
  if (eq.eye === 'eye_star') {
    eyeSvg = '<ellipse cx="55" cy="54" rx="6.5" ry="5" fill="#1e293b" stroke="#23201b" stroke-width="1.2"/><polygon points="55,50 56.2,53 59.5,53 56.8,55 57.8,58 55,56.2 52.2,58 53.2,55 50.5,53 53.8,53" fill="#fde047"/>'
           + '<ellipse cx="75" cy="54" rx="6.5" ry="5" fill="#1e293b" stroke="#23201b" stroke-width="1.2"/><polygon points="75,50 76.2,53 79.5,53 76.8,55 77.8,58 75,56.2 72.2,58 73.2,55 70.5,53 73.8,53" fill="#fde047"/>';
  }
  if (eq.eye === 'eye_sharp') {
    eyeSvg = '<path d="M46 47 L62 50" stroke="#23201b" stroke-width="3" stroke-linecap="round"/><path d="M84 47 L68 50" stroke="#23201b" stroke-width="3" stroke-linecap="round"/>'
           + '<rect x="49" y="51" width="12" height="5" rx="1.5" fill="#fff" stroke="#23201b" stroke-width="1.2"/><circle cx="55" cy="53.5" r="2.2" fill="#23201b"/>'
           + '<rect x="69" y="51" width="12" height="5" rx="1.5" fill="#fff" stroke="#23201b" stroke-width="1.2"/><circle cx="75" cy="53.5" r="2.2" fill="#23201b"/>';
  }
  if (eq.eye === 'eye_glasses') {
    eyeSvg += '<circle cx="55" cy="54" r="8" fill="#ffffff" fill-opacity="0.25" stroke="#c6922c" stroke-width="2"/><circle cx="75" cy="54" r="8" fill="#ffffff" fill-opacity="0.25" stroke="#c6922c" stroke-width="2"/><line x1="63" y1="54" x2="67" y2="54" stroke="#c6922c" stroke-width="2"/>';
  }
  if (eq.eye === 'eye_sunglasses') {
    eyeSvg = '<polygon points="44,48 63,48 61,59 46,59" fill="#18181b" stroke="#23201b" stroke-width="1.5"/>'
           + '<polygon points="67,48 86,48 84,59 69,59" fill="#18181b" stroke="#23201b" stroke-width="1.5"/>'
           + '<line x1="63" y1="51" x2="67" y2="51" stroke="#18181b" stroke-width="2.5"/>'
           + '<line x1="48" y1="50" x2="54" y2="56" stroke="#fff" stroke-width="1.6" opacity="0.5"/>'
           + '<line x1="71" y1="50" x2="77" y2="56" stroke="#fff" stroke-width="1.6" opacity="0.5"/>';
  }
  if (eq.eye === 'eye_monocle') {
    eyeSvg += '<circle cx="75" cy="54" r="8.5" fill="#e0f2fe" fill-opacity="0.35" stroke="#d9a536" stroke-width="2.2"/><path d="M83 56 Q88 68 82 78" fill="none" stroke="#d9a536" stroke-width="1.5"/>';
  }
  if (eq.eye === 'eye_red') {
    eyeSvg = '<ellipse cx="55" cy="54" rx="7" ry="5" fill="#fff" stroke="#23201b" stroke-width="1.2"/><circle cx="55" cy="54" r="4.5" fill="#b91c1c"/><circle cx="55" cy="54" r="1.8" fill="#18181b"/><circle cx="55" cy="50.5" r="0.9" fill="#18181b"/>'
           + '<ellipse cx="75" cy="54" rx="7" ry="5" fill="#fff" stroke="#23201b" stroke-width="1.2"/><circle cx="75" cy="54" r="4.5" fill="#b91c1c"/><circle cx="75" cy="54" r="1.8" fill="#18181b"/><circle cx="75" cy="50.5" r="0.9" fill="#18181b"/>';
  }
  if (eq.eye === 'eye_gold') {
    eyeSvg = '<ellipse cx="55" cy="54" rx="7.5" ry="5.2" fill="#fef08a" stroke="#b45309" stroke-width="1.5"/><circle cx="55" cy="54" r="3.6" fill="#d97706"/><circle cx="55" cy="54" r="1.5" fill="#fff"/>'
           + '<ellipse cx="75" cy="54" rx="7.5" ry="5.2" fill="#fef08a" stroke="#b45309" stroke-width="1.5"/><circle cx="75" cy="54" r="3.6" fill="#d97706"/><circle cx="75" cy="54" r="1.5" fill="#fff"/>';
  }

  // 嘴巴款式
  var mouthSvg = '<path d="M58 68 Q65 74 72 68" fill="none" stroke="#8c2f27" stroke-width="2" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_smile')  mouthSvg = '<path d="M55 67 Q65 77 75 67" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_grin')   mouthSvg = '<path d="M53 67 Q65 80 77 67 Z" fill="#fff" stroke="#c0392b" stroke-width="2"/><line x1="56" y1="71" x2="74" y2="71" stroke="#ddd" stroke-width="1"/>';
  if (eq.mouth === 'mouth_cat')    mouthSvg = '<path d="M56 69 Q60.5 74 65 69 Q69.5 74 74 69" fill="none" stroke="#8c2f27" stroke-width="2.3" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_o')      mouthSvg = '<ellipse cx="65" cy="70" rx="4.5" ry="5" fill="#8c2f27" stroke="#c0392b" stroke-width="1"/>';
  if (eq.mouth === 'mouth_cherry') mouthSvg = '<path d="M59 70 Q62 66 65 69 Q68 66 71 70 Q65 76 59 70 Z" fill="#e11d48"/>';
  if (eq.mouth === 'mouth_tongue') mouthSvg = '<path d="M56 68 Q65 75 74 68" fill="none" stroke="#8c2f27" stroke-width="2"/><path d="M62 71 Q65 81 69 71 Z" fill="#fb7185" stroke="#be123c" stroke-width="1"/>';
  if (eq.mouth === 'mouth_bamboo') mouthSvg = '<path d="M57 69 Q65 73 73 69" fill="none" stroke="#8c2f27" stroke-width="2"/><line x1="65" y1="70" x2="88" y2="64" stroke="#4d7c0f" stroke-width="2.5"/><path d="M77 67 Q84 58 92 62 Q84 68 77 67 Z" fill="#65a30d"/>';
  if (eq.mouth === 'mouth_brush')  mouthSvg = '<path d="M58 69 Q65 73 72 69" fill="none" stroke="#8c2f27" stroke-width="2"/><line x1="56" y1="70" x2="84" y2="75" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="86" cy="75.5" rx="4" ry="2.2" fill="#18181b"/>';
  if (eq.mouth === 'mouth_beard')  mouthSvg = '<path d="M54 68 Q65 73 76 68" fill="none" stroke="#8c2f27" stroke-width="2"/><path d="M58 72 Q65 92 72 72 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/><path d="M55 68 Q60 66 65 70 Q70 66 75 68" fill="none" stroke="#f1f5f9" stroke-width="3" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_flame')  mouthSvg = '<ellipse cx="65" cy="70" rx="5.5" ry="4" fill="#991b1b"/><path d="M62 71 Q68 82 78 73 Q72 69 68 71 Z" fill="#f97316"/><path d="M64 71 Q68 77 73 73 Z" fill="#fde047"/>';

  // 基礎髮型
  var hairSvg = '<path d="M40 52 C40 24, 90 24, 90 52 C90 40, 40 40, 40 52 Z" fill="#2c2623"/>';
  if (av.body === 'female') hairSvg += '<path d="M36 52 L30 88 L44 78 Z M94 52 L100 88 L86 78 Z" fill="#2c2623"/>';

  // 頭飾／帽／頭盔
  var headSvg = '';
  if (eq.head === 'head_ribbon')  headSvg = '<rect x="37" y="33" width="56" height="6" rx="2" fill="#2e7d6f"/><path d="M90 36 L108 54 L100 57 L86 40 Z" fill="#2e7d6f"/>';
  if (eq.head === 'head_pin')     headSvg = '<line x1="36" y1="22" x2="94" y2="28" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/><circle cx="95" cy="28" r="5" fill="#10b981" stroke="#065f46" stroke-width="1"/>';
  if (eq.head === 'head_flower')  headSvg = '<circle cx="42" cy="34" r="7" fill="#f43f5e"/><circle cx="42" cy="34" r="2.5" fill="#fde047"/><line x1="42" y1="41" x2="42" y2="54" stroke="#f59e0b" stroke-width="1.5"/><circle cx="42" cy="55" r="2" fill="#fbbf24"/>';
  if (eq.head === 'head_hat')     headSvg = '<rect x="36" y="25" width="58" height="17" rx="4" fill="#1e4e4f"/><rect x="44" y="16" width="42" height="13" rx="3" fill="#163839"/><rect x="52" y="21" width="26" height="4" fill="#c6922c"/>';
  if (eq.head === 'head_bamboo')  headSvg = '<polygon points="65,6 10,36 120,36" fill="#d4b483" stroke="#78350f" stroke-width="1.8"/><path d="M36 36 L22 50 M94 36 L108 50" stroke="#78350f" stroke-width="1.5"/>';
  if (eq.head === 'head_grad')    headSvg = '<polygon points="65,10 22,23 65,36 108,23" fill="#18181b"/><line x1="98" y1="26" x2="98" y2="48" stroke="#eab308" stroke-width="2.5"/><circle cx="98" cy="49" r="3" fill="#eab308"/>';
  if (eq.head === 'head_off')     headSvg = '<rect x="40" y="17" width="50" height="20" rx="5" fill="#18181b"/><ellipse cx="20" cy="28" rx="18" ry="4.5" fill="#18181b"/><ellipse cx="110" cy="28" rx="18" ry="4.5" fill="#18181b"/>';
  if (eq.head === 'head_helm')    headSvg = '<path d="M34 46 C34 14, 96 14, 96 46 Z" fill="#475569" stroke="#d9a536" stroke-width="2.2"/><path d="M61 8 L69 8 L65 24 Z" fill="#dc2626"/><rect x="33" y="42" width="64" height="5" rx="2" fill="#d9a536"/>';
  if (eq.head === 'head_phoenix') headSvg = '<path d="M34 36 L44 10 L56 24 L65 4 L74 24 L86 10 L96 36 Z" fill="#f59e0b" stroke="#991b1b" stroke-width="1.8"/><circle cx="65" cy="18" r="4" fill="#dc2626"/><circle cx="46" cy="24" r="2.5" fill="#3b82f6"/><circle cx="84" cy="24" r="2.5" fill="#3b82f6"/>';
  if (eq.head === 'head_crown')   headSvg = '<path d="M36 36 L44 12 L55 26 L65 6 L75 26 L86 12 L94 36 Z" fill="#facc15" stroke="#8c2f27" stroke-width="2"/><circle cx="65" cy="22" r="4.5" fill="#dc2626"/><circle cx="48" cy="29" r="2.2" fill="#fff"/><circle cx="82" cy="29" r="2.2" fill="#fff"/>';

  return '<svg viewBox="0 0 130 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">'
    + auraSvg
    + '<path d="M30 146 L36 96 C36 88, 94 88, 94 96 L100 146 Z" fill="' + bodyColor + '" stroke="#23201b" stroke-width="1.5"/>'
    + '<path d="M56 90 L65 110 L74 90" fill="none" stroke="' + trimColor + '" stroke-width="3"/>'
    + outfitExtra + earSvg
    + '<ellipse cx="65" cy="56" rx="26" ry="26" fill="' + skin + '" stroke="#23201b" stroke-width="1.5"/>'
    + '<line x1="65" y1="57" x2="65" y2="62" stroke="#b38760" stroke-width="1.5" stroke-linecap="round"/>'
    + eyeSvg + mouthSvg + hairSvg + headSvg + '</svg>';
}

// 單一部件放大特寫預覽圖（依分類自動裁切 viewBox）
function buildPartPreviewSvg(item, av) {
  var eq = {};
  eq[item.cat] = item.id;
  var partAv = { body: av.body, skin: av.skin, equipped: eq };
  var fullSvg = buildAvatarSvg(partAv);
  var viewBoxes = {
    eye:    '38 40 54 28',
    mouth:  '44 58 42 30',
    outfit: '16 84 98 66',
    head:   '10 2 110 62'
  };
  var vb = viewBoxes[item.cat] || '0 0 130 150';
  return fullSvg.replace('viewBox="0 0 130 150"', 'viewBox="' + vb + '"');
}

function openShopView() {
  if (!appState.currentEmail) { alert('請先在首頁左上角選取你的學校電郵！'); return; }
  var st = getMyStat();
  if (st && st.avatar) {
    curAvatar = {
      body: st.avatar.body || 'male',
      skin: st.avatar.skin || '#f5cfa0',
      owned: (st.avatar.owned || []).slice(),
      equipped: Object.assign({ eye: '', nose: '', mouth: '', face: '', ear: '', hair: '', outfit: '', head: '', tool: '', shoe: '' }, st.avatar.equipped || {})
    };
  }
  shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
  shopState.selectedItemId = null;
  shopState.activeRarity = 'all';
  renderShopUI();
  showView('shopView');
}

function setAvatarBase(b) { curAvatar.body = b; renderShopUI(); }
function setAvatarSkin(s) { curAvatar.skin = s; renderShopUI(); }

function renderShopUI() {
  var st = getMyStat();
  var tier = getMyRankTier(st);
  var avail = st ? (Number(st.availableSilver) || 0) : 0;
  var earned = st ? (Number(st.totalEarnedAllTime) || 0) : 0;

  if (!shopState.previewEquipped) shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
  var stageAv = { body: curAvatar.body, skin: curAvatar.skin, equipped: shopState.previewEquipped };
  document.getElementById('shopAvatarStage').innerHTML = buildAvatarSvg(stageAv);
  document.getElementById('shopRankInfo').textContent = 'Lv.' + tier.level + ' ' + tier.title + '（' + tier.label + '）';
  document.getElementById('shopTotalEarned').textContent = earned;
  document.getElementById('shopAvailSilver').textContent = avail;
  document.getElementById('shopOwnedCount').textContent = curAvatar.owned.length;

  var grid = document.getElementById('shopItemsGrid');
  var parent = grid.parentNode;

  // 建立分類列
  var bar = document.getElementById('shopCatTabs');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'shopCatTabs';
    bar.style.cssText = 'display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;';
    parent.insertBefore(bar, grid);
  }
  // 建立稀有度篩選列
  var rBar = document.getElementById('shopRarityBar');
  if (!rBar) {
    rBar = document.createElement('div');
    rBar.id = 'shopRarityBar';
    rBar.style.cssText = 'display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px; font-size:0.84rem; color:var(--muted);';
    parent.insertBefore(rBar, grid);
  }
  // 建立預覽購買列
  var actionBar = document.getElementById('shopPreviewBar');
  if (!actionBar) {
    actionBar = document.createElement('div');
    actionBar.id = 'shopPreviewBar';
    actionBar.style.cssText = 'background:var(--paper-dark); border:1.5px solid var(--gold); border-radius:10px; padding:10px 12px; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;';
    parent.insertBefore(actionBar, grid);
  }

  // 渲染分類按鈕
  bar.innerHTML = '';
  SHOP_CATEGORIES.forEach(function(cat) {
    var b = document.createElement('button');
    b.className = 'pill' + (shopState.activeCat === cat.id ? ' active' : '');
    b.style.cssText = 'font-size:0.85rem; padding:5px 12px;';
    b.textContent = cat.name;
    b.onclick = function() {
      shopState.activeCat = cat.id;
      shopState.selectedItemId = null;
      renderShopUI();
    };
    bar.appendChild(b);
  });

  // 渲染稀有度篩選按鈕
  rBar.innerHTML = '<span>稀有度篩選：</span>';
  var rOptions = [
    { id: 'all', label: '全部' },
    { id: 'common', label: '普通' },
    { id: 'rare', label: '精良' },
    { id: 'epic', label: '稀有' },
    { id: 'legendary', label: '傳說' }
  ];
  rOptions.forEach(function(opt) {
    var rb = document.createElement('button');
    rb.className = 'pill' + (shopState.activeRarity === opt.id ? ' active' : '');
    rb.style.cssText = 'font-size:0.78rem; padding:3px 10px;';
    rb.textContent = opt.label;
    rb.onclick = function() {
      shopState.activeRarity = opt.id;
      renderShopUI();
    };
    rBar.appendChild(rb);
  });

  // 渲染預覽購買列
  var selItem = SHOP_ITEMS.find(function(x) { return x.id === shopState.selectedItemId; }) || null;
  if (!selItem) {
    actionBar.innerHTML = '<span style="font-size:0.88rem; color:var(--muted);">💡 點擊下方任一商品卡片，即可在左邊<strong>模擬人即時試穿預覽</strong>，滿意後再按「購買」。</span>';
  } else {
    var selOwned = curAvatar.owned.indexOf(selItem.id) !== -1;
    var selEquipped = curAvatar.equipped[selItem.cat] === selItem.id;
    var selPrice = Math.round(selItem.price * tier.discount);
    var meta = RARITY_META[selItem.rarity || 'common'] || RARITY_META.common;
    var btnText = selOwned ? (selEquipped ? '卸下裝備' : '永久穿戴') : ('立即購買（' + selPrice + ' 文銀）');
    actionBar.innerHTML = '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">'
      + '<strong>正在預覽：</strong>' + selItem.name
      + ' <span class="rarity-badge rarity-' + (selItem.rarity || 'common') + '">' + meta.label + '</span>'
      + (selOwned ? ' <span style="color:var(--ok); font-size:0.85rem;">✅ 已擁有</span>' : (' — <strong style="color:var(--accent);">' + selPrice + ' 文銀</strong>')) + '</div>'
      + '<div style="display:flex; gap:6px;">'
      + '<button id="btnShopCancelPreview" class="pill" style="font-size:0.85rem;">還原預覽</button>'
      + '<button id="btnShopConfirmAction" class="pill active" style="font-size:0.85rem; background:var(--accent); border-color:var(--accent-dark);">' + btnText + '</button>'
      + '</div>';
    document.getElementById('btnShopCancelPreview').onclick = function() {
      shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
      shopState.selectedItemId = null;
      renderShopUI();
    };
    document.getElementById('btnShopConfirmAction').onclick = function() {
      if (selOwned) {
        curAvatar.equipped[selItem.cat] = selEquipped ? '' : selItem.id;
        shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
        renderShopUI();
      } else {
        if (avail < selPrice) { alert('可用文銀不足！（需要 ' + selPrice + ' 文銀，目前有 ' + avail + ' 文銀）'); return; }
        if (!confirm('確定花費 ' + selPrice + ' 文銀購買「' + selItem.name + '」？購買後可永久使用！')) return;
        curAvatar.owned.push(selItem.id);
        curAvatar.equipped[selItem.cat] = selItem.id;
        shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
        saveAvatarChanges(selPrice);
      }
    };
  }

  // 渲染商品卡片
  grid.innerHTML = '';
  var catItems = SHOP_ITEMS.filter(function(item) {
    var matchCat = item.cat === shopState.activeCat;
    var matchR = (shopState.activeRarity === 'all') || ((item.rarity || 'common') === shopState.activeRarity);
    return matchCat && matchR;
  });

  if (!catItems.length) {
    grid.innerHTML = '<div style="grid-column:1/-1; color:var(--muted); padding:20px 0; text-align:center;">此分類下沒有符合該稀有度的商品。</div>';
    return;
  }

  catItems.forEach(function(item) {
    var owned = curAvatar.owned.indexOf(item.id) !== -1;
    var equipped = curAvatar.equipped[item.cat] === item.id;
    var isSelected = shopState.selectedItemId === item.id;
    var rKey = item.rarity || 'common';
    var meta = RARITY_META[rKey] || RARITY_META.common;
    var finalPrice = Math.round(item.price * tier.discount);
    var priceHtml = tier.discount < 1
      ? '<s style="color:var(--muted); font-size:0.75rem;">' + item.price + '</s> <strong style="color:var(--accent);">' + finalPrice + ' 文銀</strong>'
      : '<strong>' + finalPrice + ' 文銀</strong>';

    var card = document.createElement('div');
    card.className = 'shop-item rarity-card-' + rKey + (equipped ? ' equipped' : (owned ? ' owned' : ''));
    card.style.cursor = 'pointer';
    card.style.position = 'relative';
    if (isSelected) card.style.boxShadow = '0 0 0 2.5px var(--accent)';
    card.innerHTML = '<span class="rarity-badge rarity-' + rKey + '" style="position:absolute; top:6px; left:6px;">' + meta.label + '</span>'
      + (equipped ? '<span style="position:absolute; top:6px; right:6px; font-size:0.68rem; color:var(--ok); font-weight:bold;">穿戴中</span>' : '')
      + '<div style="width:92px; height:64px; margin:16px auto 4px; background:var(--paper-dark); border-radius:8px; display:flex; align-items:center; justify-content:center; overflow:hidden; padding:3px;">'
      + buildPartPreviewSvg(item, curAvatar) + '</div>'
      + '<div style="font-weight:bold; font-size:0.94rem;">' + item.name + '</div>'
      + '<div>' + (owned ? '<span style="color:var(--ok); font-size:0.82rem;">永久持有</span>' : priceHtml) + '</div>';

    card.onclick = function() {
      shopState.selectedItemId = item.id;
      shopState.previewEquipped = Object.assign({}, curAvatar.equipped);
      shopState.previewEquipped[item.cat] = item.id;
      renderShopUI();
    };
    grid.appendChild(card);
  });
}

function saveAvatarChanges(costAdd) {
  var stu = appState.students.find(function(s) { return s.email === appState.currentEmail; });
  fetch(GAS_API_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      mode: 'save_avatar',
      email: appState.currentEmail,
      chiName: stu ? stu.chiName : appState.currentEmail,
      body: curAvatar.body,
      skin: curAvatar.skin,
      owned: curAvatar.owned,
      equipped: curAvatar.equipped,
      costAdd: costAdd || 0
    })
  }).then(function(r) { return r.json(); }).then(function(res) {
    if (res.status === 'success') {
      appState.leaderboard = res.leaderboard;
      renderUserStats();
      renderShopUI();
      alert(costAdd > 0 ? '🎉 購買成功並已永久解鎖！' : '✅ 造型已儲存！');
    } else { alert('儲存失敗：' + (res.message || '')); }
  }).catch(function() { alert('連線失敗，請稍後再試。'); });
}

function openRewardsView() {
  if (!appState.currentEmail) { alert('請先在首頁左上角選取你的學校電郵！'); return; }
  var st = getMyStat();
  var tier = getMyRankTier(st);
  var avail = st ? (Number(st.availableSilver) || 0) : 0;
  var earned = st ? (Number(st.totalEarnedAllTime) || 0) : 0;
  var ownedCount = (st && st.avatar && Array.isArray(st.avatar.owned)) ? st.avatar.owned.length : 0;

  document.getElementById('rwRankTitle').textContent = 'Lv.' + tier.level + ' ' + tier.title;
  document.getElementById('rwTotalEarned').textContent = earned;
  document.getElementById('rwOwnedCount').textContent = ownedCount;
  document.getElementById('rwAvailSilver').textContent = avail;

  renderRankRoadmap(earned, ownedCount, tier);

  var list = document.getElementById('rewardsList');
  list.innerHTML = '';
  var rewards = (appState.rewards && appState.rewards.length) ? appState.rewards : [];
  if (!rewards.length) {
    list.innerHTML = '<div style="color:var(--muted);">目前尚無可兌換獎品，請確認 Google Sheet「可兌換獎」分頁。</div>';
  }
  rewards.forEach(function(rw) {
    var reqLv = rw.reqLevel || getRankLevelByTitle(rw.minRank || '童生');
    var reqItems = Number(rw.reqItems) || 0;
    var unlocked = tier.level >= reqLv && ownedCount >= reqItems;
    var row = document.createElement('div');
    row.className = 'reward-card';
    row.innerHTML = '<div><div style="font-weight:bold; font-size:1.05rem;">' + rw.name + '</div>'
      + '<div style="font-size:0.85rem; color:var(--muted);">' + (rw.desc ? (rw.desc + '｜') : '') + '要求：' + (rw.minRank || ('Lv.' + reqLv)) + '｜消耗：<strong>' + rw.cost + ' 文銀</strong></div></div>'
      + '<button class="pill' + (unlocked && avail >= rw.cost ? ' active' : '') + '">' + (unlocked ? (avail >= rw.cost ? '立即兌換' : '文銀不足') : '未達門檻') + '</button>';
    row.querySelector('button').onclick = function() {
      if (!unlocked) { alert('尚未符合兌換門檻！'); return; }
      if (avail < rw.cost) { alert('可用文銀不足！'); return; }
      if (!confirm('確定花費 ' + rw.cost + ' 文銀兌換「' + rw.name + '」？')) return;
      var stu = appState.students.find(function(s) { return s.email === appState.currentEmail; });
      fetch(GAS_API_URL, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          mode: 'redeem_reward',
          email: appState.currentEmail,
          chiName: stu ? stu.chiName : appState.currentEmail,
          rankTitle: 'Lv.' + tier.level + ' ' + tier.title,
          rewardName: rw.name,
          cost: rw.cost
        })
      }).then(function(r) { return r.json(); }).then(function(res) {
        if (res.status === 'success') {
          appState.leaderboard = res.leaderboard;
          renderUserStats();
          openRewardsView();
          alert('🎉 兌換成功！\n獎品：' + rw.name + '\n核銷碼：' + res.redeemCode + '\n請截圖交給老師領取！');
        } else { alert('兌換失敗：' + res.message); }
      }).catch(function() { alert('連線失敗。'); });
    };
    list.appendChild(row);
  });
  showView('rewardsView');
}

function renderRankRoadmap(earned, ownedCount, currentTier) {
  var grid = document.getElementById('rankRoadmapGrid');
  var hint = document.getElementById('rwNextGoalHint');
  if (!grid) return;

  var nextTier = RANK_TIERS.find(function(r) { return r.level === currentTier.level + 1; }) || null;
  if (hint) {
    if (nextTier) {
      var diffScore = Math.max(0, nextTier.minScore - earned);
      var diffItems = Math.max(0, nextTier.minItems - ownedCount);
      var parts = [];
      if (diffScore > 0) parts.push(diffScore + ' 分');
      if (diffItems > 0) parts.push(diffItems + ' 件造型');
      hint.textContent = '距離【' + nextTier.title + '】還差：' + (parts.length ? parts.join(' 及 ') : '已達標！');
    } else {
      hint.textContent = '👑 你已登頂「狀元」！';
    }
  }

  function buildStepHtml(r) {
    var isCurrent = r.level === currentTier.level;
    var isAchieved = r.level < currentTier.level;
    var isNext = nextTier && r.level === nextTier.level;
    var cls = 'rank-step' + (isCurrent ? ' current' : (isAchieved ? ' achieved' : (isNext ? ' next' : '')));
    var badgeText = isCurrent ? '目前功名' : (isAchieved ? '已達成' : (isNext ? '下一目標' : '未解鎖'));
    var reqText = r.minScore + ' 分' + (r.minItems > 0 ? ('<br>+' + r.minItems + ' 款造型') : '<br>（初始／無要求）');
    return '<div class="' + cls + '">'
      + '<div class="rs-lv">Lv.' + r.level + '</div>'
      + '<div class="rs-title">' + r.title + '</div>'
      + '<div class="rs-req">' + reqText + '</div>'
      + '<span class="rs-badge">' + badgeText + '</span>'
      + '</div>';
  }

  var mainTiers = RANK_TIERS.filter(function(r) { return r.level <= 5; });
  var branchTiers = RANK_TIERS.filter(function(r) { return r.level >= 6; });

  var html = '<div class="rm-main-row">' + mainTiers.map(buildStepHtml).join('') + '</div>';
  html += '<div class="rm-branch-connector">↘ 進士（殿試）一甲・三鼎甲分支</div>';
  html += '<div class="rm-branch-wrap">';
  html += '<div class="rm-branch-title">🏆 殿試前三名（統歸「進士」，遊戲中設為進階榮譽）</div>';
  html += '<div class="rm-branch-row">'
        + buildStepHtml(branchTiers[0]) + '<div class="rm-arrow">➜</div>'
        + buildStepHtml(branchTiers[1]) + '<div class="rm-arrow">➜</div>'
        + buildStepHtml(branchTiers[2])
        + '</div></div>';

  grid.innerHTML = html;
}
