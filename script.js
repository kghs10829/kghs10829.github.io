// ======================================
// 資料儲存與初始化
// ======================================

function loadDiaries() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("studyDiaries") || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return saved.filter(item =>
      item &&
      typeof item === "object" &&
      typeof item.date === "string" &&
      Number.isFinite(Number(item.time)) &&
      Number(item.time) >= 0
    ).map(item => ({
      ...item,
      time: Number(item.time)
    }));
  } catch (error) {
    console.error("讀取日記資料失敗：", error);
    return [];
  }
}

let diaries = loadDiaries();

const validThemes = [
  "forest",
  "school",
  "pet",
  "cafe",
  "minimal"
];

function loadTheme() {
  const saved = localStorage.getItem("studyTheme");
  return validThemes.includes(saved) ? saved : "school";
}

let currentTheme = loadTheme();

function saveData() {
  try {
    localStorage.setItem(
      "studyDiaries",
      JSON.stringify(diaries)
    );
  } catch (error) {
    console.error("儲存資料失敗：", error);
    alert("資料儲存失敗，請確認瀏覽器儲存空間是否足夠。");
  }
}

function todayString() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;

  return new Date(d.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

// ======================================
// 頁面切換
// ======================================

function showPage(pageId) {
  const target = document.getElementById(pageId);

  if (!target || !target.classList.contains("page")) {
    return;
  }

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.pageTarget === pageId
    );
  });

  if (pageId === "stats") {
    updateStats();
  }

  if (pageId === "home") {
    updateHome();
  }

  if (pageId === "diary") {
    renderDiaries();
  }

  closeMobileMenu();
}

// ======================================
// 五種主題切換
// ======================================

function changeTheme(theme) {
  if (!validThemes.includes(theme)) return;

  document.body.className = "theme-" + theme;

  currentTheme = theme;

  try {
    localStorage.setItem("studyTheme", theme);
  } catch (error) {
    console.error("主題儲存失敗：", error);
  }

  // updateThemeSelection();
}

function updateThemeSelection() {
  document.querySelectorAll(".theme-option").forEach(button => {
    const selected = button.dataset.theme === currentTheme;

    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

// 載入上次使用的主題
changeTheme(currentTheme);

// ======================================
// 手機版選單
// ======================================

function closeMobileMenu() {
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");

  sidebar.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

function toggleMobileMenu() {
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");

  const isOpen = sidebar.classList.toggle("open");

  menuToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );
}

// ======================================
// 讀書計時器
// ======================================

let timerInterval = null;
let remainingSeconds = 25 * 60;
let totalSeconds = 25 * 60;
let timerRunning = false;

function updateTimerDisplay() {
  const min = Math.floor(remainingSeconds / 60);
  const sec = remainingSeconds % 60;

  document.getElementById("timerDisplay").textContent =
    String(min).padStart(2, "0") + ":" +
    String(sec).padStart(2, "0");
}

function startTimer() {
  if (timerRunning) return;

  if (remainingSeconds <= 0) {
    return;
  }

  timerRunning = true;

  document.getElementById("timerStatus").textContent =
    "📚 專心讀書中，加油！";

  timerInterval = setInterval(() => {
    remainingSeconds--;

    updateTimerDisplay();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;

      saveTimerRecord(totalSeconds);

      remainingSeconds = totalSeconds;

      updateTimerDisplay();

      document.getElementById("timerStatus").textContent =
        "🎉 太棒了！完成今天的讀書任務！";

      updateHome();

      if (
        document.getElementById("stats").classList.contains("active")
      ) {
        updateStats();
      }

      alert("讀書時間完成！記得休息一下喔！");
    }
  }, 1000);
}

function pauseTimer() {
  if (!timerRunning) return;

  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;

  const elapsed = totalSeconds - remainingSeconds;

  if (elapsed > 0) {
    saveTimerRecord(elapsed);
    totalSeconds = remainingSeconds;
  }

  document.getElementById("timerStatus").textContent =
    "計時已暫停，已完成時間已經保存。";

  updateHome();

  if (
    document.getElementById("stats").classList.contains("active")
  ) {
    updateStats();
  }
}

function resetTimer() {
  const minutes = Number(
    document.getElementById("timerMinutes").value
  );

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 300
  ) {
    alert("請輸入1至300之間的整數分鐘！");
    return;
  }

  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;

  totalSeconds = minutes * 60;
  remainingSeconds = totalSeconds;

  updateTimerDisplay();

  document.getElementById("timerStatus").textContent =
    "準備好就開始今天的讀書任務吧！";
}

function setPomodoro() {
  document.getElementById("timerMinutes").value = 25;
  resetTimer();
}

// 儲存計時紀錄，保留實際秒數換算結果
function saveTimerRecord(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;

  diaries.push({
    id: Date.now() + Math.random(),
    date: todayString(),
    subject: document.getElementById("timerSubject").value,
    content: "讀書計時紀錄",
    time: Math.round(seconds / 60 * 10) / 10,
    note: "透過讀書計時器完成的學習時間。"
  });

  saveData();
}

// ======================================
// 每日讀書紀錄
// ======================================

document.getElementById("diaryDate").value = todayString();

function addDiary() {
  const date = document.getElementById("diaryDate").value;
  const subject = document.getElementById("diarySubject").value;
  const content = document.getElementById("diaryContent").value.trim();
  const time = Number(document.getElementById("diaryTime").value);
  const note = document.getElementById("diaryNote").value.trim();

  if (
    !date ||
    !content ||
    !Number.isInteger(time) ||
    time <= 0
  ) {
    alert("請填寫日期、學習內容及正確的讀書時間！");
    return;
  }

  if (date > todayString()) {
    alert("日期不能設定為未來日期！");
    return;
  }

  diaries.push({
    id: Date.now() + Math.random(),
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

  if (
    document.getElementById("stats").classList.contains("active")
  ) {
    updateStats();
  }

  alert("讀書紀錄儲存成功！🌷");
}

function renderDiaries() {
  const list = document.getElementById("diaryList");
  const count = document.getElementById("diaryCount");

  list.innerHTML = "";

  const sorted = [...diaries].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  count.textContent = "共 " + sorted.length + " 筆紀錄";

  if (sorted.length === 0) {
    const empty = document.createElement("p");
    empty.textContent =
      "目前還沒有讀書紀錄，開始記錄今天的努力吧！";

    list.appendChild(empty);
    return;
  }

  sorted.forEach(item => {
    const card = document.createElement("div");
    card.className = "diary-item";

    const title = document.createElement("h3");
    title.textContent = item.subject + "｜" + item.content;

    const date = document.createElement("p");
    date.textContent = "📅 日期：" + item.date;

    const time = document.createElement("p");
    time.textContent = "⏱️ 學習時間：" + item.time + " 分鐘";

    const note = document.createElement("p");
    note.textContent =
      "💭 心得：" + (item.note || "尚未填寫");

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "刪除紀錄";

    del.addEventListener("click", () => {
      deleteDiary(item.id);
    });

    card.append(title, date, time, note, del);
    list.appendChild(card);
  });
}

function deleteDiary(id) {
  if (!confirm("確定要刪除這筆讀書紀錄嗎？")) {
    return;
  }

  diaries = diaries.filter(item => item.id !== id);

  saveData();
  renderDiaries();
  updateStats();
  updateHome();
}

// ======================================
// 學習統計
// ======================================

function getTotal(items) {
  return items.reduce(
    (sum, item) => sum + Number(item.time || 0),
    0
  );
}

function getDateRange() {
  const today = new Date();
  const day = today.getDay();

  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const dateKey = date => {
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
      .toISOString()
      .slice(0, 10);
  };

  return {
    today: todayString(),
    monday: dateKey(monday),
    month: todayString().slice(0, 7)
  };
}

let weeklyChart = null;
let subjectChart = null;

function updateStats() {
  const range = getDateRange();

  const todayData = diaries.filter(item =>
    item.date === range.today
  );

  const weekData = diaries.filter(item =>
    item.date >= range.monday &&
    item.date <= range.today
  );

  const monthData = diaries.filter(item =>
    item.date.startsWith(range.month) &&
    item.date <= range.today
  );

  const todayTime = getTotal(todayData);
  const weekTime = getTotal(weekData);
  const monthTime = getTotal(monthData);

  document.getElementById("statToday").textContent =
    todayTime + " 分鐘";

  document.getElementById("statWeek").textContent =
    (weekTime / 60).toFixed(1) + " 小時";

  document.getElementById("statMonth").textContent =
    (monthTime / 60).toFixed(1) + " 小時";

  // 最近七天統計
  const labels = [];
  const values = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const offset = date.getTimezoneOffset() * 60000;

    const key = new Date(date.getTime() - offset)
      .toISOString()
      .slice(0, 10);

    labels.push(key.slice(5));

    values.push(
      getTotal(
        diaries.filter(item => item.date === key)
      ) / 60
    );
  }

  // Chart.js 未載入時顯示提示
  if (typeof Chart === "undefined") {
    showChartNotice();
    return;
  }

  const weeklyCanvas = document.getElementById("weeklyChart");
  const subjectCanvas = document.getElementById("subjectChart");

  if (weeklyChart) {
    weeklyChart.destroy();
    weeklyChart = null;
  }

  weeklyChart = new Chart(weeklyCanvas, {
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
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "小時"
          }
        }
      }
    }
  });

  // 各科讀書時間
  const subjects = {};

  monthData.forEach(item => {
    subjects[item.subject] =
      (subjects[item.subject] || 0) + item.time;
  });

  if (subjectChart) {
    subjectChart.destroy();
    subjectChart = null;
  }

  const subjectLabels = Object.keys(subjects);
  const subjectValues = Object.values(subjects);

  if (subjectLabels.length === 0) {
    const context = subjectCanvas.getContext("2d");
    context.clearRect(
      0,
      0,
      subjectCanvas.width,
      subjectCanvas.height
    );

    showEmptySubjectNotice();
    return;
  }

  removeChartNotice();

  subjectChart = new Chart(subjectCanvas, {
    type: "doughnut",
    data: {
      labels: subjectLabels,
      datasets: [{
        data: subjectValues,
        backgroundColor: [
          "#6489aa",
          "#83b7a1",
          "#e6bc79",
          "#a99bc8",
          "#df9696",
          "#9ca9b2"
        ]
      }]
    },
    options: {
      responsive: true
    }
  });
}

function showChartNotice() {
  document.querySelectorAll(".chart-card").forEach(card => {
    let notice = card.querySelector(".chart-notice");

    if (!notice) {
      notice = document.createElement("p");
      notice.className = "chart-notice";
      card.appendChild(notice);
    }

    notice.textContent =
      "圖表程式載入失敗，請確認網路連線後重新整理頁面。";
  });
}

function showEmptySubjectNotice() {
  const card = document
    .getElementById("subjectChart")
    .closest(".chart-card");

  let notice = card.querySelector(".chart-notice");

  if (!notice) {
    notice = document.createElement("p");
    notice.className = "chart-notice";
    card.appendChild(notice);
  }

  notice.textContent =
    "本月還沒有學習紀錄，新增日記後就會顯示各科統計。";
}

function removeChartNotice() {
  document.querySelectorAll(".chart-notice").forEach(notice => {
    notice.remove();
  });
}

// ======================================
// 首頁今日數據
// ======================================

function updateHome() {
  const today = todayString();

  const todayData = diaries.filter(item =>
    item.date === today
  );

  const todayTime = getTotal(todayData);

  // 只計算今天以前的學習日期
  const days = new Set(
    diaries
      .filter(item => item.date <= today)
      .map(item => item.date)
  );

  document.getElementById("todayHours").textContent =
    todayTime + " 分鐘";

  document.getElementById("studyDays").textContent =
    days.size + " 天";

  document.getElementById("todayRecords").textContent =
    todayData.length + " 筆";
}

// ======================================
// 心情推薦功能
// ======================================

const moodRecommendations = [
  {
    keywords: [
      "難過", "傷心", "失落", "哭", "沮喪", "低落"
    ],
    quote:
      "難過的時候不需要勉強自己微笑，給自己一點時間，明天依然有重新開始的機會。",
    song: "告五人｜好不容易"
  },
  {
    keywords: [
      "累", "疲憊", "壓力", "煩", "辛苦", "疲倦"
    ],
    quote:
      "休息不是偷懶，而是為了走更長遠的路。今天辛苦了，記得好好照顧自己。",
    song: "周杰倫｜稻香"
  },
  {
    keywords: [
      "開心", "快樂", "幸福", "興奮", "高興"
    ],
    quote:
      "把今天的快樂好好收藏起來，生活中的小小幸福，就是繼續前進的力量。",
    song: "YOASOBI｜群青"
  },
  {
    keywords: [
      "考試", "成績", "失敗", "不會", "挫折"
    ],
    quote:
      "一次考試不能定義你的價值，重要的不是從來沒有失敗，而是每次遇到挫折後都願意再試一次。",
    song: "五月天｜倔強"
  },
  {
    keywords: [
      "焦慮", "緊張", "擔心", "害怕"
    ],
    quote:
      "不要因為還沒到達終點，就否定現在努力前進的自己。一步一步來，你已經在進步了。",
    song: "蘇打綠｜相信"
  }
];

const defaultRecommendation = {
  quote:
    "每個人的步調都不一樣，不必急著和別人比較。只要持續努力，你一定會看見自己的成長。",
  song: "五月天｜知足"
};

function recommendMood() {
  const mood = document.getElementById("moodInput")
    .value.trim();

  if (!mood) {
    alert("先告訴我你現在的心情吧！💗");
    return;
  }

  let result = defaultRecommendation;

  for (const item of moodRecommendations) {
    if (item.keywords.some(word => mood.includes(word))) {
      result = item;
      break;
    }
  }

  document.getElementById("moodQuote").textContent =
    result.quote;

  document.getElementById("songInfo").innerHTML = "";

  const song = document.createElement("div");
  song.className = "song-box";
  song.textContent = "🎧 " + result.song;

  document.getElementById("songInfo").appendChild(song);

  const youtubeURL =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(result.song + " 官方 MV");

  const youtubeButton =
    document.getElementById("youtubeButton");

  youtubeButton.href = youtubeURL;
  youtubeButton.target = "_blank";
  youtubeButton.rel = "noopener noreferrer";

  document.getElementById("moodResult").hidden = false;
}

// ======================================
// 網站事件綁定
// ======================================

function bindEvents() {
  // 所有頁面導覽按鈕
  document.querySelectorAll("[data-page-target]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      showPage(button.dataset.pageTarget);
    });
  });

  // 計時器
  document.getElementById("startTimer")
    .addEventListener("click", startTimer);

  document.getElementById("pauseTimer")
    .addEventListener("click", pauseTimer);

  document.getElementById("resetTimer")
    .addEventListener("click", resetTimer);

  document.getElementById("pomodoroButton")
    .addEventListener("click", setPomodoro);

  // 修改時間時更新計時器
  document.getElementById("timerMinutes")
    .addEventListener("change", resetTimer);

  // 日記
  document.getElementById("saveDiary")
    .addEventListener("click", addDiary);

  // 心情推薦
  document.getElementById("recommendButton")
    .addEventListener("click", recommendMood);

  // 主題切換
  document.querySelectorAll(".theme-option").forEach(button => {
    button.addEventListener("click", () => {
      changeTheme(button.dataset.theme);
    });
  });

  // 手機選單
  document.getElementById("menuToggle")
    .addEventListener("click", toggleMobileMenu);

  // 日期
  document.getElementById("headerDate").textContent =
    new Intl.DateTimeFormat("zh-TW", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long"
    }).format(new Date());
}

// ======================================
// 網站初始化
// ======================================

function init() {
  bindEvents();

  changeTheme(currentTheme);
  updateTimerDisplay();

  document.getElementById("diaryDate").value =
    todayString();

  renderDiaries();
  updateHome();
}

init();
