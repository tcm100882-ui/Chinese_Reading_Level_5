// ====== 七大獨立小遊戲核心邏輯 ======
let questionBank = {};
let clozeBank = {};
let studentList = [];
let selectedMode = "exam";
let isMuted = false;
let audioCtx = null;

let state = {
  email: "", className: "", studentId: "", studentName: "",
  topicLabel: "", mode: "exam", selectedTopics: [],
  pool: [], poolCursor: 0,
  levelIdx: 0, qIdxInLevel: 0, currentLevelQuestions: [],
  levelCorrect: 0, levelScores: [0, 0, 0, 0],
  totalCorrect: 0, totalScore: 0,
  streakCount: 0, maxStreak: 0,
  highestTitle: "落第生", levelReached: "第一關", status: "未達標",
  wrongItems: [], timer: null, answered: false
};

let matchState = { levelIdx: 0, pairs: [], selectedLeft: null, matchedCount: 0, lives: MAX_LIVES, locked: false };
let flipState = { levelIdx: 0, cards: [], flipped: [], matchedPairs: 0, moves: 0, totalPairs: 3, lives: MAX_LIVES, lock: false, gameOverPending: false, mismatchTimer: null, mismatchCountdown: null };
let speedState = { isTrue: true, shownMeaning: "", correctMeaning: "", qObj: null };
let gridState = { wrongIndex: 0, cells: [], timer: null, answered: false };
let clozeState = { qObj: null, correctText: "", answered: false, timer: null };

function renderHearts(lives) {
  return "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, MAX_LIVES - lives));
}

function playTone(freq, duration, type = "sine") {
  if (isMuted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.11, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleMute() {
  isMuted = !isMuted;
  document.getElementById("muteBtn").textContent = isMuted ? "🔇 音效：關" : "🔊 音效：開";
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.getElementById("homeBtn").style.display = (id === "startScreen") ? "none" : "inline-block";
}

function getShortTerm(item) {
  if (item.term) return item.term;
  const m = item.q.match(/「([^」]+)」中「([^」]+)」/);
  return m ? `「${m[1]}」${m[2]}` : item.q.slice(0, 10);
}

function buildLevelPool(levelIdx, minNeeded = 1) {
  const lv = NEW_MODE_LEVELS[levelIdx];
  const availableTopics = state.selectedTopics.length > 0 ? state.selectedTopics : Object.keys(questionBank);
  const chosenTopics = shuffle(availableTopics).slice(0, Math.min(lv.topicCount, availableTopics.length));
  let pool = [];
  chosenTopics.forEach(t => (questionBank[t] || []).forEach(item => pool.push(Object.assign({ topic: t }, item))));
  if (pool.length === 0) pool = state.pool.slice();
  let expanded = shuffle(pool);
  while (expanded.length < minNeeded) expanded = expanded.concat(shuffle(pool));
  return { pool: expanded, scopeText: `${chosenTopics.length} 篇` };
}

function buildClozeLevelPool(levelIdx, minNeeded = 1) {
  const lv = NEW_MODE_LEVELS[levelIdx];
  const clozeTopics = Object.keys(clozeBank);
  if (clozeTopics.length > 0) {
    let matchedTopics = clozeTopics.filter(ct => state.selectedTopics.some(st => ct === st || ct.includes(st) || st.includes(ct)));
    if (matchedTopics.length === 0) matchedTopics = clozeTopics;
    const chosenTopics = shuffle(matchedTopics).slice(0, Math.min(lv.topicCount, matchedTopics.length));
    let pool = [];
    chosenTopics.forEach(t => (clozeBank[t] || []).forEach(item => pool.push(Object.assign({ topic: t }, item))));
    if (pool.length > 0) {
      let expanded = shuffle(pool);
      while (expanded.length < minNeeded) expanded = expanded.concat(shuffle(pool));
      return { pool: expanded, scopeText: `${chosenTopics.length} 篇`, isDedicated: true };
    }
  }
  return Object.assign({ isDedicated: false }, buildLevelPool(levelIdx, minNeeded));
}

function startCountdownBar(barId, textId, seconds, onTimeout) {
  clearInterval(state.timer);
  const bar = document.getElementById(barId);
  const txt = document.getElementById(textId);
  bar.style.width = "100%";
  bar.style.backgroundColor = "var(--jade)";
  const startTime = Date.now();
  const limitMs = seconds * 1000;
  state.timer = setInterval(() => {
    const remain = Math.max(0, limitMs - (Date.now() - startTime));
    const pct = (remain / limitMs) * 100;
    bar.style.width = pct + "%";
    txt.textContent = `剩餘 ${(remain / 1000).toFixed(1)} 秒`;
    if (pct < 30) bar.style.backgroundColor = "var(--red)";
    else if (pct < 60) bar.style.backgroundColor = "var(--gold)";
    if (remain <= 0) { clearInterval(state.timer); onTimeout(); }
  }, 100);
}

// 1. 科舉闖關 & 6. 連擊擂台
function prepareLevel(idx) {
  state.levelIdx = idx; state.qIdxInLevel = 0; state.levelCorrect = 0;
  state.levelReached = LEVELS[idx].name;
  const qs = [];
  for (let i = 0; i < LEVELS[idx].count; i++) {
    if (state.poolCursor >= state.pool.length) { state.pool = shuffle(state.pool); state.poolCursor = 0; }
    qs.push(state.pool[state.poolCursor++]);
  }
  state.currentLevelQuestions = qs;
  renderQuestion();
}

function prepareStreakLevel(idx) {
  state.levelIdx = idx; state.qIdxInLevel = 0; state.levelCorrect = 0;
  const lv = NEW_MODE_LEVELS[idx];
  state.levelReached = `連擊擂台・${lv.name}`;
  const built = buildLevelPool(idx, lv.count);
  state.currentLevelQuestions = built.pool.slice(0, lv.count);
  state.currentScopeText = built.scopeText;
  renderQuestion();
}

function renderQuestion() {
  clearInterval(state.timer); state.answered = false;
  const isStreak = state.mode === "streak";
  const lv = isStreak ? NEW_MODE_LEVELS[state.levelIdx] : LEVELS[state.levelIdx];
  const qObj = state.currentLevelQuestions[state.qIdxInLevel];

  document.getElementById("hudLevel").textContent = isStreak ? `${lv.name} (${state.currentScopeText})` : `${lv.name}・${lv.rank}`;
  document.getElementById("hudProgress").textContent = isStreak ? `${state.qIdxInLevel + 1}/${lv.count}｜連勝:${state.streakCount}` : `${state.qIdxInLevel + 1}/${lv.count} (達標:${lv.pass})`;
  document.getElementById("hudScore").textContent = `${state.totalScore} 分`;
  document.getElementById("questionText").innerHTML = `<span class="topic-tag">${qObj.topic || ""}</span><div>${qObj.q}</div>`;
  document.getElementById("feedbackBar").style.display = "none";

  const labels = ["A", "B", "C", "D"];
  const grid = document.getElementById("optionsGrid");
  grid.innerHTML = "";
  shuffle(qObj.options.map((text, idx) => ({ text, isCorrect: idx === qObj.ans }))).forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = `${labels[i]}. ${opt.text}`;
    btn.onclick = () => selectAnswer(btn, opt.isCorrect, qObj.q, qObj.options[qObj.ans]);
    grid.appendChild(btn);
  });
  startCountdownBar("timerBar", "timerText", lv.time, () => { if (!state.answered) handleTimeout(qObj.q, qObj.options[qObj.ans]); });
}

function disableOptions(correctText) {
  document.querySelectorAll(".option-btn").forEach(b => {
    b.disabled = true;
    if (b.textContent.includes(correctText)) b.classList.add("correct");
  });
}

function selectAnswer(btn, isCorrect, qText, correctText) {
  if (state.answered) return;
  state.answered = true; clearInterval(state.timer);
  const isStreak = state.mode === "streak";
  const lv = isStreak ? NEW_MODE_LEVELS[state.levelIdx] : LEVELS[state.levelIdx];
  const fb = document.getElementById("feedbackBar");
  fb.style.display = "block"; disableOptions(correctText);

  if (isCorrect) {
    btn.classList.add("correct"); playTone(660, 0.12);
    state.levelCorrect++; state.totalCorrect++; state.streakCount++;
    if (state.streakCount > state.maxStreak) state.maxStreak = state.streakCount;
    state.levelScores[state.levelIdx] += lv.points; state.totalScore += lv.points;
    fb.style.background = "#e3f3ec"; fb.style.color = "#1a543b";
    fb.textContent = isStreak ? `✅ 答對！+${lv.points} 分（連勝 ${state.streakCount}）` : `✅ 答對！+${lv.points} 分`;
  } else {
    btn.classList.add("wrong"); playTone(220, 0.25, "triangle");
    state.streakCount = 0; state.wrongItems.push({ q: qText, a: correctText, reason: "答錯" });
    fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
    fb.textContent = `❌ 答錯，正確語譯：${correctText}`;
  }
  document.getElementById("hudScore").textContent = `${state.totalScore} 分`;
  setTimeout(nextStep, 1000);
}

function handleTimeout(qText, correctText) {
  state.answered = true; playTone(180, 0.3, "sawtooth");
  state.streakCount = 0; disableOptions(correctText);
  state.wrongItems.push({ q: qText, a: correctText, reason: "超時" });
  const fb = document.getElementById("feedbackBar");
  fb.style.display = "block"; fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
  fb.textContent = `⏰ 時間到！正確語譯：${correctText}`;
  setTimeout(nextStep, 1100);
}

function nextStep() {
  const isStreak = state.mode === "streak";
  const lv = isStreak ? NEW_MODE_LEVELS[state.levelIdx] : LEVELS[state.levelIdx];
  state.qIdxInLevel++;
  if (state.qIdxInLevel < lv.count) { renderQuestion(); return; }
  if (isStreak) {
    state.highestTitle = `連勝${lv.passTitle}`;
    if (state.levelIdx === NEW_MODE_LEVELS.length - 1) { state.status = `已完成(最高連勝${state.maxStreak})`; finishGame(); return; }
    const nextLv = NEW_MODE_LEVELS[state.levelIdx + 1];
    document.getElementById("stageBadge").textContent = `🎉 完成連擊擂台${lv.name}！`;
    document.getElementById("stageTitle").textContent = `最高連勝紀錄：${state.maxStreak} 題`;
    document.getElementById("stageDesc").innerHTML = `本級答對 <strong>${state.levelCorrect}/${lv.count}</strong> 題。下一級：<strong>${nextLv.name}</strong>`;
    document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
    document.getElementById("stageNextBtn").onclick = () => { prepareStreakLevel(state.levelIdx + 1); showScreen("gameScreen"); };
    showScreen("stageScreen"); return;
  }
  if (state.levelCorrect >= lv.pass) {
    state.highestTitle = lv.passTitle;
    if (state.levelIdx === LEVELS.length - 1) { state.status = "已完成"; finishGame(); return; }
    document.getElementById("stageBadge").textContent = `🎉 通過${lv.name}！`;
    document.getElementById("stageTitle").textContent = `榮獲「${lv.passTitle}」`;
    document.getElementById("stageDesc").innerHTML = `本關答對 <strong>${state.levelCorrect}/${lv.count}</strong> 題。下一關：<strong>${LEVELS[state.levelIdx + 1].name}</strong>`;
    document.getElementById("stageNextBtn").textContent = "進入下一關";
    document.getElementById("stageNextBtn").onclick = () => { prepareLevel(state.levelIdx + 1); showScreen("gameScreen"); };
    showScreen("stageScreen");
  } else { state.status = "未達標"; finishGame(); }
}

// 4. 限時疾答
function prepareSpeedLevel(idx) {
  state.levelIdx = idx; state.qIdxInLevel = 0; state.levelCorrect = 0;
  const lv = NEW_MODE_LEVELS[idx];
  state.levelReached = `限時疾答・${lv.name}`;
  const built = buildLevelPool(idx, lv.count);
  state.currentLevelQuestions = built.pool.slice(0, lv.count);
  state.currentScopeText = built.scopeText;
  showScreen("speedScreen"); renderSpeedQuestion();
}

function renderSpeedQuestion() {
  clearInterval(state.timer); state.answered = false;
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const qObj = state.currentLevelQuestions[state.qIdxInLevel];
  const correctMeaning = qObj.options[qObj.ans];
  const wrongChoices = qObj.options.filter((_, idx) => idx !== qObj.ans);
  const isTrue = Math.random() < 0.5;
  const shownMeaning = isTrue ? correctMeaning : wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
  speedState = { isTrue, shownMeaning, correctMeaning, qObj };
  document.getElementById("speedLevel").textContent = lv.name;
  document.getElementById("speedProgress").textContent = `${state.qIdxInLevel + 1}/${lv.count}`;
  document.getElementById("speedScope").textContent = state.currentScopeText;
  document.getElementById("speedScore").textContent = `${state.totalScore} 分`;
  document.getElementById("speedCard").innerHTML = `<span class="topic-tag">${qObj.topic || ""}</span><div style="font-size:19px;">${getShortTerm(qObj)}</div><div style="font-size:16px; color:var(--jade);">＝「${shownMeaning}」？</div>`;
  document.getElementById("speedFeedback").style.display = "none";
  document.getElementById("speedTrueBtn").disabled = false;
  document.getElementById("speedFalseBtn").disabled = false;
  startCountdownBar("speedTimerBar", "speedTimerText", lv.time, () => { if (!state.answered) answerSpeed(null, true); });
}

function answerSpeed(userChoice, isTimeout = false) {
  if (state.answered) return;
  state.answered = true; clearInterval(state.timer);
  document.getElementById("speedTrueBtn").disabled = true;
  document.getElementById("speedFalseBtn").disabled = true;
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const fb = document.getElementById("speedFeedback");
  fb.style.display = "block";
  if (!isTimeout && userChoice === speedState.isTrue) {
    playTone(660, 0.12); state.levelCorrect++; state.totalCorrect++;
    state.levelScores[state.levelIdx] += lv.points; state.totalScore += lv.points;
    fb.style.background = "#e3f3ec"; fb.style.color = "#1a543b"; fb.textContent = `✅ 判斷正確！+${lv.points} 分`;
  } else {
    playTone(220, 0.25, "triangle");
    state.wrongItems.push({ q: `${getShortTerm(speedState.qObj)}＝「${speedState.shownMeaning}」`, a: speedState.correctMeaning, reason: isTimeout ? "超時" : "判斷錯誤" });
    fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
    fb.textContent = isTimeout ? `⏰ 時間到！正解：${speedState.correctMeaning}` : `❌ 判斷錯誤！正解：${speedState.correctMeaning}`;
  }
  document.getElementById("speedScore").textContent = `${state.totalScore} 分`;
  setTimeout(() => {
    state.qIdxInLevel++;
    if (state.qIdxInLevel < lv.count) { renderSpeedQuestion(); return; }
    state.highestTitle = `疾答${lv.passTitle}`;
    if (state.levelIdx === NEW_MODE_LEVELS.length - 1) { state.status = "已完成"; finishGame(); return; }
    const nextLv = NEW_MODE_LEVELS[state.levelIdx + 1];
    document.getElementById("stageBadge").textContent = `🎉 完成限時疾答${lv.name}！`;
    document.getElementById("stageTitle").textContent = `榮獲「疾答${lv.passTitle}」`;
    document.getElementById("stageDesc").innerHTML = `下一級：<strong>${nextLv.name}</strong>`;
    document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
    document.getElementById("stageNextBtn").onclick = () => prepareSpeedLevel(state.levelIdx + 1);
    showScreen("stageScreen");
  }, 950);
}

// 5. 詞海尋蹤
function prepareGridLevel(idx) {
  state.levelIdx = idx; state.qIdxInLevel = 0; state.levelCorrect = 0;
  const lv = NEW_MODE_LEVELS[idx];
  state.levelReached = `詞海尋蹤・${lv.name}`;
  const built = buildLevelPool(idx, lv.gridSize * lv.gridSize);
  state.currentLevelQuestions = built.pool; state.currentScopeText = built.scopeText;
  showScreen("gridScreen"); renderGridQuestion();
}

function renderGridQuestion() {
  clearInterval(state.timer); state.answered = false;
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const n = lv.gridSize, totalCells = n * n;
  const items = shuffle(state.currentLevelQuestions).slice(0, totalCells);
  const wrongIdx = Math.floor(Math.random() * totalCells);
  gridState.wrongIndex = wrongIdx;
  document.getElementById("gridLevel").textContent = `${lv.name} (${n}×${n})`;
  document.getElementById("gridProgress").textContent = `${state.qIdxInLevel + 1}/${lv.count}`;
  document.getElementById("gridScope").textContent = state.currentScopeText;
  document.getElementById("gridScore").textContent = `${state.totalScore} 分`;
  document.getElementById("gridFeedback").style.display = "none";
  const board = document.getElementById("gridBoard");
  board.style.gridTemplateColumns = `repeat(${n}, 1fr)`; board.innerHTML = "";
  items.forEach((item, i) => {
    const cell = document.createElement("div"); cell.className = "grid-cell";
    const correctAns = item.options[item.ans]; let shownMeaning = correctAns;
    if (i === wrongIdx) {
      const wrongs = item.options.filter((_, oi) => oi !== item.ans);
      shownMeaning = wrongs[Math.floor(Math.random() * wrongs.length)];
      gridState.wrongItemObj = { term: getShortTerm(item), shown: shownMeaning, correct: correctAns };
    }
    cell.innerHTML = `<div class="gc-term">${getShortTerm(item)}</div><div class="gc-meaning">${shownMeaning}</div>`;
    cell.onclick = () => pickGridCell(cell, i);
    board.appendChild(cell);
  });
  startCountdownBar("gridTimerBar", "gridTimerText", 25, () => { if (!state.answered) pickGridCell(null, -1, true); });
}

function pickGridCell(cellEl, idx, isTimeout = false) {
  if (state.answered) return;
  state.answered = true; clearInterval(state.timer);
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const fb = document.getElementById("gridFeedback"); fb.style.display = "block";
  const allCells = document.querySelectorAll("#gridBoard .grid-cell");
  if (allCells[gridState.wrongIndex]) allCells[gridState.wrongIndex].classList.add("correct");
  if (!isTimeout && idx === gridState.wrongIndex) {
    playTone(660, 0.12); state.levelCorrect++; state.totalCorrect++;
    state.levelScores[state.levelIdx] += lv.points; state.totalScore += lv.points;
    fb.style.background = "#e3f3ec"; fb.style.color = "#1a543b";
    fb.textContent = `✅ 眼明手快！+${lv.points} 分`;
  } else {
    playTone(220, 0.25, "triangle"); if (cellEl) cellEl.classList.add("wrong");
    state.wrongItems.push({ q: `詞海尋蹤：${gridState.wrongItemObj.term}`, a: gridState.wrongItemObj.correct, reason: isTimeout ? "超時" : "選錯" });
    fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
    fb.textContent = `❌ 錯誤一格是「${gridState.wrongItemObj.term}」（正解：${gridState.wrongItemObj.correct}）`;
  }
  document.getElementById("gridScore").textContent = `${state.totalScore} 分`;
  setTimeout(() => {
    state.qIdxInLevel++;
    if (state.qIdxInLevel < lv.count) { renderGridQuestion(); return; }
    state.highestTitle = `尋蹤${lv.passTitle}`;
    if (state.levelIdx === NEW_MODE_LEVELS.length - 1) { state.status = "已完成"; finishGame(); return; }
    const nextLv = NEW_MODE_LEVELS[state.levelIdx + 1];
    document.getElementById("stageBadge").textContent = `🎉 完成詞海尋蹤${lv.name}！`;
    document.getElementById("stageTitle").textContent = `榮獲「尋蹤${lv.passTitle}」`;
    document.getElementById("stageDesc").innerHTML = `下一級：<strong>${nextLv.name} (${nextLv.gridSize}×${nextLv.gridSize})</strong>`;
    document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
    document.getElementById("stageNextBtn").onclick = () => prepareGridLevel(state.levelIdx + 1);
    showScreen("stageScreen");
  }, 1200);
}

// 7. 詩句填空
function prepareClozeLevel(idx) {
  state.levelIdx = idx; state.qIdxInLevel = 0; state.levelCorrect = 0;
  const lv = NEW_MODE_LEVELS[idx];
  state.levelReached = `詩句填空・${lv.name}`;
  const built = buildClozeLevelPool(idx, lv.count);
  state.currentLevelQuestions = built.pool.slice(0, lv.count);
  state.currentScopeText = built.scopeText; state.clozeIsDedicated = built.isDedicated;
  showScreen("clozeScreen"); renderClozeQuestion();
}

function renderClozeQuestion() {
  clearInterval(state.timer); state.answered = false;
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const qObj = state.currentLevelQuestions[state.qIdxInLevel];
  const correctText = qObj.options[qObj.ans];
  clozeState = { qObj, correctText, answered: false };
  document.getElementById("clozeLevel").textContent = lv.name;
  document.getElementById("clozeProgress").textContent = `${state.qIdxInLevel + 1}/${lv.count}`;
  document.getElementById("clozeScope").textContent = state.currentScopeText;
  document.getElementById("clozeScore").textContent = `${state.totalScore} 分`;
  if (state.clozeIsDedicated) {
    const charCount = correctText.replace(/\s+/g, "").length;
    const hintText = charCount > 0 ? `？ (${charCount}字)` : "？";
    const formattedQ = qObj.q.replace(/[_＿]+(?:\s*[_＿]+)*/, `<span class="cloze-blank" id="clozeBlank">${hintText}</span>`);
    const finalQ = formattedQ.includes('id="clozeBlank"') ? formattedQ : `${qObj.q} <span class="cloze-blank" id="clozeBlank">？</span>`;
    document.getElementById("clozeCard").innerHTML = `<span class="topic-tag">${qObj.topic || "詩句背默"}</span><div style="font-size:20px; line-height:1.8;">${finalQ}</div>`;
  } else {
    document.getElementById("clozeCard").innerHTML = `<span class="topic-tag">${qObj.topic || ""}</span><div>在語境中，${getShortTerm(qObj)} 的語譯應為：<br><span class="cloze-blank" id="clozeBlank">？</span></div>`;
  }
  document.getElementById("clozeFeedback").style.display = "none";
  const optWrap = document.getElementById("clozeOptions"); optWrap.innerHTML = "";
  shuffle(qObj.options.map((text, i) => ({ text, isCorrect: i === qObj.ans }))).forEach(opt => {
    const btn = document.createElement("button"); btn.className = "option-btn"; btn.style.textAlign = "center";
    btn.textContent = opt.text;
    btn.onclick = () => pickClozeOption(btn, opt.text, opt.isCorrect);
    optWrap.appendChild(btn);
  });
  startCountdownBar("clozeTimerBar", "clozeTimerText", lv.time, () => { if (!state.answered) pickClozeOption(null, "", false, true); });
}

function pickClozeOption(btn, chosenText, isCorrect, isTimeout = false) {
  if (state.answered) return;
  state.answered = true; clearInterval(state.timer);
  const lv = NEW_MODE_LEVELS[state.levelIdx];
  const fb = document.getElementById("clozeFeedback"); fb.style.display = "block";
  document.getElementById("clozeBlank").textContent = isTimeout ? clozeState.correctText : chosenText;
  document.querySelectorAll("#clozeOptions .option-btn").forEach(b => { b.disabled = true; if (b.textContent === clozeState.correctText) b.classList.add("correct"); });
  if (!isTimeout && isCorrect) {
    playTone(660, 0.12); state.levelCorrect++; state.totalCorrect++;
    state.levelScores[state.levelIdx] += lv.points; state.totalScore += lv.points;
    fb.style.background = "#e3f3ec"; fb.style.color = "#1a543b"; fb.textContent = `✅ 填空正確！+${lv.points} 分`;
  } else {
    playTone(220, 0.25, "triangle"); if (btn) btn.classList.add("wrong");
    state.wrongItems.push({ q: clozeState.qObj.q, a: clozeState.correctText, reason: isTimeout ? "超時" : "填空錯誤" });
    fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
    fb.textContent = `❌ 正確答案：${clozeState.correctText}`;
  }
  document.getElementById("clozeScore").textContent = `${state.totalScore} 分`;
  setTimeout(() => {
    state.qIdxInLevel++;
    if (state.qIdxInLevel < lv.count) { renderClozeQuestion(); return; }
    state.highestTitle = `填空${lv.passTitle}`;
    if (state.levelIdx === NEW_MODE_LEVELS.length - 1) { state.status = "已完成"; finishGame(); return; }
    const nextLv = NEW_MODE_LEVELS[state.levelIdx + 1];
    document.getElementById("stageBadge").textContent = `🎉 完成詩句填空${lv.name}！`;
    document.getElementById("stageTitle").textContent = `榮獲「填空${lv.passTitle}」`;
    document.getElementById("stageDesc").innerHTML = `下一級：<strong>${nextLv.name}</strong>`;
    document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
    document.getElementById("stageNextBtn").onclick = () => prepareClozeLevel(state.levelIdx + 1);
    showScreen("stageScreen");
  }, 1050);
}

// 2. 字詞配對
function startMatchGame(levelIdx = 0) {
  const lv = MATCH_LEVELS[levelIdx];
  const chosen = [];
  for (let i = 0; i < lv.pairs; i++) {
    if (state.poolCursor >= state.pool.length) { state.pool = shuffle(state.pool); state.poolCursor = 0; }
    chosen.push(state.pool[state.poolCursor++]);
  }
  matchState = { levelIdx, pairs: chosen.map((c, idx) => ({ id: idx, term: getShortTerm(c), ans: c.options[c.ans], q: c.q })), selectedLeft: null, matchedCount: 0, lives: MAX_LIVES, locked: false };
  state.levelReached = `字詞配對・${lv.name}`;
  document.getElementById("matchProgress").textContent = `${lv.name} (0/${lv.pairs})`;
  document.getElementById("matchLives").textContent = renderHearts(matchState.lives);
  document.getElementById("matchLivesNum").textContent = `${matchState.lives} 次`;
  document.getElementById("matchScore").textContent = `${state.totalScore} 分`;
  document.getElementById("matchFeedback").style.display = "none";
  const leftEl = document.getElementById("matchLeft"), rightEl = document.getElementById("matchRight");
  leftEl.innerHTML = ""; rightEl.innerHTML = "";
  shuffle(matchState.pairs).forEach(p => {
    const div = document.createElement("div"); div.className = "match-item"; div.textContent = p.term; div.dataset.id = p.id;
    div.onclick = () => { if (matchState.locked || div.classList.contains("matched")) return; document.querySelectorAll("#matchLeft .match-item").forEach(x => x.classList.remove("selected")); div.classList.add("selected"); matchState.selectedLeft = div; };
    leftEl.appendChild(div);
  });
  shuffle(matchState.pairs).forEach(p => {
    const div = document.createElement("div"); div.className = "match-item"; div.textContent = p.ans; div.dataset.id = p.id;
    div.onclick = () => checkMatchPair(div);
    rightEl.appendChild(div);
  });
  showScreen("matchScreen");
}

function checkMatchPair(rightEl) {
  if (matchState.locked || !matchState.selectedLeft || rightEl.classList.contains("matched")) return;
  const leftEl = matchState.selectedLeft, lv = MATCH_LEVELS[matchState.levelIdx];
  const fb = document.getElementById("matchFeedback"); fb.style.display = "block";
  if (leftEl.dataset.id === rightEl.dataset.id) {
    playTone(660, 0.12); leftEl.classList.remove("selected"); leftEl.classList.add("matched"); rightEl.classList.add("matched");
    matchState.selectedLeft = null; matchState.matchedCount++;
    state.totalScore += lv.points; state.totalCorrect++; state.levelScores[matchState.levelIdx] += lv.points;
    fb.style.background = "#e3f3ec"; fb.style.color = "#1a543b"; fb.textContent = `✅ 配對成功！+${lv.points} 分`;
  } else {
    playTone(220, 0.2, "triangle"); matchState.lives--;
    document.getElementById("matchLives").textContent = renderHearts(matchState.lives);
    document.getElementById("matchLivesNum").textContent = `${matchState.lives} 次`;
    rightEl.classList.add("wrong"); setTimeout(() => rightEl.classList.remove("wrong"), 350);
    if (matchState.lives <= 0) { matchState.locked = true; state.status = "生命值用盡"; fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)"; fb.textContent = "💔 生命值已用完！"; setTimeout(finishGame, 1100); return; }
    fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)"; fb.textContent = `❌ 配對有誤！剩餘 ${matchState.lives} 次機會`;
  }
  document.getElementById("matchProgress").textContent = `${lv.name} (${matchState.matchedCount}/${matchState.pairs.length})`;
  document.getElementById("matchScore").textContent = `${state.totalScore} 分`;
  if (matchState.matchedCount === matchState.pairs.length) {
    state.highestTitle = lv.passTitle;
    if (matchState.levelIdx === MATCH_LEVELS.length - 1) { state.status = "已完成"; setTimeout(finishGame, 700); }
    else {
      const nextLv = MATCH_LEVELS[matchState.levelIdx + 1];
      setTimeout(() => {
        document.getElementById("stageBadge").textContent = `🎉 通過字詞配對${lv.name}！`;
        document.getElementById("stageTitle").textContent = `榮獲「${lv.passTitle}」`;
        document.getElementById("stageDesc").innerHTML = `下一關：<strong>${nextLv.name}（${nextLv.pairs} 個配對）</strong>`;
        document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
        document.getElementById("stageNextBtn").onclick = () => startMatchGame(matchState.levelIdx + 1);
        showScreen("stageScreen");
      }, 600);
    }
  }
}

// 3. 水墨翻牌
function coverMismatchedCards() {
  if (!flipState.lock || flipState.flipped.length !== 2) return;
  clearTimeout(flipState.mismatchTimer); clearInterval(flipState.mismatchCountdown);
  if (flipState.gameOverPending) { flipState.gameOverPending = false; flipState.lock = false; finishGame(); return; }
  const [a, b] = flipState.flipped; a.el.classList.remove("flipped"); b.el.classList.remove("flipped");
  flipState.flipped = []; flipState.lock = false;
  document.getElementById("flipFeedback").style.display = "none";
  document.getElementById("flipCoverBtn").style.display = "none";
}

function startFlipGame(levelIdx = 0) {
  clearTimeout(flipState.mismatchTimer); clearInterval(flipState.mismatchCountdown);
  const lv = FLIP_LEVELS[levelIdx]; const chosen = [];
  for (let i = 0; i < lv.pairs; i++) {
    if (state.poolCursor >= state.pool.length) { state.pool = shuffle(state.pool); state.poolCursor = 0; }
    chosen.push(state.pool[state.poolCursor++]);
  }
  let deck = [];
  chosen.forEach((c, idx) => {
    deck.push({ pairId: idx, text: getShortTerm(c), kind: "詞" });
    deck.push({ pairId: idx, text: c.options[c.ans], kind: "譯" });
  });
  flipState = { levelIdx, cards: shuffle(deck), flipped: [], matchedPairs: 0, moves: 0, totalPairs: lv.pairs, lives: MAX_LIVES, lock: false, gameOverPending: false, mismatchTimer: null, mismatchCountdown: null };
  state.levelReached = `水墨翻牌・${lv.name}`;
  document.getElementById("flipProgress").textContent = `${lv.name} (0/${lv.pairs})`;
  document.getElementById("flipLives").textContent = renderHearts(flipState.lives);
  document.getElementById("flipScore").textContent = `${state.totalScore} 分`;
  document.getElementById("flipMoves").textContent = "0 步";
  document.getElementById("flipFeedback").style.display = "none";
  document.getElementById("flipCoverBtn").style.display = "none";
  const grid = document.getElementById("flipGrid"); grid.innerHTML = "";
  flipState.cards.forEach(c => {
    const card = document.createElement("div"); card.className = "flip-card";
    card.innerHTML = `<div class="flip-inner"><div class="flip-front">墨</div><div class="flip-back">${c.text}</div></div>`;
    card.onclick = () => onFlipCard(card, c);
    grid.appendChild(card);
  });
  showScreen("flipScreen");
}

function onFlipCard(cardEl, cardData) {
  if (flipState.lock) { coverMismatchedCards(); return; }
  if (cardEl.classList.contains("flipped") || cardEl.classList.contains("matched")) return;
  playTone(500, 0.06); cardEl.classList.add("flipped");
  flipState.flipped.push({ el: cardEl, data: cardData });
  if (flipState.flipped.length === 2) {
    flipState.moves++; document.getElementById("flipMoves").textContent = `${flipState.moves} 步`;
    const [a, b] = flipState.flipped, lv = FLIP_LEVELS[flipState.levelIdx];
    if (a.data.pairId === b.data.pairId && a.data.kind !== b.data.kind) {
      playTone(740, 0.14); a.el.classList.add("matched"); b.el.classList.add("matched");
      flipState.matchedPairs++; state.totalCorrect++; state.totalScore += lv.points; state.levelScores[flipState.levelIdx] += lv.points;
      flipState.flipped = [];
      document.getElementById("flipProgress").textContent = `${lv.name} (${flipState.matchedPairs}/${flipState.totalPairs})`;
      document.getElementById("flipScore").textContent = `${state.totalScore} 分`;
      if (flipState.matchedPairs === flipState.totalPairs) {
        state.highestTitle = lv.passTitle;
        if (flipState.levelIdx === FLIP_LEVELS.length - 1) { state.status = "已完成"; setTimeout(finishGame, 700); }
        else {
          const nextLv = FLIP_LEVELS[flipState.levelIdx + 1];
          setTimeout(() => {
            document.getElementById("stageBadge").textContent = `🎉 通過水墨翻牌${lv.name}！`;
            document.getElementById("stageTitle").textContent = `榮獲「${lv.passTitle}」`;
            document.getElementById("stageDesc").innerHTML = `下一關：<strong>${nextLv.name}（${nextLv.cards} 張牌）</strong>`;
            document.getElementById("stageNextBtn").textContent = `進入${nextLv.name}`;
            document.getElementById("stageNextBtn").onclick = () => startFlipGame(flipState.levelIdx + 1);
            showScreen("stageScreen");
          }, 600);
        }
      }
    } else {
      playTone(220, 0.2, "triangle"); flipState.lives--;
      document.getElementById("flipLives").textContent = renderHearts(flipState.lives);
      flipState.lock = true;
      const fb = document.getElementById("flipFeedback"), coverBtn = document.getElementById("flipCoverBtn");
      fb.style.display = "block"; fb.style.background = "#fdecea"; fb.style.color = "var(--red-dark)";
      if (flipState.lives <= 0) {
        state.status = "生命值用盡"; flipState.gameOverPending = true;
        fb.textContent = "💔 生命值已用完！"; coverBtn.textContent = "立即查看結算"; coverBtn.style.display = "block";
        flipState.mismatchTimer = setTimeout(coverMismatchedCards, 1800); return;
      }
      let remainSec = 20;
      coverBtn.textContent = "按一下立即蓋回牌面"; coverBtn.style.display = "block";
      fb.textContent = `❌ 配對錯誤！剩餘 ${flipState.lives} 條生命（${remainSec} 秒後自動蓋上）`;
      flipState.mismatchCountdown = setInterval(() => { remainSec--; if (remainSec > 0) fb.textContent = `❌ 配對錯誤！剩餘 ${flipState.lives} 條生命（${remainSec} 秒後自動蓋上）`; }, 1000);
      flipState.mismatchTimer = setTimeout(coverMismatchedCards, 20000);
    }
  }
}
