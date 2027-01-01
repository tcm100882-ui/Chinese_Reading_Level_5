var curAvatar = {
  body: 'male',
  skin: '#f5cfa0',
  owned: [],
  equipped: { eye: '', nose: '', mouth: '', face: '', ear: '', hair: '', outfit: '', head: '', tool: '', shoe: '' }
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

  var bodyColor = '#d8cfc0';
  if (eq.outfit === 'outfit_qing') bodyColor = '#3f6f68';
  if (eq.outfit === 'outfit_hood') bodyColor = '#4a607a';
  if (eq.outfit === 'outfit_red')  bodyColor = '#8c2f27';
  if (eq.outfit === 'outfit_gold') bodyColor = '#c6922c';

  var faceRx = (eq.face === 'face_oval') ? 23 : 26;
  var earSvg = (eq.ear === 'ear_jade')
    ? '<circle cx="' + (65 - faceRx) + '" cy="58" r="5.5" fill="' + skin + '" stroke="#23201b" stroke-width="1"/><circle cx="' + (65 + faceRx) + '" cy="58" r="5.5" fill="' + skin + '" stroke="#23201b" stroke-width="1"/>'
    : '<circle cx="' + (65 - faceRx) + '" cy="56" r="3.5" fill="' + skin + '"/><circle cx="' + (65 + faceRx) + '" cy="56" r="3.5" fill="' + skin + '"/>';

  var eyeSvg = '<circle cx="55" cy="54" r="2.6" fill="#23201b"/><circle cx="75" cy="54" r="2.6" fill="#23201b"/>';
  if (eq.eye === 'eye_calm') eyeSvg = '<path d="M50 54 Q55 50 60 54 M70 54 Q75 50 80 54" stroke="#23201b" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if (eq.eye === 'eye_bright') eyeSvg = '<circle cx="55" cy="54" r="3.6" fill="#23201b"/><circle cx="56" cy="53" r="1.2" fill="#fff"/><circle cx="75" cy="54" r="3.6" fill="#23201b"/><circle cx="76" cy="53" r="1.2" fill="#fff"/>';

  var noseSvg = (eq.nose === 'nose_slim') ? '<line x1="65" y1="57" x2="65" y2="63" stroke="#b38760" stroke-width="1.8" stroke-linecap="round"/>' : '';
  var mouthSvg = (eq.mouth === 'mouth_smile')
    ? '<path d="M56 68 Q65 77 74 68" fill="none" stroke="#8c2f27" stroke-width="2.3" stroke-linecap="round"/>'
    : '<path d="M58 68 Q65 74 72 68" fill="none" stroke="#8c2f27" stroke-width="2" stroke-linecap="round"/>';

  var hairSvg = '<path d="M40 52 C40 24, 90 24, 90 52 C90 40, 40 40, 40 52 Z" fill="#2c2623"/>';
  if (av.body === 'female') hairSvg += '<path d="M36 52 L32 82 L44 76 Z M94 52 L98 82 L86 76 Z" fill="#2c2623"/>';
  if (eq.hair === 'hair_bun') hairSvg += '<circle cx="65" cy="24" r="10" fill="#2c2623"/><rect x="52" y="22" width="26" height="3" fill="#c6922c"/>';
  if (eq.hair === 'hair_cat') hairSvg += '<polygon points="44,34 50,14 60,30" fill="#8c2f27"/><polygon points="86,34 80,14 70,30" fill="#8c2f27"/>';

  var headSvg = '';
  if (eq.head === 'head_hat') headSvg += '<rect x="38" y="26" width="54" height="16" rx="4" fill="#2e5a5c"/><rect x="46" y="18" width="38" height="12" rx="3" fill="#234446"/>';
  if (eq.head === 'head_crown') headSvg += '<path d="M40 34 L46 14 L56 26 L65 10 L74 26 L84 14 L90 34 Z" fill="#d9a536" stroke="#8c2f27" stroke-width="1.5"/>';

  var toolSvg = '';
  if (eq.tool === 'tool_fan') toolSvg += '<path d="M92 108 L118 82 A26 26 0 0 1 124 108 Z" fill="#fffdf8" stroke="#8c2f27" stroke-width="1.5"/>';
  if (eq.tool === 'tool_brush') toolSvg += '<line x1="96" y1="126" x2="116" y2="86" stroke="#5a3e2b" stroke-width="4" stroke-linecap="round"/><ellipse cx="117" cy="82" rx="3.5" ry="7" transform="rotate(25 117 82)" fill="#23201b"/>';

  var shoeSvg = (eq.shoe === 'shoe_cloud')
    ? '<ellipse cx="48" cy="146" rx="10" ry="4" fill="#23201b"/><ellipse cx="82" cy="146" rx="10" ry="4" fill="#23201b"/>'
    : '';

  return '<svg viewBox="0 0 130 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">'
    + '<path d="M30 146 L36 96 C36 88, 94 88, 94 96 L100 146 Z" fill="' + bodyColor + '" stroke="#23201b" stroke-width="1.5"/>'
    + '<path d="M56 90 L65 110 L74 90" fill="none" stroke="#fffdf8" stroke-width="3"/>'
    + shoeSvg + earSvg
    + '<ellipse cx="65" cy="56" rx="' + faceRx + '" ry="26" fill="' + skin + '" stroke="#23201b" stroke-width="1.5"/>'
    + eyeSvg + noseSvg + mouthSvg + hairSvg + headSvg + toolSvg + '</svg>';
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
  document.getElementById('shopAvatarStage').innerHTML = buildAvatarSvg(curAvatar);
  document.getElementById('shopRankInfo').textContent = 'Lv.' + tier.level + ' ' + tier.title + '（' + tier.label + '）';
  document.getElementById('shopTotalEarned').textContent = earned;
  document.getElementById('shopAvailSilver').textContent = avail;
  document.getElementById('shopOwnedCount').textContent = curAvatar.owned.length;

  var grid = document.getElementById('shopItemsGrid');
  grid.innerHTML = '';
  SHOP_ITEMS.forEach(function(item) {
    var owned = curAvatar.owned.indexOf(item.id) !== -1;
    var equipped = curAvatar.equipped[item.cat] === item.id;
    var finalPrice = Math.round(item.price * tier.discount);
    var priceHtml = tier.discount < 1
      ? '<s style="color:var(--muted); font-size:0.8rem;">' + item.price + '</s> <strong style="color:var(--accent);">' + finalPrice + ' 文銀</strong>'
      : '<strong>' + finalPrice + ' 文銀</strong>';

    var previewEq = Object.assign({}, curAvatar.equipped);
    previewEq[item.cat] = item.id;
    var previewAv = { body: curAvatar.body, skin: curAvatar.skin, equipped: previewEq };

    var card = document.createElement('div');
    card.className = 'shop-item' + (equipped ? ' equipped' : (owned ? ' owned' : ''));
    card.innerHTML = '<div style="width:68px; height:76px; margin:0 auto; background:var(--paper-dark); border-radius:8px; display:flex; align-items:center; justify-content:center; overflow:hidden;">'
      + buildAvatarSvg(previewAv) + '</div>'
      + '<div style="font-size:0.75rem; color:var(--muted);">' + item.tag + '</div>'
      + '<div style="font-weight:bold;">' + item.name + '</div>'
      + '<div>' + (owned ? '<span style="color:var(--ok); font-size:0.85rem;">已擁有</span>' : priceHtml) + '</div>'
      + '<button class="pill' + (equipped ? ' active' : '') + '" style="margin-top:auto;">' + (equipped ? '卸下' : (owned ? '穿戴' : '購買')) + '</button>';

    card.querySelector('button').onclick = function() {
      if (owned) {
        curAvatar.equipped[item.cat] = equipped ? '' : item.id;
        renderShopUI();
      } else {
        if (avail < finalPrice) { alert('可用文銀不足！（需要 ' + finalPrice + ' 文銀，目前有 ' + avail + ' 文銀）'); return; }
        if (!confirm('確定花費 ' + finalPrice + ' 文銀購買「' + item.name + '」？')) return;
        curAvatar.owned.push(item.id);
        curAvatar.equipped[item.cat] = item.id;
        saveAvatarChanges(finalPrice);
      }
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
      alert(costAdd > 0 ? '🎉 購買成功並已儲存造型！' : '✅ 造型已儲存！');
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
