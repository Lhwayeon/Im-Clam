
import { firebaseConfig } from "./firebase-config.js";

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  deleteDoc,
  writeBatch
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


/* ========================================
   교사용 Firebase 연결
======================================== */

// 학생용 로그인과 교사용 로그인 분리
const teacherApp = initializeApp(
  firebaseConfig,
  "teacher"
);

const auth = getAuth(teacherApp);
const db = getFirestore(teacherApp);

const $ = id => document.getElementById(id);

let unsubscribeResults = null;
let unsubscribeJournals = null;

let managing = false;
let authorized = false;
let resetting = false;
let authVersion = 0;

let resultsConnected = false;
let journalsConnected = false;


/* ========================================
   8가지 엔딩 정보
======================================== */

const ENDINGS = [
  {
    id: "death",
    name: "재첩의 사망",
    color: "#FF7974"
  },
  {
    id: "collapse",
    name: "생태계 붕괴",
    color: "#F5A052"
  },
  {
    id: "isolation",
    name: "서식지 고립",
    color: "#AD8DE5"
  },
  {
    id: "pollution",
    name: "수질 오염 위기",
    color: "#FFD447"
  },
  {
    id: "critical",
    name: "위태로운 생존",
    color: "#F49DB9"
  },
  {
    id: "unstable",
    name: "불안정한 생존",
    color: "#61C9D8"
  },
  {
    id: "recovery",
    name: "생태계 회복",
    color: "#83D45D"
  },
  {
    id: "coexistence",
    name: "인간과 생태계의 공존",
    color: "#4CA5F5"
  }
];


/* ========================================
   교사 로그인
======================================== */

$("loginForm").addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    const email = $("teacherEmail").value.trim();
    const password = $("teacherPassword").value;

    $("loginError").textContent = "";
    $("loginBtn").disabled = true;
    $("loginBtn").textContent = "로그인 중...";

    try {

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    } catch (error) {

      console.error("교사 로그인 실패:", error);

      $("loginError").textContent =
        "이메일 또는 비밀번호를 확인해 주세요.";

    } finally {

      $("loginBtn").disabled = false;
      $("loginBtn").textContent = "로그인 ▶";

    }

  }
);


/* ========================================
   관리자 권한 확인
======================================== */

onAuthStateChanged(auth, async user => {

  const version = ++authVersion;

  authorized = false;

  stopRealtime();

  $("dashboard").hidden = true;
  $("loginScreen").hidden = false;

  if (!user) {
    return;
  }

  try {

    const adminDoc = await getDoc(
      doc(db, "admins", user.uid)
    );

    if (version !== authVersion) return;

    if (
      !adminDoc.exists() ||
      adminDoc.data().role !== "teacher"
    ) {

      $("loginError").textContent =
        "교사 권한이 없는 계정입니다.";

      await signOut(auth);
      return;

    }

    authorized = true;

    $("loginError").textContent = "";
    $("teacherPassword").value = "";

    $("loginScreen").hidden = true;
    $("dashboard").hidden = false;

    startRealtime();

  } catch (error) {

    if (version !== authVersion) return;

    console.error("관리자 권한 확인 실패:", error);

    $("loginError").textContent =
      "관리자 권한을 확인할 수 없습니다.";

    await signOut(auth);

  }

});


/* ========================================
   실시간 연결 상태
======================================== */

function setConnection(text, state) {

  $("connectionStatus").textContent = text;

  const status = document.querySelector(
    ".live-status"
  );

  status.classList.remove(
    "connected",
    "error"
  );

  if (state) {
    status.classList.add(state);
  }

}

function updateConnection() {

  if (resultsConnected && journalsConnected) {

    setConnection(
      "실시간 연결",
      "connected"
    );

  } else {

    setConnection(
      "서버 연결 확인 중",
      ""
    );

  }

}

function updateTime() {

  $("lastUpdated").textContent =
    new Date().toLocaleTimeString("ko-KR");

}


/* ========================================
   Firebase 실시간 데이터 구독
======================================== */

function startRealtime() {

  stopRealtime();

  resultsConnected = false;
  journalsConnected = false;

  renderResults([]);
  renderJournals([]);

  $("lastUpdated").textContent = "-";

  setConnection("연결 중...", "");

  unsubscribeResults = onSnapshot(

    collection(db, "results"),

    { includeMetadataChanges: true },

    snapshot => {

      if (!authorized) return;

      const results = snapshot.docs.map(
        item => ({
          ...item.data(),
          id: item.id
        })
      );

      renderResults(results);

      resultsConnected =
        !snapshot.metadata.fromCache;

      updateConnection();

      if (resultsConnected) {
        updateTime();
      }

    },

    error => {

      resultsConnected = false;

      console.error("엔딩 결과 연결 실패:", error);

      setConnection(
        "엔딩 데이터 연결 오류",
        "error"
      );

    }

  );


  unsubscribeJournals = onSnapshot(

    collection(db, "journals"),

    { includeMetadataChanges: true },

    snapshot => {

      if (!authorized) return;

      const journals = snapshot.docs.map(
        item => ({
          ...item.data(),
          id: item.id
        })
      );

      renderJournals(journals);

      journalsConnected =
        !snapshot.metadata.fromCache;

      updateConnection();

      if (journalsConnected) {
        updateTime();
      }

    },

    error => {

      journalsConnected = false;

      console.error("의견 연결 실패:", error);

      setConnection(
        "의견 데이터 연결 오류",
        "error"
      );

    }

  );

}

function stopRealtime() {

  if (unsubscribeResults) {

    unsubscribeResults();
    unsubscribeResults = null;

  }

  if (unsubscribeJournals) {

    unsubscribeJournals();
    unsubscribeJournals = null;

  }

}


/* ========================================
   엔딩 결과 실시간 집계
======================================== */

function renderResults(results) {

  const counts = {};

  ENDINGS.forEach(ending => {
    counts[ending.id] = 0;
  });

  results.forEach(result => {

    if (
      Object.prototype.hasOwnProperty.call(
        counts,
        result.ending
      )
    ) {

      counts[result.ending]++;

    }

  });

  const total = Object.values(counts)
    .reduce((sum, count) => sum + count, 0);

  $("totalResults").textContent = total;
  $("chartTotal").textContent = total;

  renderChart(counts, total);
  renderLegend(counts, total);

}


/* ========================================
   도넛 그래프 생성
======================================== */

function renderChart(counts, total) {

  const chart = $("endingChart");

  if (total === 0) {

    chart.style.background = "#ded3b8";

    chart.setAttribute(
      "aria-label",
      "아직 집계된 엔딩이 없습니다."
    );

    return;

  }

  let position = 0;
  const segments = [];

  ENDINGS.forEach(ending => {

    const count = counts[ending.id];

    if (count === 0) return;

    const percent = count / total * 100;

    const start = position;
    position += percent;

    segments.push(
      `${ending.color} ${start}% ${position}%`
    );

  });

  chart.style.background =
    `conic-gradient(${segments.join(", ")})`;

  chart.setAttribute(
    "aria-label",
    ENDINGS.map(ending =>
      `${ending.name} ${counts[ending.id]}명`
    ).join(", ")
  );

}


/* ========================================
   엔딩별 인원 및 비율 표시
======================================== */

function renderLegend(counts, total) {

  const legend = $("endingLegend");

  legend.replaceChildren();

  ENDINGS.forEach(ending => {

    const count = counts[ending.id];

    const percent = total
      ? (count / total * 100).toFixed(1)
      : "0.0";

    const row = document.createElement("div");
    row.className = "legend-row";

    const color = document.createElement("span");
    color.className = "legend-color";
    color.style.background = ending.color;

    const name = document.createElement("span");
    name.className = "legend-name";
    name.textContent = ending.name;

    const number = document.createElement("span");
    number.className = "legend-count";
    number.textContent = `${count}명`;

    const ratio = document.createElement("span");
    ratio.className = "legend-percent";
    ratio.textContent = `${percent}%`;

    row.append(
      color,
      name,
      number,
      ratio
    );

    legend.appendChild(row);

  });

}


/* ========================================
   학생 의견 실시간 표시
======================================== */

function renderJournals(journals) {

  const wall = $("opinionWall");

  $("totalJournals").textContent =
    journals.length;

  $("emptyOpinions").hidden =
    journals.length > 0;

  // 최신 의견을 앞쪽에 배치
  journals.sort((a, b) => {

    const timeA =
      a.updatedAt?.toMillis?.() || 0;

    const timeB =
      b.updatedAt?.toMillis?.() || 0;

    return timeB - timeA;

  });

  // 기존 의견을 유지하여 화면 깜빡임 방지
  const existing = new Map(

    [...wall.querySelectorAll(".opinion-item")]
      .map(item => [
        item.dataset.uid,
        item
      ])

  );

  const currentIds = new Set(
    journals.map(journal => journal.id)
  );

  existing.forEach((item, uid) => {

    if (!currentIds.has(uid)) {
      item.remove();
    }

  });

  journals.forEach((journal, index) => {

    let item = existing.get(journal.id);

    if (!item) {

      item = createOpinion(journal);

    } else {

      item.querySelector(
        ".opinion-text"
      ).textContent = journal.memo || "";

      item.querySelector(
        ".opinion-name"
      ).textContent = `— ${journal.name || "이름 없음"}`;

    }

    const current =
      wall.querySelectorAll(".opinion-item")[index];

    if (current !== item) {

      wall.insertBefore(
        item,
        current || null
      );

    }

  });

}


/* ========================================
   개별 학생 의견 생성
======================================== */

function createOpinion(journal) {

  const item = document.createElement("div");

  item.className = "opinion-item";
  item.dataset.uid = journal.id;

  const text = document.createElement("p");

  text.className = "opinion-text";
  text.textContent = journal.memo || "";

  const name = document.createElement("span");

  name.className = "opinion-name";
  name.textContent =
    `— ${journal.name || "이름 없음"}`;

  const remove = document.createElement("button");

  remove.className = "delete-opinion";
  remove.textContent = "의견 삭제";

  remove.addEventListener("click", async () => {

    if (!authorized || resetting) return;

    const studentName = name.textContent;

    const confirmed = confirm(
      `${studentName} 학생의 의견을 삭제할까요?`
    );

    if (!confirmed) return;

    remove.disabled = true;

    try {

      await deleteDoc(
        doc(db, "journals", journal.id)
      );

    } catch (error) {

      console.error("의견 삭제 실패:", error);

      alert("의견을 삭제하지 못했습니다.");

      remove.disabled = false;

    }

  });

  item.append(
    text,
    name,
    remove
  );

  return item;

}


/* ========================================
   의견 관리 모드
======================================== */

function setManageMode(value) {

  managing = value;

  $("opinionWall").classList.toggle(
    "managing",
    managing
  );

  $("manageBtn").setAttribute(
    "aria-pressed",
    String(managing)
  );

  $("manageBtn").textContent = managing
    ? "의견 관리 종료"
    : "의견 관리";

}

$("manageBtn").addEventListener("click", () => {

  if (!authorized) return;

  setManageMode(!managing);

});


/* ========================================
   전체 화면 전환
======================================== */

$("fullscreenBtn").addEventListener(
  "click",
  async () => {

    try {

      if (!document.fullscreenElement) {

        await document.documentElement
          .requestFullscreen();

      } else {

        await document.exitFullscreen();

      }

    } catch (error) {

      alert(
        "전체 화면 전환을 지원하지 않는 환경입니다."
      );

    }

  }
);

document.addEventListener(
  "fullscreenchange",
  () => {

    $("fullscreenBtn").textContent =
      document.fullscreenElement
        ? "⛶ 전체 화면 종료"
        : "⛶ 전체 화면";

  }
);


/* ========================================
   학급 데이터 전체 초기화
======================================== */

$("resetBtn").addEventListener(
  "click",
  async () => {

    if (!authorized || resetting) return;

    const first = confirm(

      "모든 학생의 엔딩 결과와 공유 의견을 " +
      "삭제할까요?\n\n" +
      "삭제된 데이터는 복구할 수 없습니다."

    );

    if (!first) return;

    const second = prompt(

      "정말 초기화하려면 아래에 " +
      "'초기화'를 입력해 주세요."

    );

    if (second?.trim() !== "초기화") {

      return;

    }

    resetting = true;

    $("resetBtn").disabled = true;
    $("logoutBtn").disabled = true;

    $("resetBtn").textContent =
      "초기화 중...";

    try {

      const [results, journals] =
        await Promise.all([

          getDocs(collection(db, "results")),

          getDocs(collection(db, "journals"))

        ]);

      const documents = [

        ...results.docs,
        ...journals.docs

      ];

      // Firebase 일괄 삭제 제한을 고려하여 분할
      for (
        let i = 0;
        i < documents.length;
        i += 400
      ) {

        const batch = writeBatch(db);

        documents
          .slice(i, i + 400)
          .forEach(item => {

            batch.delete(item.ref);

          });

        await batch.commit();

      }

      setManageMode(false);

      alert(
        "학급 데이터 초기화가 완료되었습니다."
      );

    } catch (error) {

      console.error("초기화 실패:", error);

      alert(
        "초기화 중 오류가 발생했습니다. " +
        "일부 데이터가 삭제되었을 수 있습니다."
      );

    } finally {

      resetting = false;

      $("resetBtn").disabled = false;
      $("logoutBtn").disabled = false;

      $("resetBtn").textContent =
        "학급 데이터 초기화";

    }

  }
);


/* ========================================
   교사 로그아웃
======================================== */

$("logoutBtn").addEventListener(
  "click",
  async () => {

    if (resetting) return;

    try {

      await signOut(auth);

      authorized = false;

      stopRealtime();

      setManageMode(false);

      renderResults([]);
      renderJournals([]);

      $("dashboard").hidden = true;
      $("loginScreen").hidden = false;

    } catch (error) {

      console.error("로그아웃 실패:", error);

      alert("로그아웃하지 못했습니다.");

    }

  }
);


/* 초기 그래프 생성 */

renderResults([]);
