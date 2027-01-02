var appState = {
  students: [],
  questions: [],
  rewards: [],
  leaderboard: { allStats: [], dailyTop3: [], examTop3: [], minigameBest: {} },
  currentEmail: '',
  quiz: {
    mode: 'daily', level: 1, levelLabel: '', passage: '綜合題目',
    list: [], index: 0, score: 0, totalExamScore: 0,
    betAmount: 0, highestLevel: '第1關', allCorrect: true,
    timerId: null, timeLeft: 0, answered: false
  }
};
var sessionQStats = [];

try { appState.currentEmail = localStorage.getItem('dse_student_email') || ''; } catch (e) {}

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function getAnsText(q) {
  var idx = ['A', 'B', 'C', 'D'].indexOf(String(q.answer || 'A').toUpperCase());
  return (q.options && q.options[idx]) ? q.options[idx] : (q.options ? q.options[0] : '');
}
function getWrongTexts(q) {
  var ansIdx = ['A', 'B', 'C', 'D'].indexOf(String(q.answer || 'A').toUpperCase());
  return (q.options || []).filter(function(_, i) { return i !== ansIdx; });
}
function showView(id) {
  ['homeView', 'examSetupView', 'gameSetupView', 'quizView',
   'mgChoiceView', 'mgMatchView', 'mgFlipView', 'mgSpeedView',
   'mgGridView', 'mgClozeView', 'mgStageView', 'shopView', 'rewardsView'].forEach(function(v) {
    document.getElementById(v).classList.toggle('hidden', v !== id);
  });
}
function stopAllTimers() {
  clearInterval(appState.quiz.timerId);
  if (typeof mg !== 'undefined') {
    clearInterval(mg.timer);
    if (mg.flip) clearTimeout(mg.flip.mismatchTimer);
  }
}
function mgQuit() { stopAllTimers(); showView('homeView'); }

function getMyStat() {
  return (appState.leaderboard.allStats || []).find(function(s) { return s.email === appState.currentEmail; }) || null;
}
function getMyAvailableSilver() {
  var stat = getMyStat();
  return stat ? Math.max(0, Number(stat.availableSilver) || 0) : 0;
}

function matchPassage(qPassage, target) {
  if (target === '綜合題目') return true;
  var safeP = String(qPassage || '');
  var clean = target.replace(/[《》·]/g, '').replace(/詩三首|詞三首/g, '');
  return safeP.indexOf(target) !== -1 || (clean.length >= 2 && safeP.indexOf(clean) !== -1);
}

function isComparisonQuestion(q) {
  if (q.isComparison === true || String(q.isComparison).toLowerCase() === 'true') return true;
  var p = String(q.passage || ''), text = String(q.question || ''), type = String(q.type || '');
  if (/比較|異同/.test(type)) return true;
  if (/、/.test(p) || (p.match(/《/g) || []).length >= 2) return true;
  if (/兩文|兩篇|比較.*異同|綜合兩/.test(text)) return true;
  return false;
}

function bindEvents() {
  document.getElementById('studentSelect').addEventListener('change', function(e) {
    appState.currentEmail = e.target.value;
    try { localStorage.setItem('dse_student_email', appState.currentEmail); } catch (err) {}
    renderUserStats();
  });
  document.getElementById('btnOpenGame').addEventListener('click', function() { showView('gameSetupView'); });
  document.getElementById('btnOpenShop').addEventListener('click', openShopView);
  document.getElementById('btnOpenRewards').addEventListener('click', openRewardsView);
  document.getElementById('btnStartDaily').addEventListener('click', startDailyQuiz);
  document.getElementById('btnOpenExam').addEventListener('click', openExamSetup);
  document.getElementById('btnStartExam').addEventListener('click', function() {
    var passage = document.getElementById('examPassageSelect').value;
    var avail = getMyAvailableSilver();
    var rawBet = Number(document.getElementById('examBetInput').value) || 0;
    if (rawBet < 0) rawBet = 0;
    if (rawBet > avail) { alert('押注分數不能超過你目前的可用文銀（' + avail + ' 分）！'); return; }
    sessionQStats = [];
    appState.quiz.betAmount = Math.floor(rawBet);
    appState.quiz.totalExamScore = 0;
    appState.quiz.allCorrect = true;
    appState.quiz.highestLevel = '第1關';
    startExamLevel(1, passage);
  });
  document.getElementById('btnExamBack').addEventListener('click', function() { showView('homeView'); });
  document.getElementById('btnGameBack').addEventListener('click', function() { showView('homeView'); });
  document.getElementById('btnStartGame').addEventListener('click', startMiniGame);
  document.getElementById('btnPassageAll').addEventListener('click', function() { toggleAllPills('passagePills', true); });
  document.getElementById('btnPassageClear').addEventListener('click', function() { toggleAllPills('passagePills', false); });
  document.getElementById('btnTypeAll').addEventListener('click', function() { toggleAllPills('typePills', true); });
  document.getElementById('btnTypeClear').addEventListener('click', function() { toggleAllPills('typePills', false); });
  document.getElementById('nextBtn').addEventListener('click', nextQuestion);
  document.getElementById('btnQuitQuiz').addEventListener('click', function() { stopAllTimers(); showView('homeView'); });

  document.querySelectorAll('#modeGrid .mode-card').forEach(function(card) {
    card.addEventListener('click', function() {
      selectedMgMode = card.getAttribute('data-mode');
      document.querySelectorAll('#modeGrid .mode-card').forEach(function(c) { c.classList.remove('active'); });
      card.classList.add('active');
      document.getElementById('mgRulesBox').innerHTML = MG_RULES_HTML[selectedMgMode] || '';
    });
  });
  document.getElementById('mgRulesBox').innerHTML = MG_RULES_HTML[selectedMgMode];
  var randBtn = document.getElementById('btnRandomGame');
  if (randBtn) randBtn.addEventListener('click', randomizeMiniGameSetup);
}

function populateStandardPassages() {
  var dailySel = document.getElementById('dailyPassageSelect');
  var examSel = document.getElementById('examPassageSelect');
  dailySel.innerHTML = '<option value="綜合題目">綜合題目 (Default)</option>';
  examSel.innerHTML = '<option value="綜合題目">綜合題目</option>';
  var pWrap = document.getElementById('passagePills');
  pWrap.innerHTML = '';

  STANDARD_PASSAGES.forEach(function(p) {
    var o1 = document.createElement('option'); o1.value = p; o1.textContent = p; dailySel.appendChild(o1);
    var o2 = document.createElement('option'); o2.value = p; o2.textContent = p; examSel.appendChild(o2);
    var btn = document.createElement('button');
    btn.className = 'pill active'; btn.textContent = p;
    btn.addEventListener('click', function() { btn.classList.toggle('active'); });
    pWrap.appendChild(btn);
  });
}

function toggleAllPills(containerId, active) {
  document.querySelectorAll('#' + containerId + ' .pill').forEach(function(p) { p.classList.toggle('active', active); });
}

function syncWithGoogleSheet() {
  var statusEl = document.getElementById('syncStatus');
  statusEl.textContent = '正在從 Google Sheet 同步最新資料...';
  fetch(GAS_API_URL, { method: 'GET', cache: 'no-store' })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.status === 'success') {
        appState.students = data.students || [];
        appState.questions = data.questions || [];
        appState.rewards = data.rewards || [];
        appState.leaderboard = data.leaderboard || { allStats: [], dailyTop3: [], examTop3: [] };
        populateStudentsAndTypes();
        renderLeaderboardAndMarquee();
        renderUserStats();
        statusEl.textContent = '同步完成：' + new Date().toLocaleTimeString('zh-HK');
      } else {
        statusEl.textContent = '同步失敗：' + (data.message || '未知錯誤');
      }
    })
    .catch(function(err) { statusEl.textContent = '無法連線至 Google Sheet API（' + err.message + '）'; });
}

function populateStudentsAndTypes() {
  var stuSel = document.getElementById('studentSelect');
  stuSel.innerHTML = '<option value="">-- 請選取你的學校電郵 --</option>';
  appState.students.forEach(function(s) {
    var opt = document.createElement('option');
    opt.value = s.email; opt.textContent = s.chiName + ' (' + s.className + ') - ' + s.email;
    if (s.email === appState.currentEmail) opt.selected = true;
    stuSel.appendChild(opt);
  });

  var typeList = [];
  appState.questions.forEach(function(q) {
    if (q.type && !/raw[_\s]*data/i.test(q.type) && typeList.indexOf(q.type) === -1) typeList.push(q.type);
  });
  var tWrap = document.getElementById('typePills');
  tWrap.innerHTML = '';
  typeList.forEach(function(t) {
    var btn = document.createElement('button');
    btn.className = 'pill active'; btn.textContent = t;
    btn.addEventListener('click', function() { btn.classList.toggle('active'); });
    tWrap.appendChild(btn);
  });
}

function renderUserStats() {
  var stat = getMyStat();
  document.getElementById('streakDays').textContent = stat ? stat.streakDays : 0;
  document.getElementById('myLoginScore').textContent = stat ? stat.dailyLoginScore : 0;
  document.getElementById('myDailyScore').textContent = stat ? stat.dailyQuizScore : 0;
  document.getElementById('myExamScore').textContent = stat ? stat.examScore : 0;
  var lmEl = document.getElementById('lbMonthTag');
  if (lmEl && appState.leaderboard.month) lmEl.textContent = '（' + appState.leaderboard.month + '・每月 1 日重置）';
  if (stat && stat.avatar) curAvatar = stat.avatar;
  var tier = getMyRankTier(stat);
  var avEl = document.getElementById('homeAvatarMini');
  var rbEl = document.getElementById('homeRankBadge');
  var silEl = document.getElementById('homeAvailSilver');
  if (avEl) avEl.innerHTML = buildAvatarSvg(curAvatar);
  if (rbEl) rbEl.textContent = 'Lv.' + tier.level + ' ' + tier.title;
  if (silEl) silEl.textContent = stat ? (stat.availableSilver || 0) : 0;

  var barFill = document.getElementById('homeRankBarFill');
  var nextTxt = document.getElementById('homeRankNextText');
  if (barFill && nextTxt) {
    var earned = stat ? (Number(stat.totalEarnedAllTime) || 0) : 0;
    var ownedCount = (stat && stat.avatar && Array.isArray(stat.avatar.owned)) ? stat.avatar.owned.length : 0;
    var nextT = RANK_TIERS.find(function(r) { return r.level === tier.level + 1; }) || null;
    if (nextT) {
      var pct = Math.min(100, Math.round((earned / nextT.minScore) * 100));
      barFill.style.width = pct + '%';
      nextTxt.textContent = '下一階 ' + nextT.title + '：' + earned + ' / ' + nextT.minScore + ' 分' + (nextT.minItems > 0 ? ('（造型 ' + ownedCount + '/' + nextT.minItems + '）') : '');
    } else {
      barFill.style.width = '100%';
      nextTxt.textContent = '👑 已登頂狀元！';
    }
  }
}

function renderLeaderboardAndMarquee() {
  var dTop3 = appState.leaderboard.dailyTop3 || [];
  var eTop3 = appState.leaderboard.examTop3 || [];
  document.getElementById('dailyLbList').innerHTML = [0,1,2].map(function(i) {
    var it = dTop3[i]; return '<li><span>' + (i+1) + '. ' + (it ? it.chiName : '—') + '</span><strong>' + (it ? it.dailyTotal : '') + '</strong></li>';
  }).join('');
  document.getElementById('examLbList').innerHTML = [0,1,2].map(function(i) {
    var it = eTop3[i]; return '<li><span>' + (i+1) + '. ' + (it ? it.chiName : '—') + '</span><strong>' + (it ? it.examScore : '') + '</strong></li>';
  }).join('');
  var dT = dTop3[0] ? (dTop3[0].chiName + ' (' + dTop3[0].dailyTotal + '分)') : '從缺';
  var eT = eTop3[0] ? (eTop3[0].chiName + ' (' + eTop3[0].examScore + '分)') : '從缺';
  document.getElementById('marqueeText').textContent = '🏆 每日快測榜首 Top 1：' + dT + '　｜　👑 計分測驗榜首 Top 1：' + eT + '　｜　連續參加每日快測最高享 5 倍加乘（綜合滿分 500 分）！';

  var mgBest = appState.leaderboard.minigameBest || {};
  var mgGrid = document.getElementById('mgLbGrid');
  if (mgGrid) {
    mgGrid.innerHTML = Object.keys(MG_GAME_TITLES).map(function(code) {
      var item = mgBest[code];
      return '<div style="background:#fff; border:1px solid var(--border); border-radius:8px; padding:10px 12px; display:flex; flex-direction:column; gap:4px;">'
        + '<div style="font-size:0.9rem; font-weight:bold;">' + MG_GAME_TITLES[code] + '</div>'
        + '<div style="display:flex; justify-content:space-between; font-size:0.85rem; color:var(--muted);">'
        + '<span>' + (item ? item.chiName : '從缺') + '</span><strong style="color:var(--accent);">' + (item ? (item.score + ' 分') : '—') + '</strong>'
        + '</div></div>';
    }).join('');
  }
}

function openExamSetup() {
  if (!appState.currentEmail) { alert('請先在首頁左上角選取你的學校電郵！'); return; }
  var avail = getMyAvailableSilver();
  document.getElementById('examAvailScore').textContent = avail;
  var betEl = document.getElementById('examBetInput');
  betEl.max = avail; betEl.value = 0;
  showView('examSetupView');
}

function startDailyQuiz() {
  if (!appState.currentEmail) { alert('請先在首頁左上角選取你的學校電郵！'); return; }
  var st = getMyStat();
  if (st && st.dailyDoneToday) {
    alert('你今天已經完成過「每日快測」囉！明天再來繼續累積連續天數吧。');
    return;
  }
  sessionQStats = [];
  var passage = document.getElementById('dailyPassageSelect').value;
  var pool = appState.questions.filter(function(q) { return matchPassage(q.passage, passage); });
  if (!pool.length) pool = appState.questions.slice();
  if (!pool.length) { alert('題目庫暫時沒有題目。'); return; }
  pool = shuffle(pool);
  appState.quiz = {
    mode: 'daily', level: 0, levelLabel: '', passage: passage,
    list: pool.slice(0, Math.min(5, pool.length)), index: 0, score: 0,
    totalExamScore: 0, betAmount: 0, highestLevel: '', allCorrect: true,
    timerId: null, timeLeft: 0, answered: false
  };
  document.getElementById('quizModeTitle').textContent = '每日快測（5 題｜每題 10 分，結算乘以篇章與連續天數倍率）';
  document.getElementById('quizScoreTag').textContent = '得分：0';
  document.getElementById('quizTimer').classList.add('hidden');
  showView('quizView'); renderQuestion();
}

function startExamLevel(level, passage) {
  var cfg = EXAM_LEVEL_CONFIG[level];
  var targetPassages = (passage === '綜合題目') ? STANDARD_PASSAGES.slice() : [passage];
  if (cfg.maxPassages < 16 && targetPassages.length > cfg.maxPassages) {
    targetPassages = shuffle(targetPassages).slice(0, cfg.maxPassages);
  }
  var pool = appState.questions.filter(function(q) {
    var compOk = (level === 5) ? isComparisonQuestion(q) : !isComparisonQuestion(q);
    return compOk && targetPassages.some(function(p) { return matchPassage(q.passage, p); });
  });
  if (!pool.length) pool = appState.questions.filter(function(q) { return level === 5 ? isComparisonQuestion(q) : !isComparisonQuestion(q); });
  if (!pool.length) pool = appState.questions.slice();
  pool = shuffle(pool);
  appState.quiz.mode = 'exam'; appState.quiz.level = level; appState.quiz.levelLabel = cfg.label; appState.quiz.highestLevel = cfg.label;
  appState.quiz.passage = passage; appState.quiz.list = pool.slice(0, Math.min(cfg.count, pool.length)); appState.quiz.index = 0; appState.quiz.score = 0;
  document.getElementById('quizModeTitle').textContent = '計分測驗 - ' + cfg.label + '（每題 ' + cfg.pointsPerQ + ' 分）';
  document.getElementById('quizScoreTag').textContent = '累積總分：' + appState.quiz.totalExamScore;
  document.getElementById('quizTimer').classList.remove('hidden');
  showView('quizView'); renderQuestion();
}

function renderQuestion() {
  clearInterval(appState.quiz.timerId);
  appState.quiz.answered = false;
  var q = appState.quiz.list[appState.quiz.index];
  document.getElementById('quizProgress').textContent = (appState.quiz.index + 1) + ' / ' + appState.quiz.list.length;
  document.getElementById('quizPassageTag').textContent = '【' + q.passage + '】' + q.type + ' (Lv.' + q.difficulty + ')';
  document.getElementById('quizQuestionText').textContent = q.question;
  document.getElementById('quizFeedback').textContent = '';
  document.getElementById('nextBtn').classList.add('hidden');
  var optsDiv = document.getElementById('quizOptions'); optsDiv.innerHTML = '';
  var letters = ['A', 'B', 'C', 'D'];
  (q.options || []).forEach(function(optText, i) {
    var btn = document.createElement('button'); btn.className = 'opt-btn'; btn.textContent = letters[i] + '. ' + optText;
    btn.addEventListener('click', function() { selectAnswer(letters[i], btn, q); });
    optsDiv.appendChild(btn);
  });
  if (appState.quiz.mode === 'exam') {
    var cfg = EXAM_LEVEL_CONFIG[appState.quiz.level];
    appState.quiz.timeLeft = cfg.timePerQ;
    var tEl = document.getElementById('quizTimer'); tEl.classList.remove('hidden', 'urgent'); tEl.textContent = '剩餘：' + appState.quiz.timeLeft + ' 秒';
    appState.quiz.timerId = setInterval(function() {
      appState.quiz.timeLeft--; tEl.textContent = '剩餘：' + appState.quiz.timeLeft + ' 秒';
      if (appState.quiz.timeLeft <= 5) tEl.classList.add('urgent');
      if (appState.quiz.timeLeft <= 0) {
        clearInterval(appState.quiz.timerId);
        if (!appState.quiz.answered) {
          appState.quiz.answered = true; appState.quiz.allCorrect = false;
          sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: false });
          document.querySelectorAll('#quizOptions .opt-btn').forEach(function(b) { b.disabled = true; });
          document.getElementById('quizFeedback').textContent = '⏰ 時間到！正確答案是 ' + q.answer + '。';
          document.getElementById('nextBtn').classList.remove('hidden');
        }
      }
    }, 1000);
  }
}

function selectAnswer(choice, btn, q) {
  if (appState.quiz.answered) return;
  appState.quiz.answered = true; clearInterval(appState.quiz.timerId);
  document.querySelectorAll('#quizOptions .opt-btn').forEach(function(b) { b.disabled = true; });
  var isOk = (choice === q.answer);
  sessionQStats.push({ sheetName: q.sheetName || '', rowIndex: q.rowIndex || 0, correct: isOk });
  if (isOk) {
    btn.classList.add('correct');
    var perQ = appState.quiz.mode === 'daily' ? 10 : EXAM_LEVEL_CONFIG[appState.quiz.level].pointsPerQ;
    if (appState.quiz.mode === 'exam') appState.quiz.totalExamScore += perQ;
    appState.quiz.score += perQ;
    document.getElementById('quizScoreTag').textContent = appState.quiz.mode === 'exam' ? ('累積總分：' + appState.quiz.totalExamScore) : ('得分：' + appState.quiz.score);
    document.getElementById('quizFeedback').textContent = '✅ 答對了！+' + perQ + ' 分';
  } else {
    btn.classList.add('wrong'); appState.quiz.allCorrect = false;
    document.getElementById('quizFeedback').textContent = '❌ 正確答案是 ' + q.answer + '。';
  }
  document.getElementById('nextBtn').classList.remove('hidden');
}

function calcBetDelta(bet, reachedLevel, allCorrect) {
  if (bet <= 0) return 0;
  if (allCorrect && reachedLevel >= 5) return Math.round(bet * 10);
  if (reachedLevel >= 5) return Math.round(bet * 2);
  if (reachedLevel === 4) return Math.round(bet * 1.5);
  if (reachedLevel === 3) return Math.round(bet * 1);
  if (reachedLevel === 2) return -Math.round(bet * 0.5);
  return -bet;
}

function nextQuestion() {
  appState.quiz.index++;
  if (appState.quiz.index < appState.quiz.list.length) { renderQuestion(); return; }
  clearInterval(appState.quiz.timerId);
  if (appState.quiz.mode === 'daily') {
    var passageMult = (appState.quiz.passage === '綜合題目') ? 2 : 1;
    submitScoreToSheet('daily', appState.quiz.score, appState.quiz.passage, '', passageMult);
    return;
  }

  var lv = appState.quiz.level, cfg = EXAM_LEVEL_CONFIG[lv], bet = Number(appState.quiz.betAmount) || 0;
  if (lv <= 3) {
    if (appState.quiz.score >= cfg.passScore) {
      alert('🎉 恭喜通過' + cfg.label + '！\n本關得分：' + appState.quiz.score + '\n累積總分：' + appState.quiz.totalExamScore + '\n即將進入第 ' + (lv + 1) + ' 關！');
      startExamLevel(lv + 1, appState.quiz.passage);
    } else {
      var bDelta = calcBetDelta(bet, lv, false);
      var finalScore = appState.quiz.totalExamScore + bDelta;
      alert('止步於' + cfg.label + '。\n答題得分：' + appState.quiz.totalExamScore + (bet > 0 ? ('\n🎲 押注結算：' + (bDelta >= 0 ? '+' : '') + bDelta) : '') + '\n最終結算：' + finalScore + ' 分');
      submitScoreToSheet('exam', finalScore, appState.quiz.passage, appState.quiz.highestLevel);
    }
  } else if (lv === 4) {
    if (appState.quiz.totalExamScore >= 320 && confirm('🏆 恭喜完成第 4 關！總分達到 ' + appState.quiz.totalExamScore + ' 分！\n是否立即進入「終極比較題（1 題 15 秒・280 分）」？')) {
      startExamLevel(5, appState.quiz.passage);
    } else {
      var bDelta4 = calcBetDelta(bet, 4, false);
      var finalScore4 = appState.quiz.totalExamScore + bDelta4;
      alert('已完成全部 4 關！\n最終結算：' + finalScore4 + ' 分');
      submitScoreToSheet('exam', finalScore4, appState.quiz.passage, '第4關');
    }
  } else {
    var bDelta5 = calcBetDelta(bet, 5, appState.quiz.allCorrect);
    var finalScore5 = appState.quiz.totalExamScore + bDelta5;
    alert('🎉 終極比較題完成！\n答題得分：' + appState.quiz.totalExamScore + (bet > 0 ? ('\n🎲 押注結算：' + (bDelta5 >= 0 ? '+' : '') + bDelta5) : '') + '\n最終結算：' + finalScore5 + ' 分');
    submitScoreToSheet('exam', finalScore5, appState.quiz.passage, '終極比較題');
  }
}

function submitScoreToSheet(mode, score, passage, levelLabel, passageMult) {
  var stu = appState.students.find(function(s) { return s.email === appState.currentEmail; });
  document.getElementById('quizFeedback').textContent = '正在將成績同步至 Google Sheet...';
  var payload = {
    email: appState.currentEmail,
    chiName: stu ? stu.chiName : appState.currentEmail,
    mode: mode,
    passage: passage,
    level: levelLabel,
    questionStats: sessionQStats
  };
  if (mode === 'daily') {
    payload.baseScore = score;
    payload.passageMult = passageMult || 1;
  } else {
    payload.score = score;
  }
  fetch(GAS_API_URL, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  })
  .then(function(r) { return r.json(); })
  .then(function(res) {
    sessionQStats = [];
    if (res.status === 'success') {
      appState.leaderboard = res.leaderboard;
      renderLeaderboardAndMarquee(); renderUserStats();
      if (mode === 'daily') {
        alert(res.alreadyDoneToday ? '今天已經登記過每日快測成績囉！' : ('每日快測完成！\n答題基礎分：' + score + ' / 50\n連續天數：' + res.streakDays + ' 天\n加乘後總分：+' + res.finalScore + ' 分'));
      }
    } else { alert('寫入成績失敗：' + res.message); }
    showView('homeView');
  }).catch(function() { alert('無法連線至 Google Sheet 寫入成績。'); showView('homeView'); });
}

window.addEventListener('DOMContentLoaded', function() {
  bindEvents();
  populateStandardPassages();
  syncWithGoogleSheet();
});
