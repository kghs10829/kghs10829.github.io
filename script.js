// ======================================
// 儲存與日期工具
// ======================================

const STORAGE_KEYS = {
  diaries: "studyDiaries",
  theme: "studyTheme"
};

const VALID_THEMES = ["forest", "school", "pet", "cafe", "minimal"];

function formatLocalDate(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function todayString() {
  return formatLocalDate(new Date());
}

function readStoredDiaries() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.diaries) || "[]");
    if (!Array.isArray(raw)) return [];

    return raw
      .filter(item =>
        item &&
        typeof item.date === "string" &&
        Number.isFinite(Number(item.time)) &&
        Number(item.time) >= 0
      )
      .map(item => ({
        id: item.id ?? `${Date.now()}-${Math.random()}`,
        date: item.date,
        subject: String(item.subject || "其他"),
        content: String(item.content || "讀書紀錄"),
        time: Number(item.time),
        note: String(item.note || "")
      }));
  } catch (error) {
    console.warn("讀取學習紀錄失敗，已使用空白紀錄。", error);
    return [];
  }
}

let diaries = readStoredDiaries();

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEYS.diaries, JSON.stringify(diaries));
  } catch (error) {
    alert("資料儲存失敗，可能是瀏覽器儲存空間不足或設定限制。");
    console.error("儲存學習紀錄失敗：", error);
  }
}

// ======================================
// 五種主題 + 青春校園動漫場景 + 切頁換場景
// ======================================

const THEME_BACKGROUNDS = {
  forest: {
    home: 'linear-gradient(135deg, rgba(232,245,233,.74), rgba(196,224,205,.46)), url("https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=2200&q=85")',
    timer: 'linear-gradient(135deg, rgba(224,242,241,.74), rgba(178,223,219,.46)), url("https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=2200&q=85")',
    stats: 'linear-gradient(135deg, rgba(236,247,232,.74), rgba(200,230,201,.48)), url("https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=2200&q=85")',
    diary: 'linear-gradient(135deg, rgba(241,248,233,.74), rgba(220,237,200,.48)), url("https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=2200&q=85")',
    mood: 'linear-gradient(135deg, rgba(232,245,233,.72), rgba(209,236,232,.46)), url("https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2200&q=85")',
    settings: 'linear-gradient(135deg, rgba(225,245,254,.72), rgba(200,230,201,.46)), url("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2200&q=85")'
  },
  school: {
    home: 'linear-gradient(135deg, rgba(227,242,253,.42), rgba(255,243,224,.30)), url("theme-school-anime.png")',
    timer: 'linear-gradient(135deg, rgba(224,247,250,.48), rgba(255,248,225,.35)), url("anime-gym-court.png")',
    stats: 'linear-gradient(135deg, rgba(232,245,233,.48), rgba(227,242,253,.35)), url("anime-rooftop-sky.png")',
    diary: 'linear-gradient(135deg, rgba(255,243,224,.48), rgba(255,235,238,.35)), url("anime-sunset-track.png")',
    mood: 'linear-gradient(135deg, rgba(252,228,236,.48), rgba(227,242,253,.35)), url("anime-cherry-hallway.png")',
    settings: 'linear-gradient(135deg, rgba(237,231,246,.48), rgba(225,245,254,.35)), url("anime-summer-station.png")'
  },
  pet: {
    home: 'linear-gradient(135deg, rgba(255,240,245,.72), rgba(255,228,236,.48)), url("https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2200&q=85")',
    timer: 'linear-gradient(135deg, rgba(255,243,224,.72), rgba(255,224,230,.48)), url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2200&q=85")',
    stats: 'linear-gradient(135deg, rgba(243,229,245,.72), rgba(255,235,238,.48)), url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=85")',
    diary: 'linear-gradient(135deg, rgba(255,248,225,.72), rgba(255,228,236,.48)), url("https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=2200&q=85")',
    mood: 'linear-gradient(135deg, rgba(255,235,238,.72), rgba(248,187,208,.45)), url("https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2200&q=85")',
    settings: 'linear-gradient(135deg, rgba(255,240,245,.72), rgba(225,245,254,.46)), url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2200&q=85")'
  },
  cafe: {
    home: 'linear-gradient(135deg, rgba(250,240,226,.74), rgba(227,207,184,.50)), url("https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=2200&q=85")',
    timer: 'linear-gradient(135deg, rgba(245,235,224,.74), rgba(215,204,200,.50)), url("https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2200&q=85")',
    stats: 'linear-gradient(135deg, rgba(253,245,230,.74), rgba(235,220,198,.50)), url("https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=85")',
    diary: 'linear-gradient(135deg, rgba(249,241,231,.74), rgba(224,205,185,.50)), url("https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=2200&q=85")',
    mood: 'linear-gradient(135deg, rgba(255,243,224,.74), rgba(239,213,188,.50)), url("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2200&q=85")',
    settings: 'linear-gradient(135deg, rgba(242,235,227,.74), rgba(212,199,186,.50)), url("https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2200&q=85")'
  },
  minimal: {
    home: 'linear-gradient(135deg, rgba(241,245,248,.84), rgba(214,224,232,.62)), url("https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2200&q=85")',
    timer: 'linear-gradient(135deg, rgba(236,242,247,.84), rgba(207,219,228,.62)), url("https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2200&q=85")',
    stats: 'linear-gradient(135deg, rgba(240,244,248,.84), rgba(212,221,229,.62)), url("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2200&q=85")',
    diary: 'linear-gradient(135deg, rgba(244,246,248,.84), rgba(220,226,232,.62)), url("https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2200&q=85")',
    mood: 'linear-gradient(135deg, rgba(242,244,247,.84), rgba(216,222,230,.62)), url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=85")',
    settings: 'linear-gradient(135deg, rgba(238,242,245,.84), rgba(208,216,224,.62)), url("https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=85")'
  }
};

let currentTheme = localStorage.getItem(STORAGE_KEYS.theme) || "school";
if (!VALID_THEMES.includes(currentTheme)) currentTheme = "school";

function applyThemeAndPage(theme, pageId) {
  const safeTheme = VALID_THEMES.includes(theme) ? theme : "school";
  const safePage = THEME_BACKGROUNDS[safeTheme][pageId] ? pageId : "home";

  currentTheme = safeTheme;
  document.body.className = `theme-${safeTheme}`;
  document.body.dataset.activePage = safePage;
  document.body.style.backgroundImage = THEME_BACKGROUNDS[safeTheme][safePage];

  try {
    localStorage.setItem(STORAGE_KEYS.theme, safeTheme);
  } catch (error) {
    console.warn("無法儲存主題設定。", error);
  }

  document.querySelectorAll(".theme-option").forEach(btn => {
    const selected = btn.dataset.theme === safeTheme;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
}

// ======================================
// 頁面切換
// ======================================

function showPage(pageId) {
  const targetPage = document.getElementById(pageId);
  if (!targetPage) return;

  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  targetPage.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.pageTarget === pageId);
  });

  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");

  applyThemeAndPage(currentTheme, pageId);

  if (pageId === "stats") updateStats();
  if (pageId === "home") updateHome();
  if (pageId === "diary") renderDiaries();
  if (pageId === "mood") resetMoodCard(true);
}

// ======================================
// 讀書計時器
// ======================================

let timerInterval = null;
let totalSeconds = 25 * 60;
let remainingSeconds = 25 * 60;
let timerRunning = false;

function updateTimerDisplay() {
  const min = Math.floor(remainingSeconds / 60);
  const sec = remainingSeconds % 60;
  document.getElementById("timerDisplay").textContent =
    `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function saveTimerRecord(seconds) {
  const minutes = Math.round((seconds / 60) * 100) / 100;
  if (minutes <= 0) return;

  diaries.push({
    id: `${Date.now()}-${Math.random()}`,
    date: todayString(),
    subject: document.getElementById("timerSubject").value,
    content: "讀書計時紀錄",
    time: minutes,
    note: "透過讀書計時器完成的學習時間。"
  });
  saveData();
}

function startTimer() {
  if (timerRunning || remainingSeconds <= 0) return;
  timerRunning = true;
  document.getElementById("timerStatus").textContent = "📚 專心讀書中，加油！";

  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    updateTimerDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      saveTimerRecord(totalSeconds);
      remainingSeconds = totalSeconds;
      updateTimerDisplay();
      document.getElementById("timerStatus").textContent = "🎉 太棒了！完成今天的讀書任務！";
      alert("讀書時間完成！記得休息一下喔！");
      updateHome();
    }
  }, 1000);
}

function pauseTimer() {
  if (!timerRunning) return;
  clearInterval(timerInterval);
  timerRunning = false;

  const elapsed = totalSeconds - remainingSeconds;
  if (elapsed > 0) {
    saveTimerRecord(elapsed);
    totalSeconds = remainingSeconds;
  }

  document.getElementById("timerStatus").textContent = "計時已暫停，已完成時間已經保存。";
  updateHome();
}

function resetTimer() {
  const minutes = Number(document.getElementById("timerMinutes").value);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300) {
    alert("請輸入 1 至 300 之間的整數分鐘！");
    return;
  }

  clearInterval(timerInterval);
  timerRunning = false;
  totalSeconds = minutes * 60;
  remainingSeconds = totalSeconds;
  updateTimerDisplay();
  document.getElementById("timerStatus").textContent = "準備好就開始今天的讀書任務吧！";
}

function setPomodoro() {
  clearInterval(timerInterval);
  timerRunning = false;
  document.getElementById("timerMinutes").value = "25";
  resetTimer();
}

// ======================================
// 每日讀書紀錄
// ======================================

function addDiary() {
  const date = document.getElementById("diaryDate").value;
  const subject = document.getElementById("diarySubject").value;
  const content = document.getElementById("diaryContent").value.trim();
  const time = Number(document.getElementById("diaryTime").value);
  const note = document.getElementById("diaryNote").value.trim();

  if (!date || !content || !Number.isInteger(time) || time <= 0) {
    alert("請填寫日期、學習內容及正確的讀書時數！");
    return;
  }

  diaries.push({
    id: `${Date.now()}-${Math.random()}`,
    date,
    subject,
    content,
    time,
    note
  });

  saveData();
  document.getElementById("diaryContent").value = "";
  document.getElementById("diaryTime").value = "";
  document.getElementById("diaryNote").value = "";

  renderDiaries();
  updateHome();
  alert("讀書紀錄儲存成功！🌷");
}

function renderDiaries() {
  const list = document.getElementById("diaryList");
  const count = document.getElementById("diaryCount");
  const sorted = [...diaries].sort((a, b) => b.date.localeCompare(a.date));

  if (count) count.textContent = `共 ${sorted.length} 筆紀錄`;
  list.replaceChildren();

  if (sorted.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "目前還沒有讀書紀錄，開始記錄今天的努力吧！";
    list.appendChild(empty);
    return;
  }

  sorted.forEach(item => {
    const card = document.createElement("div");
    card.className = "diary-item";

    const title = document.createElement("h3");
    title.textContent = `${item.subject}｜${item.content}`;

    const date = document.createElement("p");
    date.textContent = `📅 日期：${item.date}`;

    const time = document.createElement("p");
    const displayTime = Number(item.time).toLocaleString("zh-TW", { maximumFractionDigits: 2 });
    time.textContent = `⏱️ 學習時間：${displayTime} 分鐘`;

    const note = document.createElement("p");
    note.textContent = `💭 心得：${item.note || "尚未填寫"}`;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "delete-btn";
    del.textContent = "刪除紀錄";
    del.addEventListener("click", () => deleteDiary(item.id));

    card.append(title, date, time, note, del);
    list.appendChild(card);
  });
}

function deleteDiary(id) {
  if (!confirm("確定要刪除這筆讀書紀錄嗎？")) return;
  diaries = diaries.filter(item => item.id !== id);
  saveData();
  renderDiaries();
  updateStats();
  updateHome();
}

// ======================================
// 學習統計與首頁概況
// ======================================

function getTotal(items) {
  return items.reduce((sum, item) => sum + (Number(item.time) || 0), 0);
}

function getDateRange() {
  const todayDate = new Date();
  const day = todayDate.getDay();
  const monday = new Date(todayDate);
  monday.setDate(todayDate.getDate() + (day === 0 ? -6 : 1 - day));

  return {
    today: formatLocalDate(todayDate),
    monday: formatLocalDate(monday),
    month: formatLocalDate(todayDate).slice(0, 7)
  };
}

let weeklyChart = null;
let subjectChart = null;

function updateStats() {
  const range = getDateRange();
  const todayData = diaries.filter(item => item.date === range.today);
  const weekData = diaries.filter(item => item.date >= range.monday && item.date <= range.today);
  const monthData = diaries.filter(item => item.date.startsWith(range.month) && item.date <= range.today);

  document.getElementById("statToday").textContent = `${getTotal(todayData)} 分鐘`;
  document.getElementById("statWeek").textContent = `${(getTotal(weekData) / 60).toFixed(1)} 小時`;
  document.getElementById("statMonth").textContent = `${(getTotal(monthData) / 60).toFixed(1)} 小時`;

  const labels = [];
  const values = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = formatLocalDate(d);
    labels.push(key.slice(5));
    values.push(getTotal(diaries.filter(item => item.date === key)) / 60);
  }

  weeklyChart?.destroy();
  subjectChart?.destroy();

  if (typeof Chart === "undefined") {
    document.querySelectorAll(".chart-card").forEach(card => {
      if (!card.querySelector(".chart-notice")) {
        const notice = document.createElement("p");
        notice.className = "chart-notice";
        notice.textContent = "圖表程式載入失敗，請確認網路連線後重新整理頁面。";
        card.appendChild(notice);
      }
    });
    return;
  }

  document.querySelectorAll(".chart-notice").forEach(node => node.remove());

  weeklyChart = new Chart(document.getElementById("weeklyChart"), {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "讀書時數",
        data: values,
        backgroundColor: "#78aeca",
        borderRadius: 7
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, title: { display: true, text: "小時" } } }
    }
  });

  const subjects = {};
  monthData.forEach(item => {
    subjects[item.subject] = (subjects[item.subject] || 0) + (Number(item.time) || 0);
  });

  const hasSubjects = Object.keys(subjects).length > 0;
  subjectChart = new Chart(document.getElementById("subjectChart"), {
    type: "doughnut",
    data: {
      labels: hasSubjects ? Object.keys(subjects) : ["尚無紀錄"],
      datasets: [{
        data: hasSubjects ? Object.values(subjects) : [1],
        backgroundColor: ["#6489aa", "#83b7a1", "#e6bc79", "#a99bc8", "#df9696", "#9ca9b2"]
      }]
    },
    options: { responsive: true }
  });
}

function updateHome() {
  const today = todayString();
  const todayData = diaries.filter(item => item.date === today);
  const days = new Set(diaries.filter(item => item.date <= today).map(item => item.date));

  document.getElementById("todayHours").textContent = `${getTotal(todayData)} 分鐘`;
  document.getElementById("studyDays").textContent = `${days.size} 天`;
  document.getElementById("todayRecords").textContent = `${todayData.length} 筆`;
}

// ======================================
// 心情充電站（每次清空、不重複預設歌、依情緒計分）
// ======================================

const MOOD_RULES = [
  {
    type: "sad",
    keywords: ["難過", "傷心", "失落", "哭", "沮喪", "低落", "委屈", "孤單", "失望"],
    quote: "不用急著讓自己好起來。先照顧現在的感受，給自己一點空間，慢慢來也沒關係。",
    songs: ["告五人｜好不容易", "田馥甄｜小幸運", "A-Lin｜有一種悲傷", "陳綺貞｜旅行的意義"]
  },
  {
    type: "tired",
    keywords: ["累", "疲憊", "壓力", "煩", "辛苦", "疲倦", "想休息", "忙", "沒力氣"],
    quote: "休息也是照顧自己的重要方式。今天先把步調放慢，完成一點點就很棒了。",
    songs: ["周杰倫｜稻香", "盧廣仲｜魚仔", "蘇打綠｜你在煩惱什麼", "理想混蛋｜愚者"]
  },
  {
    type: "happy",
    keywords: ["開心", "快樂", "幸福", "興奮", "高興", "期待", "滿足", "順利", "有趣"],
    quote: "把今天的小小快樂收藏起來，這些閃閃發亮的時刻值得被記住。",
    songs: ["YOASOBI｜群青", "告五人｜愛人錯過", "理想混蛋｜不是因為天氣晴朗才愛你", "五月天｜派對動物"]
  },
  {
    type: "study",
    keywords: ["考試", "成績", "失敗", "不會", "挫折", "考不好", "讀不完", "作業", "報告", "讀書"],
    quote: "一次的結果不能代表全部的你。把大目標拆成小步驟，先完成眼前能做的一件事。",
    songs: ["五月天｜倔強", "周杰倫｜聽媽媽的話", "蘇打綠｜相信", "YOASOBI｜祝福"]
  },
  {
    type: "anxious",
    keywords: ["焦慮", "緊張", "擔心", "害怕", "不安", "慌", "恐慌", "怕", "忐忑"],
    quote: "先慢慢呼吸，專注在眼前的一小步。你不需要一次解決所有事情。",
    songs: ["蘇打綠｜相信", "蔡健雅｜Beautiful Love", "田馥甄｜日常", "五月天｜溫柔"]
  },
  {
    type: "angry",
    keywords: ["生氣", "憤怒", "不爽", "討厭", "煩躁", "火大"],
    quote: "情緒可以先被看見，不必立刻做出回應。讓自己安靜一下，再決定下一步。",
    songs: ["五月天｜倔強", "林俊傑｜裂縫中的陽光", "A-Lin｜給我一個理由忘記", "告五人｜唯一"]
  }
];

const NEUTRAL_MOOD_POOL = [
  {
    key: "neutral-1",
    quote: "不需要每天都有明確答案，照自己的步調前進就好。",
    songs: ["盧廣仲｜魚仔", "蘇打綠｜小情歌", "梁靜茹｜勇氣", "蔡健雅｜Letting Go"]
  },
  {
    key: "neutral-2",
    quote: "今天願意停下來整理心情，就是照顧自己的開始。",
    songs: ["五月天｜知足", "田馥甄｜日常", "周杰倫｜晴天", "告五人｜披星戴月的想你"]
  }
];

const usedSongsByType = new Map();
let lastRecommendedSong = "";

function resetMoodCard(hideResult = true) {
  const result = document.getElementById("moodResult");
  const quote = document.getElementById("moodQuote");
  const songInfo = document.getElementById("songInfo");
  const link = document.getElementById("youtubeButton");

  if (quote) quote.textContent = "";
  if (songInfo) songInfo.replaceChildren();
  if (link) {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
  }
  if (result && hideResult) result.hidden = true;
}

function detectMoodCategory(text) {
  const normalized = text.toLowerCase();
  let bestRule = null;
  let bestScore = 0;

  for (const rule of MOOD_RULES) {
    const score = rule.keywords.reduce(
      (acc, kw) => acc + (normalized.includes(kw.toLowerCase()) ? 1 : 0),
      0
    );
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule) {
    return { key: bestRule.type, quote: bestRule.quote, songs: bestRule.songs };
  }

  return NEUTRAL_MOOD_POOL[Math.floor(Math.random() * NEUTRAL_MOOD_POOL.length)];
}

function pickSongForCategory(typeKey, songs) {
  const used = usedSongsByType.get(typeKey) || new Set();
  let candidates = songs.filter(song => !used.has(song));

  if (candidates.length === 0) {
    used.clear();
    candidates = songs.filter(song => song !== lastRecommendedSong);
    if (candidates.length === 0) candidates = [...songs];
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  used.add(chosen);
  usedSongsByType.set(typeKey, used);
  lastRecommendedSong = chosen;
  return chosen;
}

function recommendMood() {
  const input = document.getElementById("moodInput");
  const text = (input?.value || "").trim();

  resetMoodCard(true);

  if (!text) {
    alert("先告訴我你現在的心情吧！💗");
    return;
  }

  const category = detectMoodCategory(text);
  const song = pickSongForCategory(category.key, category.songs);

  document.getElementById("moodQuote").textContent = category.quote;

  const songInfo = document.getElementById("songInfo");
  const songBox = document.createElement("div");
  songBox.className = "song-box";
  songBox.textContent = `🎧 ${song}`;
  songInfo.appendChild(songBox);

  const youtubeButton = document.getElementById("youtubeButton");
  youtubeButton.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(song)}`;
  youtubeButton.setAttribute("aria-disabled", "false");

  document.getElementById("moodResult").hidden = false;
}

// ======================================
// 初始化與事件綁定
// ======================================

document.addEventListener("DOMContent
