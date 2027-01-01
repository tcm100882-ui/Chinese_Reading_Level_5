// ====== 主控台、資料同步、排行榜與結算 ======
let hasUploaded = false;
let isUploading = false;

function renderStudentDropdown(isError = false) {
  const wrap = document.getElementById("studentDropdownWrap");
  const loadingWrap = document.getElementById("studentLoadingWrap");
  const loadingText = document.getElementById("studentLoadingText");
  const spinner = document.getElementById("studentSpinner");
  const sel = document.getElementById("studentSelect");
  if (studentList && studentList.length > 0) {
    sel.innerHTML = `<option value="">-- 請選擇你的學校電郵 --</option>`;
    studentList.forEach((s, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = `${s.email} (${s.className}-${s.studentId} ${s.studentName})`;
      sel.appendChild(opt);
    });
    wrap.style.display = "block"; loadingWrap.style.display = "none";
  } else {
    wrap.style.display = "none"; loadingWrap.style.display = "flex";
    if (isError) { spinner.style.display = "none"; loadingText.textContent = "⚠️ 無法載入學生名單，請點擊下方按鈕重試。"; }
    else { spinner.style.display = "block"; loadingText.textContent = "正在載入學生資料與名單，請稍候..."; }
  }
}

function onSelectStudent() {
  const idx = document.getElementById("studentSelect").value;
  const preview = document.getElementById("studentPreview");
  if (idx === "" || !studentList[idx]) { preview.style.display = "none"; return; }
  const s = studentList[idx];
  document.getElementById("studentEmail").value = s.email;
  document.getElementById("className").value = s.className;
  document.getElementById("studentId").value = s.studentId;
  document.getElementById("studentName").value = s.studentName;
  preview.textContent = `✅ 已自動帶入：${s.className} (${s.studentId}) ${s.studentName}`;
  preview.style.display = "block";
}

function loadSavedUser() {
  try {
    const raw = localStorage.getItem("ink_game_user");
    if (!raw) return;
    const u = JSON.parse(raw);
    if (u && u.email && u.studentName) {
      document.getElementById("studentEmail").value = u.email;
      document.getElementById("className").value = u.className;
      document.getElementById("studentId").value = u.studentId;
      document.getElementById("studentName").value = u.studentName;
      document.getElementById("savedUserLabel").textContent = `${u.className} (${u.studentId}) ${u.studentName}`;
      document.getElementById("savedUserEmail").textContent = u.email;
      document.getElementById("savedUserCard").style.display = "flex";
      document.getElementById("loginForm").style.display = "none";
    }
  } catch (e) {}
}

function logoutUser() {
  localStorage.removeItem("ink_game_user");
  document.getElementById("savedUserCard").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
  document.getElementById("studentPreview").style.display = "none";
  document.getElementById("studentSelect").value = "";
}

function renderTopicGrid() {
  const grid = document.getElementById("topicGrid"); grid.innerHTML = "";
  Object.keys(questionBank).forEach(t => {
    const label = document.createElement("label"); label.className = "topic-chip selected";
    const displayTitle = t.includes("《") ? t : `《${t}》`;
    label.innerHTML = `<input type="checkbox" value="${t}" checked> <span>${displayTitle} (${questionBank[t].length})</span>`;
    const cb = label.querySelector("input");
    cb.addEventListener("change", () => label.classList.toggle("selected", cb.checked));
    grid.appendChild(label);
  });
}

function toggleAllTopics(checked) {
  document.querySelectorAll("#topicGrid .topic-chip").forEach(chip => {
    const cb = chip.querySelector("input"); cb.checked = checked; chip.classList.toggle("selected", checked);
  });
}

function selectMode(mode) {
  selectedMode = mode;
  document.querySelectorAll(".mode-card").forEach(c => c.classList.toggle("active", c.dataset.mode === mode));
  const rules = document.getElementById("modeRules");
  const descMap = {
    exam:   `<strong>📜 科舉闖關（選擇題｜滿分 100 分）</strong>：4 關遞減秒數（25→15 秒）`,
    match:  `<strong>🔗 字詞配對（滿分 100 分）</strong>：每關 5 條生命值防亂猜`,
    flip:   `<strong>🂠 水墨翻牌（記憶配對｜滿分 100 分）</strong>：6～12 張牌，配錯 20 秒自動蓋回`,
    speed:  `<strong>⚡ 限時疾答（是非判斷｜滿分 100 分）</strong>：依等級抽取 1→2→4→6 篇`,
    grid:   `<strong>🔍 詞海尋蹤（挑錯字｜滿分 100 分）</strong>：2×2 至 5×5，固定 25 秒/題`,
    streak: `<strong>🔥 連擊擂台（選擇題｜滿分 100 分）</strong>：挑戰最高連勝紀錄`,
    cloze:  `<strong>✍️ 詩句填空（原文背默｜滿分 100 分）</strong>：讀取專屬背默題庫`
  };
  rules.innerHTML = descMap[mode] || "";
}

async function loadQuestionsFromSheet() {
  const statusEl = document.getElementById("loadStatus");
  statusEl.textContent = "⏳ 正在從 Google Sheet 讀取題庫與學生名單...";
  try {
    const [qRes, sRes] = await Promise.all([
      fetch(QUESTION_API_URL),
      fetch(SCORE_API_URL + "?action=students")
    ]);
    const data = await qRes.json();
    const sData = await sRes.json();
    if (data.status === "ok" && data.bank && Object.keys(data.bank).length > 0) {
      questionBank = data.bank;
      clozeBank = (data.clozeBank && typeof data.clozeBank === "object") ? data.clozeBank : {};
      studentList = (sData && sData.status === "ok" && Array.isArray(sData.students)) ? sData.students : (Array.isArray(data.students) ? data.students : []);
      renderTopicGrid(); renderStudentDropdown();
      const count = Object.values(questionBank).reduce((s, arr) => s + arr.length, 0);
      statusEl.textContent = `✅ 已同步雲端題庫：共 ${Object.keys(questionBank).length} 個篇章，${count} 題`;
    } else throw new Error("回傳格式無效");
  } catch (e) {
    questionBank = FALLBACK_BANK; studentList = [];
    renderTopicGrid(); renderStudentDropdown(true);
    statusEl.textContent = "⚠️ 雲端題庫讀取失敗，暫用內建示範題庫。";
  }
}

function startSelectedMode() {
  const email = document.getElementById("studentEmail").value.trim();
  const className = document.getElementById("className").value.trim();
  const studentId = document.getElementById("studentId").value.trim();
  const studentName = document.getElementById("studentName").value.trim();
  if (!email || !className || !studentId || !studentName) { alert("請先選擇你的學校電郵！"); return; }
  const checkedTopics = Array.from(document.querySelectorAll("#topicGrid input:checked")).map(i => i.value);
  if (checkedTopics.length === 0) { alert("請至少勾選一個篇章！"); return; }
  localStorage.setItem("ink_game_user", JSON.stringify({ email, className, studentId, studentName }));
  hasUploaded = false; isUploading = false;
  let pool = [];
  checkedTopics.forEach(t => (questionBank[t] || []).forEach(item => pool.push(Object.assign({ topic: t }, item))));
  state = {
    email, className, studentId, studentName,
    topicLabel: checkedTopics.length === Object.keys(questionBank).length ? "全部篇章" : checkedTopics.join("、"),
    mode: selectedMode, selectedTopics: checkedTopics,
    pool: shuffle(pool), poolCursor: 0, levelIdx: 0, qIdxInLevel: 0, currentLevelQuestions: [],
    levelCorrect: 0, levelScores: [0,0,0,0], totalCorrect: 0, totalScore: 0,
    streakCount: 0, maxStreak: 0, highestTitle: "落第生", levelReached: "第一級", status: "未達標",
    wrongItems: [], timer: null, answered: false
  };
  if (selectedMode === "exam") { prepareLevel(0); showScreen("gameScreen"); }
  else if (selectedMode === "match") startMatchGame(0);
  else if (selectedMode === "flip") startFlipGame(0);
  else if (selectedMode === "speed") prepareSpeedLevel(0);
  else if (selectedMode === "grid") prepareGridLevel(0);
  else if (selectedMode === "streak") { prepareStreakLevel(0); showScreen("gameScreen"); }
  else if (selectedMode === "cloze") prepareClozeLevel(0);
}

function getModeName(mode) {
  const map = { exam: "科舉闖關", match: "字詞配對", flip: "水墨翻牌", speed: "限時疾答", grid: "詞海尋蹤", streak: "連擊擂台", cloze: "詩句填空" };
  return map[mode] || mode;
}

function finishGame() {
  clearInterval(state.timer); clearTimeout(flipState.mismatchTimer); clearInterval(flipState.mismatchCountdown);
  showScreen("resultScreen");
  document.getElementById("finalTitleBadge").textContent = state.highestTitle;
  document.getElementById("finalStudentInfo").textContent = `${state.className} (${state.studentId}) ${state.studentName}｜${getModeName(state.mode)}・${state.topicLabel}`;
  document.getElementById("finalEmailInfo").textContent = `帳號：${state.email}`;
  document.getElementById("finalTotalScore").textContent = `總分：${state.totalScore} / 100 分`;
  document.getElementById("resL1").textContent = state.levelScores[0];
  document.getElementById("resL2").textContent = state.levelScores[1];
  document.getElementById("resL3").textContent = state.levelScores[2];
  document.getElementById("resL4").textContent = state.levelScores[3];
  document.getElementById("resCorrect").textContent = `${state.totalCorrect} 題`;
  const wrongSec = document.getElementById("wrongSection"), wrongList = document.getElementById("wrongList");
  if (state.wrongItems.length > 0) {
    wrongSec.style.display = "block";
    wrongList.innerHTML = state.wrongItems.map(item => `<div class="wrong-item"><strong>[${item.reason}]</strong> ${item.q}<br><span style="color:var(--jade);">正確語譯：${item.a}</span></div>`).join("");
  } else wrongSec.style.display = "none";
  uploadScore(false);
}

async function uploadScore(isManual = false) {
  const statusEl = document.getElementById("uploadStatus"), btnEl = document.getElementById("resyncScoreBtn");
  if (isUploading) return;
  if (hasUploaded && !isManual) { statusEl.textContent = "✅ 本局成績已完成同步"; return; }
  isUploading = true; if (btnEl) btnEl.disabled = true;
  statusEl.textContent = "⏳ 正在同步成績至老師試算表...";
  const payload = {
    email: state.email, className: state.className, studentId: state.studentId, studentName: state.studentName,
    topic: `${getModeName(state.mode)}・${state.topicLabel}`, levelReached: state.levelReached, title: state.highestTitle,
    l1Score: state.levelScores[0], l2Score: state.levelScores[1], l3Score: state.levelScores[2], l4Score: state.levelScores[3],
    totalScore: state.totalScore, totalCorrect: state.totalCorrect, status: state.status
  };
  try {
    await fetch(SCORE_API_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
    hasUploaded = true; statusEl.textContent = "✅ 成績已成功傳送至老師的 Google Sheet！"; statusEl.style.color = "#1a543b";
    if (btnEl) btnEl.textContent = "✅ 已自動同步";
  } catch (err) {
    statusEl.textContent = "❌ 同步失敗，請點擊「重新同步成績」。"; statusEl.style.color = "var(--red)";
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = "🔄 重新同步成績"; }
  } finally { isUploading = false; }
}

function downloadCSV() {
  const headers = ["提交時間","電郵","班別","學號","姓名","挑戰內容","最高關卡","稱號","L1","L2","L3","L4","總分","答對數","狀態"];
  const row = [new Date().toLocaleString("zh-HK"), state.email, state.className, state.studentId, state.studentName, `${getModeName(state.mode)}・${state.topicLabel}`, state.levelReached, state.highestTitle, state.levelScores[0], state.levelScores[1], state.levelScores[2], state.levelScores[3], state.totalScore, state.totalCorrect, state.status];
  const csv = "\uFEFF" + headers.join(",") + "\n" + row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  a.download = `語譯成績_${state.className}_${state.studentId}_${state.studentName}.csv`; a.click();
}

async function loadLeaderboardMarquee() {
  try {
    const res = await fetch(SCORE_API_URL + "?action=leaderboard");
    const data = await res.json();
    if (data && data.status === "ok" && data.leaderboard) renderLeaderboardMarquee(data.leaderboard);
  } catch (e) {}
}

function renderLeaderboardMarquee(lbData) {
  const wrap = document.getElementById("lbMarquee"), track = document.getElementById("lbMarqueeTrack"), items = [];
  GAME_MODES_META.forEach(m => {
    const rows = Array.isArray(lbData[m.key]) ? lbData[m.key] : [];
    if (rows.length > 0) {
      const medals = ["🥇", "🥈", "🥉", "4.", "5."];
      const summary = rows.slice(0, 5).map((r, i) => `${medals[i]} ${r.className ? r.className + " " : ""}${r.studentName || "同學"} <span class="m-score">${r.totalScore}分</span>`).join("　");
      items.push(`<span class="lb-marquee-item">${m.icon} <span class="m-mode">${m.title}</span>：${summary}</span>`);
    }
  });
  if (items.length === 0) { wrap.style.display = "none"; return; }
  track.innerHTML = items.join("") + items.join(""); wrap.style.display = "flex";
}

function openLeaderboard() {
  clearInterval(state.timer); clearTimeout(flipState.mismatchTimer); clearInterval(flipState.mismatchCountdown);
  showScreen("leaderboardScreen"); loadLeaderboard(false);
}

async function loadLeaderboard(forceRefresh = false) {
  const statusEl = document.getElementById("lbStatus"), gridEl = document.getElementById("lbGrid");
  statusEl.textContent = "⏳ 正在讀取各遊戲前五名...";
  try {
    const res = await fetch(SCORE_API_URL + "?action=leaderboard" + (forceRefresh ? "&t=" + Date.now() : ""));
    const data = await res.json();
    if (data && data.status === "ok" && data.leaderboard) {
      renderLeaderboardCards(data.leaderboard); renderLeaderboardMarquee(data.leaderboard);
      statusEl.textContent = "✅ 已更新最新金榜"; statusEl.style.color = "#1a543b";
    } else throw new Error();
  } catch (e) { statusEl.textContent = "⚠️ 無法讀取雲端積分榜"; statusEl.style.color = "var(--red)"; }
}

function renderLeaderboardCards(lbData) {
  const gridEl = document.getElementById("lbGrid"); gridEl.innerHTML = "";
  GAME_MODES_META.forEach(m => {
    const rows = Array.isArray(lbData[m.key]) ? lbData[m.key] : [];
    const card = document.createElement("div"); card.className = "lb-card";
    const listHtml = rows.length === 0 ? `<div class="lb-empty">暫無上榜紀錄</div>` :
      `<ul class="lb-list">` + rows.slice(0, 5).map((r, i) => `<li class="lb-item"><span class="lb-rank ${i===0?'r1':(i===1?'r2':(i===2?'r3':''))}">${i+1}</span><span class="lb-name">${r.className?r.className+' ':''}${r.studentName||'同學'}</span><span class="lb-score">${r.totalScore} 分</span></li>`).join("") + `</ul>`;
    card.innerHTML = `<div class="lb-card-header">${m.icon} ${m.title} TOP 5</div>${listHtml}`;
    gridEl.appendChild(card);
  });
}

function backToStart() {
  clearInterval(state.timer); clearTimeout(flipState.mismatchTimer); clearInterval(flipState.mismatchCountdown);
  showScreen("startScreen");
}

window.addEventListener("DOMContentLoaded", () => {
  loadSavedUser();
  loadQuestionsFromSheet();
  loadLeaderboardMarquee();
});
