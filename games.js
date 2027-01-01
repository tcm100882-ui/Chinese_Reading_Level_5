var selectedMgMode = 'mg_exam';
var mg = {
  mode: 'mg_exam', selectedPassages: [], selectedTypes: [],
  levelIdx: 0, qIdx: 0, levelCorrect: 0, totalScore: 0,
  allPerfect: true, streak: 0, maxStreak: 0,
  currentQs: [], timer: null, answered: false,
  match: { pairs: [], selectedLeft: null, matchedCount: 0, lives: 5, locked: false },
  flip: { flipped: [], matchedPairs: 0, totalPairs: 4, moves: 0, lives: 5, lock: false, mismatchTimer: null },
  speed: { isTrue: true, correctAns: '', shownAns: '', qText: '' },
  grid: { wrongIdx: 0, correctAns: '', qShort: '', lives: 5 },
  cloze: { correctAns: '' }
};

function randomizeMiniGameSetup() {
  var cards = Array.prototype.slice.call(document.querySelectorAll('#modeGrid .mode-card'));
  if (cards.length) cards[Math.floor(Math.random() * cards.length)].click();

  var pPills = Array.prototype.slice.call(document.querySelectorAll('#passagePills .pill'));
  if (pPills.length) {
    pPills.forEach(function(p) { p.classList.remove('active'); });
    var pCount = Math.min(pPills.length, 1 + Math.floor(Math.random() * 3));
    shuffle(pPills).slice(0, pCount).forEach(function(p) { p.classList.add('active'); });
  }

  var tPills = Array.prototype.slice.call(document.querySelectorAll('#typePills .pill'));
  if (tPills.length) {
    tPills.forEach(function(t) { t.classList.remove('active'); });
    if (selectedMgMode === 'mg_cloze') {
      var recitePills = tPills.filter(function(t) { return /原文|背誦|默寫/.test(t.textContent); });
      if (recitePills.length) recitePills.forEach(function(t) { t.classList.add('active'); });
      else tPills[0].classList.add('active');
    } else {
      var tCount = Math.min(tPills.length, 1 + Math.floor(Math.random() * 3));
      shuffle(tPills).slice(0, tCount).forEach(function(t) { t.classList.add('active'); });
    }
  }
}

function getLevelQuestions(lv) {
  var targetPassages = mg.selectedPassages.length ? mg.selectedPassages.slice() : STANDARD_PASSAGES.slice();
  if (lv.maxPassages < 16 && targetPassages.length > lv.maxPassages) {
    targetPassages = shuffle(targetPassages).slice(0, lv.maxPassages);
  }
  var base = appState.questions.filter(function(q) {
    var compOk = lv.isComp ? isComparisonQuestion(q) : !isComparisonQuestion(q);
    if (!compOk) return false;
    var pOk = targetPassages.some(function(p) { return matchPassage(q.passage, p); });
    if (!pOk) return false;
    if (mg.mode === 'mg_cloze') return /原文|背誦|默寫/.test(String(q.type || ''));
    return mg.selectedTypes.indexOf(q.type) !== -1;
  });
  var diffFiltered = base.filter(function(q) {
    var d = Number(q.difficulty) || 1;
    return d >= lv.diffMin && d <= lv.diffMax;
  });
  var finalPool = diffFiltered.length >= lv.count ? diffFiltered : (base.length ? base : appState.questions.filter(function(q) { return lv.isComp ? isComparisonQuestion(q) : !isComparisonQuestion(q); }));
  if (!finalPool.length) finalPool = appState.questions.slice();
  finalPool = shuffle(finalPool);
  var out = [];
  for (var i = 0; i < lv.count; i++) out.push(finalPool[i % finalPool.length]);
  return out;
}

function startMiniGame() {
  var activePassages = Array.prototype.map.call(document.querySelectorAll('#passagePills .pill.active'), function(p) { return p.textContent; });
  var activeTypes = Array.prototype.map.call(document.querySelectorAll('#typePills .pill.active'), function(p) { return p.textContent; });
  if (!activePassages.length) { alert('請至少選擇一個篇章。'); return; }
  if (selectedMgMode !== 'mg_cloze' && !activeTypes.length) { alert('請至少選擇一個題型。'); return; }

  stopAllTimers();
  sessionQStats = [];
  mg.mode = selectedMgMode;
  mg.selectedPassages = activePassages;
  mg.selectedTypes = activeTypes;
  mg.levelIdx = 0;
  mg.totalScore = 0;
  mg.allPerfect = true;
  mg.streak = 0;
  mg.maxStreak = 0;

  mgLaunchLevel(0);
}

function mgLaunchLevel(idx) {
  if (mg.mode === 'mg_exam' || mg.mode === 'mg_streak') mgStartChoiceLevel(idx);
  else if (mg.mode === 'mg_match') mgStartMatchLevel(idx);
  else if (mg.mode === 'mg_flip') mgStartFlipLevel(idx);
  else if (mg.mode === 'mg_speed') mgStartSpeedLevel(idx);
  else if (mg.mode === 'mg_grid') mgStartGridLevel(idx);
  else if (mg.mode === 'mg_cloze') mgStartClozeLevel(idx);
}

function mgStartCountdown(barId, textId, seconds, onTimeout) {
  clearInterval(mg.timer);
  var bar = document.getElementById(barId);
  var txt = document.getElementById(textId);
  bar.style.width = '100%'; bar.style.backgroundColor = 'var(--jade)';
  var start = Date.now(), limit = seconds * 1000;
  mg.timer = setInterval(function() {
    var rem = Math.max(0, limit - (Date.now() - start));
    var pct = (rem / limit) * 100;
    bar.style.width = pct + '%';
    txt.textContent = '剩餘 ' + (rem / 1000).toFixed(1) + ' 秒';
    if (pct < 30) bar.style.backgroundColor = 'var(--accent)';
    else if (pct < 60) bar.style.backgroundColor = 'var(--gold)';
    if (rem <= 0) { clearInterval(mg.timer); onTimeout(); }
  }, 100);
}

function submitMiniGameScore(gameMode, score) {
  if (!appState.currentEmail) return;
  var stu = appState.students.find(function(s) { return s.email === appState.currentEmail; });
  fetch(GAS_API_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      email: appState.currentEmail,
      chiName: stu ? stu.chiName : appState.currentEmail,
      mode: 'minigame',
      gameMode: gameMode,
      gameTitle: MG_GAME_TITLES[gameMode] || gameMode,
      score: score,
      questionStats: sessionQStats
    })
  })
  .then(function(r) { return r.json(); })
  .then(function(res) {
    sessionQStats = [];
    if (res.status === 'success' && res.leaderboard) {
      appState.leaderboard = res.leaderboard;
      renderLeaderboardAndMarquee();
      renderUserStats();
    }
  }).catch(function() {});
}

function mgFinishGame(badge, title, desc) {
  if (mg.allPerfect && mg.levelIdx === 4 && mg.totalScore > 0) {
    mg.totalScore = mg.totalScore * 10;
    badge = '👑 10 倍終極大賞！';
    desc += '<br><strong style="color:var(--accent);">全部 5 關全對，積分 ×10 倍：' + mg.totalScore + ' 分！</strong>';
  }
  mgShowStage(badge, title, desc, '🏆 龍虎榜', function() {
    stopAllTimers();
    showView('homeView');
    setTimeout(function() {
      var lb = document.getElementById('mgLbGrid');
      if (lb) lb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  }, true);
}

function mgShowStage(badge, title, desc, btnText, nextFn, isEnd) {
  stopAllTimers();
  document.getElementById('mgStageBadge').textContent = badge;
  document.getElementById('mgStageTitle').textContent = title;
  document.getElementById('mgStageDesc').innerHTML = desc;
  var btn = document.getElementById('mgStageNextBtn');
  btn.textContent = btnText;
  btn.onclick = nextFn;
  showView('mgStageView');
  if (isEnd) submitMiniGameScore(mg.mode, mg.totalScore);
}

function mgAfterLevelClear() {
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx];
  if (mg.levelIdx === 3) {
    mgShowStage('🎉 通過 Level 4！', '已累計 ' + mg.totalScore + ' 分', '是否繼續挑戰 <strong>Level 5 比較題（可選・3 題×10 分，全對總分×10 倍）</strong>？', '挑戰 Level 5 比較題', function() {
      mgLaunchLevel(4);
    }, false);
    document.getElementById('mgStageHomeBtn').onclick = function() {
      submitMiniGameScore(mg.mode, mg.totalScore);
      mgQuit();
    };
  } else if (mg.levelIdx === 4) {
    mgFinishGame('👑 完成全部 5 關！', '狀元及第', '累計得分：' + mg.totalScore + ' 分');
  } else {
    mgShowStage('🎉 通過 ' + lv.name + '！', '榮獲「' + lv.passTitle + '」', '本關答對 ' + mg.levelCorrect + '/' + lv.count + ' 題｜累計：' + mg.totalScore + ' 分', '進入下一關', function() {
      mgLaunchLevel(mg.levelIdx + 1);
    }, false);
  }
}

// 1. 科舉闖關 & 6. 連擊擂台
function mgStartChoiceLevel(idx) {
  mg.levelIdx = idx; mg.qIdx = 0; mg.levelCorrect = 0;
  mg.currentQs = getLevelQuestions(MG_UNIFIED_LEVELS[idx]);
  showView('mgChoiceView'); mgRenderChoice();
}
function mgRenderChoice() {
  clearInterval(mg.timer); mg.answered = false;
  var isStreak = mg.mode === 'mg_streak';
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], q = mg.currentQs[mg.qIdx];
  document.getElementById('mgHudLevel').textContent = lv.name;
  document.getElementById('mgHudProgress').textContent = (mg.qIdx + 1) + '/' + lv.count + (isStreak ? (' (連勝:' + mg.streak + ')') : '');
  document.getElementById('mgHudScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgQuestionCard').innerHTML = '<span class="topic-tag">' + q.passage + '｜' + q.type + ' (Lv.' + q.difficulty + ')</span><div>' + q.question + '</div>';
  var fb = document.getElementById('mgFeedbackBar'); fb.classList.add('hidden');
  var grid = document.getElementById('mgOptionsGrid'); grid.innerHTML = '';
  var correctText = getAnsText(q);
  shuffle((q.options || []).map(function(t) { return { text: t, ok: t === correctText }; })).forEach(function(opt, i) {
    var btn = document.createElement('button'); btn.className = 'opt-btn';
    btn.textContent = ['A', 'B', 'C', 'D'][i] + '. ' + opt.text;
    btn.onclick = function() {
      if (mg.answered) return; mg.answered = true; clearInterval(mg.timer);
      sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: opt.ok });
      document.querySelectorAll('#mgOptionsGrid .opt-btn').forEach(function(b) { b.disabled = true; if (b.textContent.indexOf(correctText) !== -1) b.classList.add('correct'); });
      fb.classList.remove('hidden');
      if (opt.ok) {
        btn.classList.add('correct'); mg.levelCorrect++; mg.streak++; if (mg.streak > mg.maxStreak) mg.maxStreak = mg.streak;
        mg.totalScore += lv.points;
        fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b';
        fb.textContent = '✅ 答對！+' + lv.points + ' 分' + (isStreak ? ('（連勝 ' + mg.streak + ' 題）') : '');
      } else {
        btn.classList.add('wrong'); mg.streak = 0; mg.allPerfect = false;
        fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)';
        fb.textContent = '❌ 答錯，正解：' + correctText;
      }
      document.getElementById('mgHudScore').textContent = mg.totalScore + ' 分';
      setTimeout(mgNextChoice, 900);
    };
    grid.appendChild(btn);
  });
  mgStartCountdown('mgTimerBar', 'mgTimerText', lv.time, function() {
    if (mg.answered) return; mg.answered = true; mg.streak = 0; mg.allPerfect = false;
    sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: false });
    fb.classList.remove('hidden'); fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)';
    fb.textContent = '⏰ 時間到！正解：' + correctText;
    setTimeout(mgNextChoice, 950);
  });
}
function mgNextChoice() {
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx];
  mg.qIdx++;
  if (mg.qIdx < lv.count) { mgRenderChoice(); return; }
  if (mg.levelCorrect >= lv.pass) mgAfterLevelClear();
  else mgFinishGame('挑戰結束', '止步於 ' + lv.name, '本關答對 ' + mg.levelCorrect + '/' + lv.count + ' 題｜最高連勝：' + mg.maxStreak + '｜總分：' + mg.totalScore);
}

// 2. 字詞配對
function mgStartMatchLevel(idx) {
  mg.levelIdx = idx;
  var lv = MG_UNIFIED_LEVELS[idx];
  var picked = getLevelQuestions(lv);
  mg.match = {
    pairs: picked.map(function(q, i) { return { id: String(i), q: q, qShort: String(q.question || '').trim(), ans: getAnsText(q) }; }),
    selectedLeft: null, matchedCount: 0, lives: 5, locked: false
  };
  document.getElementById('mgMatchProg').textContent = lv.name + ' (0/' + lv.count + ')';
  document.getElementById('mgMatchLives').textContent = '❤️❤️❤️❤️❤️';
  document.getElementById('mgMatchLivesNum').textContent = '5 次';
  document.getElementById('mgMatchScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgMatchFeedback').classList.add('hidden');
  var leftEl = document.getElementById('mgMatchLeft'); leftEl.innerHTML = '';
  var rightEl = document.getElementById('mgMatchRight'); rightEl.innerHTML = '';

  shuffle(mg.match.pairs).forEach(function(p) {
    var d = document.createElement('div'); d.className = 'match-item'; d.textContent = p.qShort; d.setAttribute('data-id', p.id);
    d.onclick = function() {
      if (mg.match.locked || d.classList.contains('matched')) return;
      document.querySelectorAll('#mgMatchLeft .match-item').forEach(function(x) { x.classList.remove('selected'); });
      d.classList.add('selected'); mg.match.selectedLeft = p;
      mg.match.selectedLeftEl = d;
    };
    leftEl.appendChild(d);
  });
  shuffle(mg.match.pairs).forEach(function(p) {
    var d = document.createElement('div'); d.className = 'match-item'; d.textContent = p.ans; d.setAttribute('data-id', p.id);
    d.onclick = function() {
      if (mg.match.locked || !mg.match.selectedLeft || d.classList.contains('matched')) return;
      var lObj = mg.match.selectedLeft, lEl = mg.match.selectedLeftEl, fb = document.getElementById('mgMatchFeedback');
      fb.classList.remove('hidden');
      if (lObj.id === p.id) {
        sessionQStats.push({ sheetName: lObj.q.sheetName || '', rowIndex: lObj.q.rowIndex || 0, correct: true });
        lEl.classList.remove('selected'); lEl.classList.add('matched'); d.classList.add('matched');
        mg.match.selectedLeft = null; mg.match.matchedCount++; mg.levelCorrect++; mg.totalScore += lv.points;
        fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b'; fb.textContent = '✅ 配對成功！+' + lv.points + ' 分';
        document.getElementById('mgMatchProg').textContent = lv.name + ' (' + mg.match.matchedCount + '/' + lv.count + ')';
        document.getElementById('mgMatchScore').textContent = mg.totalScore + ' 分';
        if (mg.match.matchedCount === lv.count) mgAfterLevelClear();
      } else {
        mg.allPerfect = false;
        sessionQStats.push({ sheetName: lObj.q.sheetName || '', rowIndex: lObj.q.rowIndex || 0, correct: false });
        mg.match.lives--; d.classList.add('wrong'); setTimeout(function() { d.classList.remove('wrong'); }, 350);
        document.getElementById('mgMatchLives').textContent = '❤️'.repeat(Math.max(0, mg.match.lives)) + '🖤'.repeat(Math.max(0, 5 - mg.match.lives));
        document.getElementById('mgMatchLivesNum').textContent = mg.match.lives + ' 次';
        if (mg.match.lives <= 0) {
          mg.match.locked = true;
          setTimeout(function() { mgFinishGame('💔 生命值用盡', '挑戰結束', '目前得分：' + mg.totalScore + ' 分'); }, 600);
        } else {
          fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = '❌ 配對有誤！剩餘 ' + mg.match.lives + ' 條生命值';
        }
      }
    };
    rightEl.appendChild(d);
  });
  showView('mgMatchView');
}

// 3. 水墨翻牌
function mgStartFlipLevel(idx) {
  mg.levelIdx = idx; clearTimeout(mg.flip.mismatchTimer);
  var lv = MG_UNIFIED_LEVELS[idx];
  var picked = getLevelQuestions(lv);
  var deck = [];
  picked.forEach(function(q, i) {
    deck.push({ pairId: i, kind: 'Q', q: q, text: String(q.question || '').trim() });
    deck.push({ pairId: i, kind: 'A', q: q, text: String(getAnsText(q) || '').trim() });
  });
  mg.flip = { flipped: [], matchedPairs: 0, totalPairs: lv.count, moves: 0, lives: 5, lock: false, mismatchTimer: null };
  document.getElementById('mgFlipProg').textContent = lv.name + ' (0/' + lv.count + ')';
  document.getElementById('mgFlipLives').textContent = '❤️❤️❤️❤️❤️';
  document.getElementById('mgFlipScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgFlipMoves').textContent = '0 步';
  document.getElementById('mgFlipFeedback').classList.add('hidden');
  document.getElementById('mgFlipCoverBtn').classList.add('hidden');
  var grid = document.getElementById('mgFlipGrid'); grid.innerHTML = '';
  shuffle(deck).forEach(function(c) {
    var card = document.createElement('div'); card.className = 'flip-card';
    card.innerHTML = '<div class="flip-inner"><div class="flip-front">墨</div><div class="flip-back">' + c.text + '</div></div>';
    card.onclick = function() {
      if (mg.flip.lock) { mgCoverMismatch(); return; }
      if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
      card.classList.add('flipped');
      mg.flip.flipped.push({ el: card, data: c });
      if (mg.flip.flipped.length === 2) {
        mg.flip.moves++; document.getElementById('mgFlipMoves').textContent = mg.flip.moves + ' 步';
        var a = mg.flip.flipped[0], b = mg.flip.flipped[1];
        var fb = document.getElementById('mgFlipFeedback'); fb.classList.remove('hidden');
        if (a.data.pairId === b.data.pairId && a.data.kind !== b.data.kind) {
          sessionQStats.push({ sheetName: a.data.q.sheetName || '', rowIndex: a.data.q.rowIndex || 0, correct: true });
          a.el.classList.add('matched'); b.el.classList.add('matched');
          mg.flip.flipped = []; mg.flip.matchedPairs++; mg.levelCorrect++; mg.totalScore += lv.points;
          fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b'; fb.textContent = '✅ 配對成功！+' + lv.points + ' 分';
          document.getElementById('mgFlipProg').textContent = lv.name + ' (' + mg.flip.matchedPairs + '/' + lv.count + ')';
          document.getElementById('mgFlipScore').textContent = mg.totalScore + ' 分';
          if (mg.flip.matchedPairs === lv.count) setTimeout(mgAfterLevelClear, 450);
        } else {
          mg.allPerfect = false;
          mg.flip.lives--; mg.flip.lock = true;
          document.getElementById('mgFlipLives').textContent = '❤️'.repeat(Math.max(0, mg.flip.lives)) + '🖤'.repeat(Math.max(0, 5 - mg.flip.lives));
          if (mg.flip.lives <= 0) {
            fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = '💔 生命值用盡！';
            setTimeout(function() { mgFinishGame('💔 生命值用盡', '挑戰結束', '目前得分：' + mg.totalScore + ' 分'); }, 900);
          } else {
            fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = '❌ 配對錯誤！剩餘 ' + mg.flip.lives + ' 條生命';
            document.getElementById('mgFlipCoverBtn').classList.remove('hidden');
            mg.flip.mismatchTimer = setTimeout(mgCoverMismatch, 2200);
          }
        }
      }
    };
    grid.appendChild(card);
  });
  showView('mgFlipView');
}
function mgCoverMismatch() {
  if (!mg.flip.lock || mg.flip.flipped.length !== 2) return;
  clearTimeout(mg.flip.mismatchTimer);
  mg.flip.flipped[0].el.classList.remove('flipped');
  mg.flip.flipped[1].el.classList.remove('flipped');
  mg.flip.flipped = []; mg.flip.lock = false;
  document.getElementById('mgFlipFeedback').classList.add('hidden');
  document.getElementById('mgFlipCoverBtn').classList.add('hidden');
}

// 4. 限時疾答
function mgStartSpeedLevel(idx) {
  mg.levelIdx = idx; mg.qIdx = 0; mg.levelCorrect = 0;
  mg.currentQs = getLevelQuestions(MG_UNIFIED_LEVELS[idx]);
  showView('mgSpeedView'); mgRenderSpeed();
}
function mgRenderSpeed() {
  clearInterval(mg.timer); mg.answered = false;
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], q = mg.currentQs[mg.qIdx];
  var correct = getAnsText(q), wrongs = getWrongTexts(q);
  var isTrue = Math.random() < 0.5 || !wrongs.length;
  var shown = isTrue ? correct : wrongs[Math.floor(Math.random() * wrongs.length)];
  mg.speed = { isTrue: isTrue, correctAns: correct, shownAns: shown, q: q };
  document.getElementById('mgSpeedLevel').textContent = lv.name;
  document.getElementById('mgSpeedProg').textContent = (mg.qIdx + 1) + '/' + lv.count;
  document.getElementById('mgSpeedTime').textContent = lv.time + ' 秒';
  document.getElementById('mgSpeedScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgSpeedCard').innerHTML = '<span class="topic-tag">' + q.passage + '</span><div>' + String(q.question || '').trim() + '</div><div style="color:var(--jade); margin-top:6px;">答案是：「' + shown + '」？</div>';
  document.getElementById('mgSpeedFeedback').classList.add('hidden');
  document.getElementById('mgSpeedTrueBtn').disabled = false;
  document.getElementById('mgSpeedFalseBtn').disabled = false;
  mgStartCountdown('mgSpeedTimerBar', 'mgSpeedTimerText', lv.time, function() { if (!mg.answered) mgAnswerSpeed(null); });
}
function mgAnswerSpeed(choice) {
  if (mg.answered) return; mg.answered = true; clearInterval(mg.timer);
  document.getElementById('mgSpeedTrueBtn').disabled = true; document.getElementById('mgSpeedFalseBtn').disabled = true;
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], fb = document.getElementById('mgSpeedFeedback'); fb.classList.remove('hidden');
  var ok = (choice === mg.speed.isTrue);
  sessionQStats.push({ sheetName: mg.speed.q.sheetName || '', rowIndex: mg.speed.q.rowIndex || 0, correct: ok });
  if (ok) {
    mg.levelCorrect++; mg.totalScore += lv.points;
    fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b'; fb.textContent = '✅ 判斷正確！+' + lv.points + ' 分';
  } else {
    mg.allPerfect = false;
    fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = (choice === null ? '⏰ 時間到！' : '❌ 判斷錯誤！') + '正確答案：' + mg.speed.correctAns;
  }
  document.getElementById('mgSpeedScore').textContent = mg.totalScore + ' 分';
  setTimeout(function() {
    mg.qIdx++;
    if (mg.qIdx < lv.count) mgRenderSpeed();
    else if (mg.levelCorrect >= lv.pass) mgAfterLevelClear();
    else mgFinishGame('挑戰結束', '止步於 ' + lv.name, '本級答對 ' + mg.levelCorrect + '/' + lv.count + ' 題｜總分：' + mg.totalScore);
  }, 900);
}

// 5. 詞海尋蹤
function mgStartGridLevel(idx) {
  mg.levelIdx = idx; mg.qIdx = 0; mg.levelCorrect = 0; mg.grid.lives = 5;
  document.getElementById('mgGridLives').textContent = '❤️❤️❤️❤️❤️';
  showView('mgGridView'); mgRenderGrid();
}
function mgRenderGrid() {
  clearInterval(mg.timer); mg.answered = false;
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], n = lv.gridSize, total = n * n;
  var baseQs = getLevelQuestions(lv);
  var items = [];
  for (var k = 0; k < total; k++) items.push(baseQs[k % baseQs.length]);
  var wrongIdx = Math.floor(Math.random() * total);
  var prevLives = (mg.grid && typeof mg.grid.lives === 'number') ? mg.grid.lives : 5;
  mg.grid = { wrongIdx: wrongIdx, q: items[wrongIdx], correctAns: getAnsText(items[wrongIdx]), lives: prevLives };
  document.getElementById('mgGridLives').textContent = '❤️'.repeat(Math.max(0, prevLives)) + '🖤'.repeat(Math.max(0, 5 - prevLives));
  document.getElementById('mgGridLevel').textContent = lv.name + ' (' + n + '×' + n + ')';
  document.getElementById('mgGridProg').textContent = (mg.qIdx + 1) + '/' + lv.count;
  document.getElementById('mgGridScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgGridFeedback').classList.add('hidden');

  var board = document.getElementById('mgGridBoard');
  board.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
  board.innerHTML = '';
  items.forEach(function(q, i) {
    var cell = document.createElement('div'); cell.className = 'grid-cell';
    var ans = getAnsText(q);
    if (i === wrongIdx) {
      var wrongs = getWrongTexts(q);
      if (wrongs.length) ans = wrongs[Math.floor(Math.random() * wrongs.length)];
    }
    cell.innerHTML = '<div class="gc-term">' + String(q.question || '').trim() + '</div><div class="gc-meaning">' + String(ans || '').trim() + '</div>';
    cell.onclick = function() { mgPickGrid(cell, i); };
    board.appendChild(cell);
  });
  mgStartCountdown('mgGridTimerBar', 'mgGridTimerText', 25, function() { if (!mg.answered) mgPickGrid(null, -1); });
}
function mgPickGrid(cell, i) {
  if (mg.answered) return; mg.answered = true; clearInterval(mg.timer);
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], fb = document.getElementById('mgGridFeedback'); fb.classList.remove('hidden');
  var cells = document.querySelectorAll('#mgGridBoard .grid-cell');
  if (cells[mg.grid.wrongIdx]) cells[mg.grid.wrongIdx].classList.add('correct');
  var ok = (i === mg.grid.wrongIdx);
  sessionQStats.push({ sheetName: mg.grid.q.sheetName || '', rowIndex: mg.grid.q.rowIndex || 0, correct: ok });
  if (ok) {
    mg.levelCorrect++; mg.totalScore += lv.points;
    fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b'; fb.textContent = '✅ 眼明手快！+' + lv.points + ' 分';
  } else {
    mg.allPerfect = false; mg.grid.lives--;
    if (cell) cell.classList.add('wrong');
    document.getElementById('mgGridLives').textContent = '❤️'.repeat(Math.max(0, mg.grid.lives)) + '🖤'.repeat(Math.max(0, 5 - mg.grid.lives));
    if (mg.grid.lives <= 0) {
      document.getElementById('mgGridScore').textContent = mg.totalScore + ' 分';
      setTimeout(function() { mgFinishGame('💔 生命值用盡', '挑戰結束', '止步於 ' + lv.name + '｜得分：' + mg.totalScore + ' 分'); }, 900);
      return;
    }
    fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = (i === -1 ? '⏰ 時間到！' : '❌ 找錯了！') + '剩餘 ' + mg.grid.lives + ' 條生命';
  }
  document.getElementById('mgGridScore').textContent = mg.totalScore + ' 分';
  setTimeout(function() {
    mg.qIdx++;
    if (mg.qIdx < lv.count) mgRenderGrid();
    else mgAfterLevelClear();
  }, 1050);
}

// 7. 詩句填空
function mgStartClozeLevel(idx) {
  mg.levelIdx = idx; mg.qIdx = 0; mg.levelCorrect = 0;
  mg.currentQs = getLevelQuestions(MG_UNIFIED_LEVELS[idx]);
  showView('mgClozeView'); mgRenderCloze();
}
function mgRenderCloze() {
  clearInterval(mg.timer); mg.answered = false;
  var lv = MG_UNIFIED_LEVELS[mg.levelIdx], q = mg.currentQs[mg.qIdx];
  var correct = getAnsText(q); mg.cloze = { correctAns: correct };
  document.getElementById('mgClozeLevel').textContent = lv.name;
  document.getElementById('mgClozeProg').textContent = (mg.qIdx + 1) + '/' + lv.count;
  document.getElementById('mgClozeTime').textContent = lv.time + ' 秒';
  document.getElementById('mgClozeScore').textContent = mg.totalScore + ' 分';
  document.getElementById('mgClozeCard').innerHTML = '<span class="topic-tag">' + q.passage + '</span><div>' + q.question + '<br><span class="cloze-blank" id="mgClozeBlank">？</span></div>';
  document.getElementById('mgClozeFeedback').classList.add('hidden');
  var opts = document.getElementById('mgClozeOptions'); opts.innerHTML = '';
  shuffle((q.options || []).map(function(t) { return { text: t, ok: t === correct }; })).forEach(function(opt) {
    var btn = document.createElement('button'); btn.className = 'opt-btn'; btn.style.textAlign = 'center'; btn.textContent = opt.text;
    btn.onclick = function() {
      if (mg.answered) return; mg.answered = true; clearInterval(mg.timer);
      sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: opt.ok });
      document.getElementById('mgClozeBlank').textContent = opt.text;
      document.querySelectorAll('#mgClozeOptions .opt-btn').forEach(function(b) { b.disabled = true; if (b.textContent === correct) b.classList.add('correct'); });
      var fb = document.getElementById('mgClozeFeedback'); fb.classList.remove('hidden');
      if (opt.ok) {
        mg.levelCorrect++; mg.totalScore += lv.points;
        fb.style.background = '#e3f3ec'; fb.style.color = '#1a543b'; fb.textContent = '✅ 填空正確！+' + lv.points + ' 分';
      } else {
        mg.allPerfect = false; btn.classList.add('wrong');
        fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = '❌ 填空有誤！正解：' + correct;
      }
      document.getElementById('mgClozeScore').textContent = mg.totalScore + ' 分';
      setTimeout(function() {
        mg.qIdx++;
        if (mg.qIdx < lv.count) mgRenderCloze();
        else mgAfterLevelClear();
      }, 950);
    };
    opts.appendChild(btn);
  });
  mgStartCountdown('mgClozeTimerBar', 'mgClozeTimerText', lv.time, function() {
    if (mg.answered) return; mg.answered = true; mg.allPerfect = false;
    sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: false });
    document.getElementById('mgClozeBlank').textContent = correct;
    var fb = document.getElementById('mgClozeFeedback'); fb.classList.remove('hidden'); fb.style.background = '#fdecea'; fb.style.color = 'var(--accent-dark)'; fb.textContent = '⏰ 時間到！正解：' + correct;
    setTimeout(function() {
      mg.qIdx++;
      if (mg.qIdx < lv.count) mgRenderCloze();
      else mgAfterLevelClear();
    }, 950);
  });
}