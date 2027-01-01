// ====== 墨林衣冠鋪：SVG 模擬人與商品圖示 ======
let localAvatar = { owned: [], equipped: {} };
try {
  const savedAv = localStorage.getItem("ink_game_avatar");
  if (savedAv) localAvatar = JSON.parse(savedAv);
} catch (e) {}

function renderAvatarSVG(av = localAvatar, w = 48, h = 58) {
  const eq = av.equipped || {};
  const skin = av.skin || '#f5cfa0';
  const outfitColor = eq.outfit === 'outfit_red' ? '#9e2020' : (eq.outfit === 'outfit_blue' ? '#2c4f6e' : '#cbb89d');
  const eyeShape = eq.eye === 'eye_sharp'
    ? `<path d="M16 23 L21 24 M27 24 L32 23" stroke="#222" stroke-width="2" fill="none"/>`
    : `<circle cx="19" cy="24" r="1.6" fill="#222"/><circle cx="29" cy="24" r="1.6" fill="#222"/>`;
  const mouthShape = eq.mouth === 'mouth_smile'
    ? `<path d="M20 31 Q24 35 28 31" stroke="#6b2e2e" stroke-width="1.5" fill="none"/>`
    : `<line x1="21" y1="32" x2="27" y2="32" stroke="#6b2e2e" stroke-width="1.5"/>`;
  const hair = eq.hair === 'hair_long'
    ? `<path d="M12 22 Q24 6 36 22 L38 40 L33 38 L33 20 Q24 14 15 20 L15 38 L10 40 Z" fill="#2b2118"/>`
    : `<path d="M13 21 Q24 8 35 21 Z" fill="#2b2118"/><circle cx="24" cy="10" r="4" fill="#2b2118"/>`;
  const acc = eq.acc === 'acc_cap'
    ? `<rect x="14" y="8" width="20" height="7" rx="2" fill="#1a1a1a"/><rect x="8" y="13" width="32" height="2.5" fill="#1a1a1a"/>`
    : (eq.acc === 'acc_jade' ? `<line x1="16" y1="10" x2="32" y2="10" stroke="#7fc8a9" stroke-width="2.5"/>` : '');
  const tool = eq.tool === 'tool_fan'
    ? `<path d="M38 42 Q46 32 45 44 Z" fill="#f6efe2" stroke="#8a7456"/>`
    : (eq.tool === 'tool_brush' ? `<line x1="38" y1="30" x2="41" y2="50" stroke="#5a3820" stroke-width="2.5"/><circle cx="38" cy="29" r="2.2" fill="#111"/>` : '');
  const ear = eq.ear === 'ear_jade'
    ? `<circle cx="12" cy="25" r="2.6" fill="#d9f2e6" stroke="${skin}"/><circle cx="36" cy="25" r="2.6" fill="#d9f2e6" stroke="${skin}"/>`
    : `<circle cx="12.5" cy="25" r="2.3" fill="${skin}"/><circle cx="35.5" cy="25" r="2.3" fill="${skin}"/>`;
  const shoe = `<rect x="16" y="53" width="7" height="3.5" rx="1.5" fill="${eq.shoe ? '#2c2c2c' : '#8a7456'}"/><rect x="25" y="53" width="7" height="3.5" rx="1.5" fill="${eq.shoe ? '#2c2c2c' : '#8a7456'}"/>`;

  return `<svg viewBox="0 0 48 58" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <path d="M13 36 Q24 34 35 36 L38 54 L10 54 Z" fill="${outfitColor}"/>
    ${shoe}${ear}
    <ellipse cx="24" cy="24" rx="${eq.face==='face_oval'?10.5:11.5}" ry="12" fill="${skin}"/>
    ${hair}${acc}${eyeShape}
    <line x1="24" y1="25" x2="24" y2="28.5" stroke="#a67c52" stroke-width="1.2"/>
    ${mouthShape}${tool}
  </svg>`;
}

function renderItemIconSVG(it) {
  const map = {
    eye_gentle:  `<circle cx="16" cy="24" r="3" fill="#222"/><circle cx="32" cy="24" r="3" fill="#222"/>`,
    eye_sharp:   `<path d="M11 22 L20 25 M28 25 L37 22" stroke="#222" stroke-width="3" fill="none"/>`,
    nose_small:  `<path d="M24 14 L24 30 L20 30" stroke="#a67c52" stroke-width="2.5" fill="none"/>`,
    mouth_smile: `<path d="M14 22 Q24 34 34 22" stroke="#9e2020" stroke-width="2.8" fill="none"/>`,
    mouth_serene:`<line x1="15" y1="24" x2="33" y2="24" stroke="#6b2e2e" stroke-width="2.8"/>`,
    hair_bun:    `<path d="M10 28 Q24 8 38 28 Z" fill="#2b2118"/><circle cx="24" cy="11" r="6" fill="#2b2118"/>`,
    hair_long:   `<path d="M12 22 Q24 6 36 22 L39 42 L32 39 L32 22 Q24 14 16 22 L16 39 L9 42 Z" fill="#2b2118"/>`,
    face_oval:   `<ellipse cx="24" cy="24" rx="12" ry="15" fill="#f5cfa0" stroke="#c79e70"/>`,
    ear_jade:    `<circle cx="16" cy="24" r="5" fill="#d9f2e6" stroke="#7fc8a9" stroke-width="2"/><circle cx="32" cy="24" r="5" fill="#d9f2e6" stroke="#7fc8a9" stroke-width="2"/>`,
    outfit_blue: `<path d="M12 12 L24 18 L36 12 L40 40 L8 40 Z" fill="#2c4f6e"/>`,
    outfit_red:  `<path d="M12 12 L24 18 L36 12 L40 40 L8 40 Z" fill="#9e2020"/><path d="M20 16 L24 26 L28 16" fill="#f3dfb0"/>`,
    acc_cap:     `<rect x="12" y="14" width="24" height="12" rx="3" fill="#1a1a1a"/><rect x="4" y="23" width="40" height="4" fill="#1a1a1a"/>`,
    acc_jade:    `<line x1="8" y1="24" x2="40" y2="24" stroke="#7fc8a9" stroke-width="4"/><circle cx="12" cy="24" r="4" fill="#d9f2e6"/>`,
    tool_fan:    `<path d="M12 36 Q24 6 38 22 L24 38 Z" fill="#f6efe2" stroke="#8a7456" stroke-width="2"/>`,
    tool_brush:  `<line x1="16" y1="40" x2="32" y2="10" stroke="#5a3820" stroke-width="4"/><circle cx="33" cy="9" r="4" fill="#111"/>`,
    shoe_cloth:  `<path d="M8 28 Q16 18 28 24 L40 24 Q42 32 34 32 L8 32 Z" fill="#2c2c2c"/>`
  };
  return `<svg viewBox="0 0 48 48" width="44" height="44" style="background:#faf4e8;border-radius:8px;border:1px solid #dfd3c0;">${map[it.id] || ''}</svg>`;
}

function openShopModal() {
  const modalBg = document.getElementById("modalBg");
  const content = document.getElementById("modalContent");
  const owned = localAvatar.owned || [];
  const equipped = localAvatar.equipped || {};

  content.innerHTML = `<h3 style="margin-bottom:6px;">墨林衣冠鋪（10 種個人造型預覽）</h3>
    <div class="shop-grid">
      <div style="text-align:center;background:#faf4e8;border:1px solid var(--border);border-radius:12px;padding:14px;">
        <div id="shopPreview">${renderAvatarSVG(localAvatar, 120, 145)}</div>
        <div style="margin-top:8px;font-size:12px;color:var(--ink-light);">點擊右側造型即時試穿</div>
      </div>
      <div class="shop-items-wrap">${SHOP_ITEMS.map(it => {
        const isOwned = owned.includes(it.id);
        const isEq = equipped[it.cat] === it.id;
        return `<div class="item-chip ${isOwned?'owned':''} ${isEq?'active':''}" onclick="toggleAvatarItem('${it.id}','${it.cat}')">
          ${renderItemIconSVG(it)}
          <strong>${it.name}</strong>
          <small style="color:var(--ink-light);">${CAT_LABEL[it.cat]}</small>
          <small style="color:var(--red);font-weight:bold;">${isEq ? '穿戴中' : '點擊試穿'}</small>
        </div>`;
      }).join('')}</div>
    </div>
    <button class="btn btn-outline" style="margin-top:14px;" onclick="closeShopModal()">關閉</button>`;
  modalBg.style.display = "flex";
}

function toggleAvatarItem(id, cat) {
  if (!localAvatar.owned.includes(id)) localAvatar.owned.push(id);
  localAvatar.equipped[cat] = (localAvatar.equipped[cat] === id) ? '' : id;
  localStorage.setItem("ink_game_avatar", JSON.stringify(localAvatar));
  openShopModal();
}

function closeShopModal() {
  document.getElementById("modalBg").style.display = "none";
}
