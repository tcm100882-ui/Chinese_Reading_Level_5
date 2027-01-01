var curAvatar = {
  body: 'male',
  skin: '#f5cfa0',
  owned: [],
  equipped: { eye: '', nose: '', mouth: '', face: '', ear: '', hair: '', outfit: '', head: '', tool: '', shoe: '' }
};

var shopState = {
  activeCat: 'eye',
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

  // 服式顏色與樣式
  var bodyColor = '#d8cfc0';
  var trimColor = '#fffdf8';
  if (eq.outfit === 'outfit_qing')   { bodyColor = '#3f6f68'; trimColor = '#e6f2ef'; }
  if (eq.outfit === 'outfit_ink')    { bodyColor = '#2c2f33'; trimColor = '#d9cfbe'; }
  if (eq.outfit === 'outfit_hood')   { bodyColor = '#4a607a'; trimColor = '#ffffff'; }
  if (eq.outfit === 'outfit_lotus')  { bodyColor = '#d98a9a'; trimColor = '#fff0f3'; }
  if (eq.outfit === 'outfit_indigo') { bodyColor = '#2d4b73'; trimColor = '#d4e2f4'; }
  if (eq.outfit === 'outfit_purple') { bodyColor = '#6b4e8e'; trimColor = '#f2e8ff'; }
  if (eq.outfit === 'outfit_red')    { bodyColor = '#8c2f27'; trimColor = '#f8e5b5'; }
  if (eq.outfit === 'outfit_armor')  { bodyColor = '#3d3f44'; trimColor = '#c6922c'; }
  if (eq.outfit === 'outfit_jade')   { bodyColor = '#266b43'; trimColor = '#f8e5b5'; }
  if (eq.outfit === 'outfit_gold')   { bodyColor = '#c6922c'; trimColor = '#8c2f27'; }

  // 面型
  var faceRx = 26, faceRy = 26;
  var faceExtra = '';
  if (eq.face === 'face_oval')    { faceRx = 23; faceRy = 27; }
  if (eq.face === 'face_round')   { faceRx = 29; faceRy = 26; }
  if (eq.face === 'face_square')  { faceRx = 27; faceRy = 26; faceExtra += '<rect x="39" y="42" width="52" height="36" rx="10" fill="' + skin + '" stroke="#23201b" stroke-width="1.5"/>'; }
  if (eq.face === 'face_sharp')   { faceRx = 22; faceRy = 28; }
  if (eq.face === 'face_blush')   { faceExtra += '<ellipse cx="48" cy="63" rx="6" ry="3.5" fill="#f29cb0" opacity="0.65"/><ellipse cx="82" cy="63" rx="6" ry="3.5" fill="#f29cb0" opacity="0.65"/>'; }
  if (eq.face === 'face_peach')   { faceExtra += '<ellipse cx="47" cy="62" rx="7" ry="4" fill="#e86f7c" opacity="0.55"/><ellipse cx="83" cy="62" rx="7" ry="4" fill="#e86f7c" opacity="0.55"/>'; }
  if (eq.face === 'face_freckle') { faceExtra += '<circle cx="48" cy="61" r="1.2" fill="#9c6b43"/><circle cx="52" cy="63" r="1.1" fill="#9c6b43"/><circle cx="78" cy="63" r="1.1" fill="#9c6b43"/><circle cx="82" cy="61" r="1.2" fill="#9c6b43"/>'; }
  if (eq.face === 'face_mark')    { faceExtra += '<path d="M65 37 L68 42 L65 46 L62 42 Z" fill="#c93b2b"/>'; }
  if (eq.face === 'face_jade')    { faceExtra += '<ellipse cx="65" cy="56" rx="' + (faceRx+2) + '" ry="28" fill="none" stroke="#9be3c8" stroke-width="2" opacity="0.7"/>'; }
  if (eq.face === 'face_glow')    { faceExtra += '<circle cx="65" cy="56" r="34" fill="none" stroke="#f5d061" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.85"/>'; }

  // 耳型
  var earL = 65 - faceRx, earR = 65 + faceRx;
  var earSvg = '<circle cx="' + earL + '" cy="56" r="3.5" fill="' + skin + '"/><circle cx="' + earR + '" cy="56" r="3.5" fill="' + skin + '"/>';
  if (eq.ear === 'ear_jade')   earSvg = '<circle cx="' + earL + '" cy="58" r="5.5" fill="' + skin + '" stroke="#23201b" stroke-width="1"/><circle cx="' + earR + '" cy="58" r="5.5" fill="' + skin + '" stroke="#23201b" stroke-width="1"/>';
  if (eq.ear === 'ear_point')  earSvg = '<polygon points="' + (earL+2) + ',52 ' + (earL-9) + ',47 ' + (earL+2) + ',60" fill="' + skin + '" stroke="#23201b" stroke-width="1"/><polygon points="' + (earR-2) + ',52 ' + (earR+9) + ',47 ' + (earR-2) + ',60" fill="' + skin + '" stroke="#23201b" stroke-width="1"/>';
  if (eq.ear === 'ear_stud')   earSvg += '<circle cx="' + earL + '" cy="60" r="2.6" fill="#fffdf8" stroke="#999" stroke-width="0.8"/><circle cx="' + earR + '" cy="60" r="2.6" fill="#fffdf8" stroke="#999" stroke-width="0.8"/>';
  if (eq.ear === 'ear_gold')   earSvg += '<circle cx="' + earL + '" cy="63" r="4" fill="none" stroke="#d9a536" stroke-width="2"/><circle cx="' + earR + '" cy="63" r="4" fill="none" stroke="#d9a536" stroke-width="2"/>';
  if (eq.ear === 'ear_tassel') earSvg += '<line x1="' + earL + '" y1="59" x2="' + earL + '" y2="73" stroke="#c93b2b" stroke-width="2.5"/><line x1="' + earR + '" y1="59" x2="' + earR + '" y2="73" stroke="#c93b2b" stroke-width="2.5"/>';
  if (eq.ear === 'ear_drop')   earSvg += '<ellipse cx="' + earL + '" cy="65" rx="2.8" ry="5" fill="#2e8b57"/><ellipse cx="' + earR + '" cy="65" rx="2.8" ry="5" fill="#2e8b57"/>';
  if (eq.ear === 'ear_fox')    earSvg = '<polygon points="44,36 39,14 57,30" fill="#e67e22" stroke="#23201b" stroke-width="1"/><polygon points="86,36 91,14 73,30" fill="#e67e22" stroke="#23201b" stroke-width="1"/>';
  if (eq.ear === 'ear_rabbit') earSvg = '<ellipse cx="50" cy="18" rx="6" ry="18" fill="#fff" stroke="#23201b" stroke-width="1.2"/><ellipse cx="80" cy="18" rx="6" ry="18" fill="#fff" stroke="#23201b" stroke-width="1.2"/>';
  if (eq.ear === 'ear_wing')   earSvg = '<path d="M' + earL + ' 54 Q' + (earL-16) + ' 42 ' + (earL-12) + ' 62 Z" fill="#fffdf8" stroke="#8ab" stroke-width="1"/><path d="M' + earR + ' 54 Q' + (earR+16) + ' 42 ' + (earR+12) + ' 62 Z" fill="#fffdf8" stroke="#8ab" stroke-width="1"/>';
  if (eq.ear === 'ear_dragon') earSvg = '<path d="M' + earL + ' 56 L' + (earL-10) + ' 44 L' + (earL-8) + ' 62 Z" fill="#c6922c" stroke="#8c2f27" stroke-width="1"/><path d="M' + earR + ' 56 L' + (earR+10) + ' 44 L' + (earR+8) + ' 62 Z" fill="#c6922c" stroke="#8c2f27" stroke-width="1"/>';

  // 眼睛款式
  var eyeSvg = '<circle cx="55" cy="54" r="2.6" fill="#23201b"/><circle cx="75" cy="54" r="2.6" fill="#23201b"/>';
  if (eq.eye === 'eye_calm')    eyeSvg = '<path d="M50 54 Q55 50 60 54 M70 54 Q75 50 80 54" stroke="#23201b" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if (eq.eye === 'eye_bright')  eyeSvg = '<circle cx="55" cy="54" r="3.8" fill="#23201b"/><circle cx="56" cy="52.5" r="1.3" fill="#fff"/><circle cx="75" cy="54" r="3.8" fill="#23201b"/><circle cx="76" cy="52.5" r="1.3" fill="#fff"/>';
  if (eq.eye === 'eye_wink')    eyeSvg = '<circle cx="55" cy="54" r="3" fill="#23201b"/><path d="M70 54 Q75 50 80 54" stroke="#23201b" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  if (eq.eye === 'eye_sleepy')  eyeSvg = '<path d="M50 55 L60 55 M70 55 L80 55" stroke="#23201b" stroke-width="2.4" stroke-linecap="round"/>';
  if (eq.eye === 'eye_star')    eyeSvg = '<circle cx="55" cy="54" r="4" fill="#2c3e50"/><circle cx="55" cy="54" r="1.6" fill="#f1c40f"/><circle cx="75" cy="54" r="4" fill="#2c3e50"/><circle cx="75" cy="54" r="1.6" fill="#f1c40f"/>';
  if (eq.eye === 'eye_sharp')   eyeSvg = '<line x1="49" y1="48" x2="60" y2="50" stroke="#23201b" stroke-width="2"/><line x1="81" y1="48" x2="70" y2="50" stroke="#23201b" stroke-width="2"/><circle cx="55" cy="54" r="2.6" fill="#23201b"/><circle cx="75" cy="54" r="2.6" fill="#23201b"/>';
  if (eq.eye === 'eye_happy')   eyeSvg = '<path d="M50 55 Q55 48 60 55 M70 55 Q75 48 80 55" stroke="#23201b" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  if (eq.eye === 'eye_glasses') eyeSvg += '<circle cx="55" cy="54" r="7" fill="none" stroke="#c6922c" stroke-width="1.8"/><circle cx="75" cy="54" r="7" fill="none" stroke="#c6922c" stroke-width="1.8"/><line x1="62" y1="54" x2="68" y2="54" stroke="#c6922c" stroke-width="1.8"/>';
  if (eq.eye === 'eye_red')     eyeSvg = '<circle cx="55" cy="54" r="3.6" fill="#8c2f27"/><circle cx="56" cy="53" r="1.1" fill="#fff"/><circle cx="75" cy="54" r="3.6" fill="#8c2f27"/><circle cx="76" cy="53" r="1.1" fill="#fff"/>';
  if (eq.eye === 'eye_gold')    eyeSvg = '<circle cx="55" cy="54" r="3.8" fill="#d4a017"/><circle cx="55" cy="54" r="1.5" fill="#23201b"/><circle cx="75" cy="54" r="3.8" fill="#d4a017"/><circle cx="75" cy="54" r="1.5" fill="#23201b"/>';

  // 鼻款式
  var noseSvg = '';
  if (eq.nose === 'nose_dot')   noseSvg = '<circle cx="65" cy="61" r="1.4" fill="#a67c52"/>';
  if (eq.nose === 'nose_slim')  noseSvg = '<line x1="65" y1="56" x2="65" y2="63" stroke="#b38760" stroke-width="1.8" stroke-linecap="round"/>';
  if (eq.nose === 'nose_round') noseSvg = '<circle cx="65" cy="61" r="2.8" fill="#e5b892" stroke="#b38760" stroke-width="0.9"/>';
  if (eq.nose === 'nose_up')    noseSvg = '<path d="M63 62 Q65 59 67 62" fill="none" stroke="#a67c52" stroke-width="1.6"/>';
  if (eq.nose === 'nose_high')  noseSvg = '<path d="M65 54 L67 62 L63 63" fill="none" stroke="#8f6540" stroke-width="1.6" stroke-linecap="round"/>';
  if (eq.nose === 'nose_curve') noseSvg = '<path d="M64 56 Q67 60 63 63" fill="none" stroke="#a67c52" stroke-width="1.6"/>';
  if (eq.nose === 'nose_blush') noseSvg = '<ellipse cx="65" cy="61" rx="3.8" ry="2.6" fill="#e06c75" opacity="0.8"/>';
  if (eq.nose === 'nose_cat')   noseSvg = '<polygon points="62,60 68,60 65,63.5" fill="#e06c75"/>';
  if (eq.nose === 'nose_band')  noseSvg = '<rect x="59" y="58" width="12" height="4.5" rx="1.5" fill="#f5deb3" stroke="#b38760" stroke-width="0.8"/>';
  if (eq.nose === 'nose_jade')  noseSvg = '<circle cx="65" cy="61" r="2.4" fill="#88d8b0" stroke="#2e5a5c" stroke-width="0.8"/>';

  // 嘴巴款式
  var mouthSvg = '<path d="M58 68 Q65 74 72 68" fill="none" stroke="#8c2f27" stroke-width="2" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_smile')  mouthSvg = '<path d="M55 67 Q65 78 75 67" fill="none" stroke="#8c2f27" stroke-width="2.3" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_grin')   mouthSvg = '<path d="M55 68 Q65 78 75 68 Z" fill="#fff" stroke="#8c2f27" stroke-width="1.8"/>';
  if (eq.mouth === 'mouth_cat')    mouthSvg = '<path d="M57 69 Q61 73 65 69 Q69 73 73 69" fill="none" stroke="#8c2f27" stroke-width="2" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_o')      mouthSvg = '<circle cx="65" cy="70" r="3.8" fill="#8c2f27"/>';
  if (eq.mouth === 'mouth_flat')   mouthSvg = '<line x1="58" y1="70" x2="72" y2="70" stroke="#8c2f27" stroke-width="2.2" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_cherry') mouthSvg = '<ellipse cx="65" cy="70" rx="4.5" ry="2.8" fill="#d94f5c"/>';
  if (eq.mouth === 'mouth_smirk')  mouthSvg = '<path d="M58 70 Q67 74 75 67" fill="none" stroke="#8c2f27" stroke-width="2.2" stroke-linecap="round"/>';
  if (eq.mouth === 'mouth_tongue') mouthSvg = '<path d="M57 69 Q65 74 73 69" fill="none" stroke="#8c2f27" stroke-width="2"/><path d="M63 72 Q65 78 68 72 Z" fill="#e86f7c"/>';
  if (eq.mouth === 'mouth_fang')   mouthSvg = '<path d="M56 69 Q65 76 74 69" fill="none" stroke="#8c2f27" stroke-width="2"/><polygon points="60,71 62,75 64,71" fill="#fff"/>';
  if (eq.mouth === 'mouth_beard')  mouthSvg = '<path d="M56 68 Q65 73 74 68" fill="none" stroke="#8c2f27" stroke-width="2"/><path d="M62 73 L65 82 L68 73 Z" fill="#2c2623"/>';

  // 髮型
  var hairColor = '#2c2623';
  if (eq.hair === 'hair_silver') hairColor = '#d0d5dd';
  if (eq.hair === 'hair_blue')   hairColor = '#2d4b73';
  if (eq.hair === 'hair_gold')   hairColor = '#d9a536';
  var hairSvg = '<path d="M40 52 C40 24, 90 24, 90 52 C90 40, 40 40, 40 52 Z" fill="' + hairColor + '"/>';
  if (av.body === 'female' || eq.hair === 'hair_long' || eq.hair === 'hair_silver' || eq.hair === 'hair_gold') {
    hairSvg += '<path d="M36 52 L30 88 L44 78 Z M94 52 L100 88 L86 78 Z" fill="' + hairColor + '"/>';
  }
  if (eq.hair === 'hair_bun')      hairSvg += '<circle cx="65" cy="24" r="10" fill="' + hairColor + '"/><rect x="52" y="22" width="26" height="3" fill="#c6922c"/>';
  if (eq.hair === 'hair_short')    hairSvg = '<path d="M39 50 C39 22, 91 22, 91 50 L85 40 L45 40 Z" fill="' + hairColor + '"/>';
  if (eq.hair === 'hair_twins')    hairSvg += '<circle cx="40" cy="30" r="8" fill="' + hairColor + '"/><circle cx="90" cy="30" r="8" fill="' + hairColor + '"/>';
  if (eq.hair === 'hair_ponytail') hairSvg += '<path d="M84 30 Q106 36 102 68 Q94 60 88 40 Z" fill="' + hairColor + '"/>';
  if (eq.hair === 'hair_cat')      hairSvg += '<polygon points="44,34 50,14 60,30" fill="#8c2f27"/><polygon points="86,34 80,14 70,30" fill="#8c2f27"/>';
  if (eq.hair === 'hair_wave')     hairSvg += '<circle cx="40" cy="48" r="6" fill="' + hairColor + '"/><circle cx="90" cy="48" r="6" fill="' + hairColor + '"/>';

  // 髮飾／頭飾／帽／頭盔
  var headSvg = '';
  if (eq.head === 'head_ribbon')  headSvg = '<rect x="38" y="34" width="54" height="5" rx="2" fill="#3f6f68"/><path d="M88 37 L102 52 L96 54 L86 40 Z" fill="#3f6f68"/>';
  if (eq.head === 'head_pin')     headSvg = '<line x1="42" y1="24" x2="88" y2="28" stroke="#e8f5e9" stroke-width="3.5" stroke-linecap="round"/><circle cx="89" cy="28" r="4" fill="#88d8b0"/>';
  if (eq.head === 'head_flower')  headSvg = '<circle cx="44" cy="34" r="6" fill="#e86f7c"/><circle cx="44" cy="34" r="2.2" fill="#f5d061"/>';
  if (eq.head === 'head_hat')     headSvg = '<rect x="38" y="26" width="54" height="16" rx="4" fill="#2e5a5c"/><rect x="46" y="18" width="38" height="12" rx="3" fill="#234446"/>';
  if (eq.head === 'head_bamboo')  headSvg = '<polygon points="65,10 18,36 112,36" fill="#d4b483" stroke="#7a5c32" stroke-width="1.5"/>';
  if (eq.head === 'head_grad')    headSvg = '<polygon points="65,12 28,24 65,36 102,24" fill="#23201b"/><line x1="94" y1="27" x2="94" y2="42" stroke="#c6922c" stroke-width="2"/>';
  if (eq.head === 'head_off')     headSvg = '<rect x="42" y="20" width="46" height="18" rx="4" fill="#23201b"/><ellipse cx="26" cy="29" rx="16" ry="4" fill="#23201b"/><ellipse cx="104" cy="29" rx="16" ry="4" fill="#23201b"/>';
  if (eq.head === 'head_helm')    headSvg = '<path d="M36 46 C36 16, 94 16, 94 46 Z" fill="#4f545c" stroke="#c6922c" stroke-width="2"/><path d="M62 12 L68 12 L65 26 Z" fill="#c93b2b"/>';
  if (eq.head === 'head_phoenix') headSvg = '<path d="M38 34 L46 12 L58 24 L65 8 L72 24 L84 12 L92 34 Z" fill="#d9a536" stroke="#c93b2b" stroke-width="1.5"/><circle cx="65" cy="18" r="3.5" fill="#c93b2b"/>';
  if (eq.head === 'head_crown')   headSvg = '<path d="M40 34 L46 14 L56 26 L65 10 L74 26 L84 14 L90 34 Z" fill="#f1c40f" stroke="#8c2f27" stroke-width="1.5"/>';

  // 所持工具
  var toolSvg = '';
  if (eq.tool === 'tool_fan')     toolSvg = '<path d="M92 108 L118 82 A26 26 0 0 1 124 108 Z" fill="#fffdf8" stroke="#8c2f27" stroke-width="1.5"/>';
  if (eq.tool === 'tool_brush')   toolSvg = '<line x1="96" y1="126" x2="116" y2="86" stroke="#5a3e2b" stroke-width="4" stroke-linecap="round"/><ellipse cx="117" cy="82" rx="3.5" ry="7" transform="rotate(25 117 82)" fill="#23201b"/>';
  if (eq.tool === 'tool_scroll')  toolSvg = '<rect x="94" y="88" width="22" height="32" rx="2" fill="#e6cfa3" stroke="#7a5c32" stroke-width="1.5"/><line x1="99" y1="92" x2="99" y2="116" stroke="#7a5c32"/><line x1="105" y1="92" x2="105" y2="116" stroke="#7a5c32"/><line x1="111" y1="92" x2="111" y2="116" stroke="#7a5c32"/>';
  if (eq.tool === 'tool_book')    toolSvg = '<rect x="94" y="90" width="22" height="30" rx="2" fill="#2e5a5c" stroke="#1b3a3b" stroke-width="1.5"/><rect x="98" y="95" width="7" height="14" fill="#fffdf8"/>';
  if (eq.tool === 'tool_lantern') toolSvg = '<line x1="106" y1="78" x2="106" y2="90" stroke="#23201b" stroke-width="1.5"/><ellipse cx="106" cy="102" rx="10" ry="12" fill="#c93b2b" stroke="#f5d061" stroke-width="1.5"/><line x1="106" y1="114" x2="106" y2="124" stroke="#f5d061" stroke-width="2"/>';
  if (eq.tool === 'tool_flute')   toolSvg = '<line x1="88" y1="112" x2="124" y2="92" stroke="#48a868" stroke-width="5" stroke-linecap="round"/>';
  if (eq.tool === 'tool_gourd')   toolSvg = '<circle cx="106" cy="112" r="9" fill="#d9a536" stroke="#7a5c32" stroke-width="1.2"/><circle cx="106" cy="99" r="5.5" fill="#d9a536" stroke="#7a5c32" stroke-width="1.2"/>';
  if (eq.tool === 'tool_umb')     toolSvg = '<line x1="104" y1="128" x2="104" y2="82" stroke="#5a3e2b" stroke-width="3"/><path d="M84 88 Q104 68 124 88 Z" fill="#8c2f27" stroke="#f5d061" stroke-width="1.2"/>';
  if (eq.tool === 'tool_sword')   toolSvg = '<line x1="94" y1="124" x2="118" y2="76" stroke="#bdc3c7" stroke-width="4" stroke-linecap="round"/><line x1="93" y1="114" x2="105" y2="120" stroke="#c6922c" stroke-width="3.5"/>';
  if (eq.tool === 'tool_tablet')  toolSvg = '<rect x="96" y="84" width="16" height="36" rx="3" fill="#f1c40f" stroke="#8c2f27" stroke-width="1.5"/>';

  // 鞋款
  var shoeColor = '';
  if (eq.shoe === 'shoe_cloth')  shoeColor = '#3f6f68';
  if (eq.shoe === 'shoe_straw')  shoeColor = '#d4b483';
  if (eq.shoe === 'shoe_cloud')  shoeColor = '#23201b';
  if (eq.shoe === 'shoe_embro')  shoeColor = '#d94f5c';
  if (eq.shoe === 'shoe_white')  shoeColor = '#f2f2f2';
  if (eq.shoe === 'shoe_red')    shoeColor = '#8c2f27';
  if (eq.shoe === 'shoe_jade')   shoeColor = '#2e8b57';
  if (eq.shoe === 'shoe_iron')   shoeColor = '#4f545c';
  if (eq.shoe === 'shoe_wing')   shoeColor = '#87ceeb';
  if (eq.shoe === 'shoe_gold')   shoeColor = '#d9a536';
  var shoeSvg = shoeColor
    ? '<ellipse cx="48" cy="146" rx="11" ry="4.5" fill="' + shoeColor + '" stroke="#23201b" stroke-width="1"/><ellipse cx="82" cy="146" rx="11" ry="4.5" fill="' + shoeColor + '" stroke="#23201b" stroke-width="1"/>'
    : '';

  return '<svg viewBox="0 0 130 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M30 146 L36 96 C36 88, 94 88, 94 96 L100 146 Z" fill="' + bodyColor + '" stroke="#23201b" stroke-width="1.5"/>'
    + '<path d="M56 90 L65 110 L74 90" fill="none" stroke="' + trimColor + '" stroke-width="3"/>'
    + shoeSvg + earSvg
    + '<ellipse cx="65" cy="56" rx="' + faceRx + '" ry="' + faceRy + '" fill="' + skin + '" stroke="#23201b" stroke-width="1.5"/>'
    + faceExtra + eyeSvg + noseSvg + mouthSvg + hairSvg + headSvg + toolSvg + '</svg>';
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
  // 在商品格上方動態建立分類頁籤與預覽購買列
  var parent = grid.parentNode;
  var bar = document.getElementById('shopCatTabs');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'shopCatTabs';
    bar.style.cssText = 'display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;';
    parent.insertBefore(bar, grid);
  }
  var actionBar = document.getElementById('shopPreviewBar');
  if (!actionBar) {
    actionBar = document.createElement('div');
    actionBar.id = 'shopPreviewBar';
    actionBar.style.cssText = 'background:var(--paper-dark); border:1.5px solid var(--gold); border-radius:10px; padding:10px 12px; margin-bottom:10px; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;';
    parent.insertBefore(actionBar, grid);
  }

  // 渲染 10 大分類按鈕
  bar.innerHTML = '';
  SHOP_CATEGORIES.forEach(function(cat) {
    var b = document.createElement('button');
    b.className = 'pill' + (shopState.activeCat === cat.id ? ' active' : '');
    b.style.cssText = 'font-size:0.85rem; padding:5px 11px;';
    b.textContent = cat.name;
    b.onclick = function() {
      shopState.activeCat = cat.id;
      shopState.selectedItemId = null;
      renderShopUI();
    };
    bar.appendChild(b);
  });

  // 渲染「預覽購買列」
  var selItem = SHOP_ITEMS.find(function(x) { return x.id === shopState.selectedItemId; }) || null;
  if (!selItem) {
    actionBar.innerHTML = '<span style="font-size:0.9rem; color:var(--muted);">💡 點擊下方任一商品，即可在左邊<strong>模擬人即時試穿預覽</strong>，滿意後再按「購買」。</span>';
  } else {
    var selOwned = curAvatar.owned.indexOf(selItem.id) !== -1;
    var selEquipped = curAvatar.equipped[selItem.cat] === selItem.id;
    var selPrice = Math.round(selItem.price * tier.discount);
    var btnText = selOwned ? (selEquipped ? '卸下裝備' : '永久穿戴') : ('立即購買（' + selPrice + ' 文銀）');
    actionBar.innerHTML = '<div><strong>正在預覽：</strong>' + selItem.name + ' <span style="font-size:0.82rem; color:var(--muted);">(' + selItem.tag + ')</span>'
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

  // 渲染目前分類下的 10 款商品卡片
  grid.innerHTML = '';
  var catItems = SHOP_ITEMS.filter(function(item) { return item.cat === shopState.activeCat; });
  catItems.forEach(function(item) {
    var owned = curAvatar.owned.indexOf(item.id) !== -1;
    var equipped = curAvatar.equipped[item.cat] === item.id;
    var isSelected = shopState.selectedItemId === item.id;
    var finalPrice = Math.round(item.price * tier.discount);
    var priceHtml = tier.discount < 1
      ? '<s style="color:var(--muted); font-size:0.78rem;">' + item.price + '</s> <strong style="color:var(--accent);">' + finalPrice + ' 文銀</strong>'
      : '<strong>' + finalPrice + ' 文銀</strong>';

    var previewEq = Object.assign({}, curAvatar.equipped);
    previewEq[item.cat] = item.id;
    var previewAv = { body: curAvatar.body, skin: curAvatar.skin, equipped: previewEq };

    var card = document.createElement('div');
    card.className = 'shop-item' + (equipped ? ' equipped' : (owned ? ' owned' : ''));
    card.style.cursor = 'pointer';
    if (isSelected) card.style.boxShadow = '0 0 0 2.5px var(--accent)';
    card.innerHTML = '<div style="width:70px; height:78px; margin:0 auto; background:var(--paper-dark); border-radius:8px; display:flex; align-items:center; justify-content:center; overflow:hidden;">'
      + buildAvatarSvg(previewAv) + '</div>'
      + '<div style="font-weight:bold; font-size:0.95rem;">' + item.name + '</div>'
      + '<div>' + (owned ? '<span style="color:var(--ok); font-size:0.82rem;">' + (equipped ? '穿戴中' : '已擁有') + '</span>' : priceHtml) + '</div>'
      + '<div style="font-size:0.75rem; color:var(--muted);">' + (isSelected ? '▲ 正在預覽' : '點擊試穿預覽') + '</div>';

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

  grid.innerHTML = RANK_TIERS.map(function(r) {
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
  }).join('');
}
