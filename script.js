// 資料儲存
function readStoredDiaries() {
  try {
    const value = JSON.parse(localStorage.getItem("studyDiaries") || "[]");
    return Array.isArray(value) ? value.filter(item =>
      item && typeof item.date === "string" &&
      Number.isFinite(Number(item.time)) && Number(item.time) >= 0
    ).map(item => ({
      id: item.id ?? (Date.now() + Math.random()),
      date: item.date,
      subject: String(item.subject || "其他"),
      content: String(item.content || "讀書紀錄"),
      time: Number(item.time),
      note: String(item.note || "")
    })) : [];
  } catch (error) {
    console.warn("讀取學習紀錄失敗，已使用空白紀錄。", error);
    return [];
  }
}

let diaries = readStoredDiaries();
let currentTheme = localStorage.getItem("studyTheme") || "school";
const validThemes = ["forest", "school", "pet", "cafe", "minimal"];

if (!validThemes.includes(currentTheme)) {
  currentTheme = "school";
}

function saveData() {
  try {
    localStorage.setItem("studyDiaries", JSON.stringify(diaries));
  } catch (error) {
    alert("資料儲存失敗，可能是瀏覽器儲存空間不足或設定限制。請先備份重要紀錄。");
    console.error("儲存學習紀錄失敗：", error);
  }
}

function todayString() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

// ======================================
// 頁面切換
// ======================================

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const targetPage = document.getElementById(pageId);
  if (!targetPage) return;

  targetPage.classList.add("active");

  // 每個功能頁套用不同的場景色調，避免切換頁面時背景完全相同。
  document.body.dataset.activePage = pageId;

  document.querySelectorAll("[data-page-target]").forEach(button => {
    if (button.classList.contains("nav-btn")) {
      button.classList.toggle("active", button.dataset.pageTarget === pageId);
    }
  });

  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");

  if (pageId === "stats") {
    updateStats();
  }

  if (pageId === "home") {
    updateHome();
  }

  if (pageId === "diary") {
    renderDiaries();
  }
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
    console.warn("無法儲存主題設定。", error);
  }

  document.querySelectorAll(".theme-option").forEach(button => {
    const selected = button.dataset.theme === theme;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

// 載入上次使用的主題
changeTheme(currentTheme);

// ======================================
// 讀書計時器
// ======================================

let timerInterval = null;
let remainingSeconds = 25 * 60;
let totalSeconds = 25 * 60;
let timerRunning = false;
let savedSeconds = 0; // 本次計時中，已經儲存的秒數
let endTime = 0;      // 預計結束的時間點（毫秒）

function updateTimerDisplay() {
  const min = Math.floor(remainingSeconds / 60);
  const sec = remainingSeconds % 60;

  document.getElementById("timerDisplay").textContent =
    String(min).padStart(2, "0") + ":" +
    String(sec).padStart(2, "0");
}

// 依實際時間計算剩餘秒數，手機鎖屏或電腦休眠後仍然準確
function syncRemaining() {
  if (!timerRunning) return;
  remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  updateTimerDisplay();
}

// 只儲存尚未儲存過的時間，避免重複或遺失
function saveProgress() {
  syncRemaining();
  const unsaved = totalSeconds - remainingSeconds - savedSeconds;
  if (unsaved <= 0) return;

  saveTimerRecord(unsaved);
  savedSeconds += unsaved;
  updateHome();
}

function stopTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function tick() {
  syncRemaining();
  if (remainingSeconds > 0) return;

  saveProgress();
  stopTimer();

  remainingSeconds = totalSeconds;
  savedSeconds = 0;
  updateTimerDisplay();

  document.getElementById("timerStatus").textContent =
    "🎉 太棒了！完成今天的讀書任務！";

  alert("讀書時間完成！記得休息一下喔！");
}

function startTimer() {
  if (timerRunning) return;
  if (remainingSeconds <= 0) return;

  timerRunning = true;
  endTime = Date.now() + remainingSeconds * 1000;

  document.getElementById("timerStatus").textContent =
    "📚 專心讀書中，加油！";

  timerInterval = setInterval(tick, 250);
}

function pauseTimer() {
  if (!timerRunning) return;

  saveProgress();
  stopTimer();

  document.getElementById("timerStatus").textContent =
    "計時已暫停，已完成時間已經保存。";
}

function resetTimer() {
  const minutes = Number(document.getElementById("timerMinutes").value);

  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300) {
    alert("請輸入1至300之間的整數分鐘！");
    return;
  }

  // 重設前先保存已經讀過的時間
  saveProgress();
  stopTimer();

  totalSeconds = minutes * 60;
  remainingSeconds = totalSeconds;
  savedSeconds = 0;

  updateTimerDisplay();

  document.getElementById("timerStatus").textContent =
    "準備好就開始今天的讀書任務吧！";
}

// 關閉或重新整理頁面時，保存尚未儲存的時間
window.addEventListener("pagehide", saveProgress);

function setPomodoro() {
  document.getElementById("timerMinutes").value = 25;
  resetTimer();
}

function saveTimerRecord(seconds) {
  // 以小數分鐘保存，避免不足一分鐘的專注時間直接被捨去。
  const minutes = Math.round((seconds / 60) * 100) / 100;
  if (minutes <= 0) return;

  diaries.push({
    id: Date.now() + Math.random(),
    date: todayString(),
    subject: document.getElementById("timerSubject").value,
    content: "讀書計時紀錄",
    time: minutes,
    note: "透過讀書計時器完成的學習時間。"
  });

  saveData();
}

// 初始顯示
document.getElementById("timerMinutes").addEventListener(
  "change",
  resetTimer
);

updateTimerDisplay();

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

  if (!date || !content || !Number.isInteger(time) || time <= 0) {
    alert("請填寫日期、學習內容及正確的讀書時數！");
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

  alert("讀書紀錄儲存成功！🌷");
}

function renderDiaries() {
  const list = document.getElementById("diaryList");
  const count = document.getElementById("diaryCount");

  list.innerHTML = "";

  const sorted = [...diaries].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  if (count) {
    count.textContent = "共 " + sorted.length + " 筆紀錄";
  }

  if (sorted.length === 0) {
    list.innerHTML = "<p>目前還沒有讀書紀錄，開始記錄今天的努力吧！</p>";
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
    const displayTime = Number(item.time).toLocaleString("zh-TW", {
      maximumFractionDigits: 2
    });
    time.textContent = "⏱️ 學習時間：" + displayTime + " 分鐘";

    const note = document.createElement("p");
    note.textContent = "💭 心得：" + (item.note || "尚未填寫");

    const del = document.createElement("button");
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
// 學習統計
// ======================================

function getTotal(items) {
  const sum = items.reduce((total, item) => total + item.time, 0);
  return Math.round(sum * 100) / 100;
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
      .toISOString().slice(0, 10);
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
      .toISOString().slice(0, 10);

    labels.push(key.slice(5));

    values.push(
      getTotal(diaries.filter(item => item.date === key)) / 60
    );
  }

  if (weeklyChart) weeklyChart.destroy();
  if (subjectChart) subjectChart.destroy();

  if (typeof Chart === "undefined") {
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

    return;
  }

  document.querySelectorAll(".chart-notice").forEach(node => node.remove());

  weeklyChart = new Chart(
    document.getElementById("weeklyChart"),
    {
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
    }
  );

  // 各科讀書時間
  const subjects = {};

  monthData.forEach(item => {
    subjects[item.subject] =
      (subjects[item.subject] || 0) + item.time;
  });

  subjectChart = new Chart(
    document.getElementById("subjectChart"),
    {
      type: "doughnut",
      data: {
        labels: Object.keys(subjects).length
          ? Object.keys(subjects)
          : ["尚無紀錄"],
        datasets: [{
          data: Object.keys(subjects).length
            ? Object.values(subjects)
            : [1],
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
    }
  );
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
// 心情推薦功能：依文字情緒分類，歌曲跨次不重複
// ======================================

const moodPools = [
  {
    type: "sad",
    keywords: [
      "難過", "傷心", "失落", "哭", "沮喪",
      "低落", "委屈", "孤單", "失望"
    ],
    quote: "不用急著讓自己好起來。先照顧現在的感受，給自己一點空間，慢慢來也沒關係。",
    songs: [
      "告五人｜好不容易",
      "田馥甄｜小幸運",
      "A-Lin｜有一種悲傷",
      "陳綺貞｜旅行的意義"
    ]
  },
  {
    type: "tired",
    keywords: [
      "累", "疲憊", "壓力", "煩", "辛苦",
      "疲倦", "想休息", "忙", "沒力氣"
    ],
    quote: "休息也是照顧自己的重要方式。今天先把步調放慢，完成一點點就很棒了。",
    songs: [
      "周杰倫｜稻香",
      "盧廣仲｜魚仔",
      "蘇打綠｜你在煩惱什麼",
      "理想混蛋｜愚者"
    ]
  },
  {
    type: "happy",
    keywords: [
      "開心", "快樂", "幸福", "興奮",
      "高興", "期待", "滿足", "順利", "有趣"
    ],
    quote: "把今天的小小快樂收藏起來，這些閃閃發亮的時刻值得被記住。",
    songs: [
      "YOASOBI｜群青",
      "告五人｜愛人錯過",
      "理想混蛋｜不是因為天氣晴朗才愛你",
      "五月天｜派對動物"
    ]
  },
  {
    type: "study",
    keywords: [
      "考試", "成績", "失敗", "不會", "挫折",
      "考不好", "讀不完", "作業", "報告", "讀書"
    ],
    quote: "一次的結果不能代表全部的你。把大目標拆成小步驟，先完成眼前能做的一件事。",
    songs: [
      "五月天｜倔強",
      "周杰倫｜聽媽媽的話",
      "蘇打綠｜相信",
      "YOASOBI｜祝福"
    ]
  },
  {
    type: "anxious",
    keywords: [
      "焦慮", "緊張", "擔心", "害怕",
      "不安", "慌", "恐慌", "怕", "忐忑"
    ],
    quote: "先慢慢呼吸，專注在眼前的一小步。你不需要一次解決所有事情。",
    songs: [
      "蘇打綠｜相信",
      "蔡健雅｜Beautiful Love",
      "田馥甄｜日常",
      "五月天｜溫柔"
    ]
  },
  {
    type: "angry",
    keywords: [
      "生氣", "憤怒", "不爽", "討厭",
      "煩躁", "火大"
    ],
    quote: "情緒可以先被看見，不必立刻做出回應。讓自己安靜一下，再決定下一步。",
    songs: [
      "五月天｜倔強",
      "林俊傑｜裂縫中的陽光",
      "A-Lin｜給我一個理由忘記",
      "告五人｜唯一"
    ]
  }
];

const neutralMoodPool = [
  {
    quote: "不需要每天都有明確答案，照自己的步調前進就好。",
    songs: [
      "盧廣仲｜魚仔",
      "蘇打綠｜小情歌",
      "梁靜茹｜勇氣",
      "蔡健雅｜Letting Go"
    ]
  },
  {
    quote: "今天願意停下來整理心情，就是照顧自己的開始。",
    songs: [
      "五月天｜知足",
      "田馥甄｜日常",
      "周杰倫｜晴天",
      "告五人｜披星戴月的想你"
    ]
  }
];

let usedMoodSongs = [];
let lastMoodCategory = "";
let lastMoodSong = "";

function chooseUnusedSong(songs) {
  let available = songs.filter(song =>
    !usedMoodSongs.includes(song)
  );

  if (available.length === 0) {
    // 同一類歌曲用完後才重置該類；仍優先避開上一首。
    usedMoodSongs = usedMoodSongs.filter(song =>
      !songs.includes(song)
    );

    available = songs.filter(song =>
      song !== lastMoodSong
    );
  }

  const selected =
    available[Math.floor(Math.random() * available.length)] ||
    songs[0];

  usedMoodSongs.push(selected);
  lastMoodSong = selected;

  return selected;
}

function clearMoodResult() {
  const result = document.getElementById("moodResult");
  const songInfo = document.getElementById("songInfo");
  const quote = document.getElementById("moodQuote");

  if (songInfo) {
    songInfo.replaceChildren();
  }

  if (quote) {
    quote.textContent = "";
  }

  if (result) {
    result.hidden = true;
  }

  const link = document.getElementById("youtubeButton");

  if (link) {
    link.removeAttribute("href");
  }
}

function findMood(mood) {
  // 先處理否定詞：「不開心」視為難過，「不累」則不算疲累
  const text = mood.toLowerCase()
    .replace(/(不|沒有|沒)(太|很|怎麼|那麼)?(開心|快樂|高興|幸福|順利|滿足)/g, "難過")
    .replace(/(不|沒有|沒)(太|很|怎麼|那麼)?(累|難過|傷心|焦慮|緊張|擔心|生氣|害怕)/g, "");

  const hits = moodPools.flatMap(pool =>
    pool.keywords
      .filter(word => text.includes(word))
      .map(word => ({ pool, word }))
  );

  // 較長的詞優先，例如「煩躁」不會只被當成「煩」
  const best = hits.find(hit =>
    !hits.some(other => other.word !== hit.word && other.word.includes(hit.word))
  );

  return best?.pool;
}

function recommendMood() {
  const input = document.getElementById("moodInput");
  const mood = input.value.trim();

  // 每次送出前先清除上一輪歌曲，避免舊歌殘留。
  clearMoodResult();

  if (!mood) {
    alert("先告訴我你現在的心情吧！💗");
    return;
  }

  const matched = findMood(mood);

  const fallback =
    neutralMoodPool[Math.floor(Math.random() * neutralMoodPool.length)];

  const category = matched || fallback;
  const song = chooseUnusedSong(category.songs);

  lastMoodCategory = matched ? matched.type : "neutral";

  document.getElementById("moodQuote").textContent =
    category.quote;

  const songInfo = document.getElementById("songInfo");
  const songBox = document.createElement("div");

  songBox.className = "song-box";
  songBox.textContent = "🎧 " + song;

  songInfo.appendChild(songBox);

  const youtubeButton = document.getElementById("youtubeButton");

  youtubeButton.href =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(song + " 官方 MV");

  youtubeButton.target = "_blank";
  youtubeButton.rel = "noopener noreferrer";

  document.getElementById("moodResult").hidden = false;
}

// 使用者開始改寫心情時，立即清空上一輪歌曲與推薦內容。
document.getElementById("moodInput").addEventListener(
  "input",
  clearMoodResult
);

// ======================================
// 網站初始化與介面事件
// ======================================

document.querySelectorAll("[data-page-target]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    showPage(button.dataset.pageTarget);
  });
});

document.getElementById("startTimer").addEventListener(
  "click",
  startTimer
);

document.getElementById("pauseTimer").addEventListener(
  "click",
  pauseTimer
);

document.getElementById("resetTimer").addEventListener(
  "click",
  resetTimer
);

document.getElementById("pomodoroButton").addEventListener(
  "click",
  setPomodoro
);

document.getElementById("saveDiary").addEventListener(
  "click",
  addDiary
);

document.getElementById("recommendButton").addEventListener(
  "click",
  recommendMood
);

document.querySelectorAll(".theme-option").forEach(button => {
  button.addEventListener("click", () => {
    changeTheme(button.dataset.theme);
  });
});

const menuToggle = document.getElementById("menuToggle");

menuToggle.addEventListener("click", () => {
  const sidebar = document.getElementById("sidebar");
  const isOpen = sidebar.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

const headerDate = document.getElementById("headerDate");

headerDate.textContent = new Intl.DateTimeFormat("zh-TW", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long"
}).format(new Date());

renderDiaries();
updateHome();
changeTheme(currentTheme);
updateTimerDisplay();
