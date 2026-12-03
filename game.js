'use strict';
/* =====================================================================
   1. 에셋 경로 (이미지·BGM·효과음·폰트는 모두 여기서만 관리)
   파일이 없어도 게임은 대체 배경/이모지로 정상 작동합니다.
   ===================================================================== */
const ASSETS = {
  font: 'assets/fonts/Moneygraphy-Pixel.ttf', // 실제 적용은 style.css 의 @font-face 에서 같은 경로를 사용
    bg: {
    title: 'assets/backgrounds/title-bg.png',
    clean: 'assets/backgrounds/clean-river.png',
    early: 'assets/backgrounds/early.png',
    industrial: 'assets/backgrounds/industrial-river.png',
    polluted: 'assets/backgrounds/polluted-river.png',
    restored: 'assets/backgrounds/restored-river.png'
  },
  clam: {
    default: 'assets/characters/clam-default.png', happy: 'assets/characters/clam-happy.png',
    sad: 'assets/characters/clam-sad.png', angry: 'assets/characters/clam-angry.png',
    scared: 'assets/characters/clam-scared.png', tired: 'assets/characters/clam-tired.png',
    sick: 'assets/characters/clam-sick.png', dead: 'assets/characters/clam-dead.png'
  },
  icons: {
    s: 'assets/icons/survival-icon.png', w: 'assets/icons/water-icon.png', h: 'assets/icons/habitat-icon.png',
    warning: 'assets/icons/warning-icon.png', history: 'assets/icons/history-icon.png'
  },
  popups: {
    history: 'assets/popups/history-popup-bg.png', event: 'assets/popups/event-popup-bg.png', ending: 'assets/popups/ending-popup-bg.png'
  },
  history: { industry: 'assets/history/industrialization-1970s.png' },
  endings: {
    recovery: 'assets/endings/ending-recovery.png', crisis: 'assets/endings/ending-crisis.png',
    isolation: 'assets/endings/ending-isolation.png', coexistence: 'assets/endings/ending-coexistence.png',
    death: 'assets/endings/ending-death.png'
  },
    audio: {
    title: 'assets/audio/title-bgm.mp3', clean: 'assets/audio/clean-river-bgm.mp3',
    early: 'assets/audio/clean-river-bgm.mp3',
    industrial: 'assets/audio/industrial-bgm.mp3', polluted: 'assets/audio/polluted-bgm.mp3',
    restored: 'assets/audio/restored-bgm.mp3', ending: 'assets/audio/ending-bgm.mp3'
  },
  sfx: { click: 'assets/audio/sfx-click.mp3', good: 'assets/audio/sfx-good.mp3', bad: 'assets/audio/sfx-bad.mp3', warn: 'assets/audio/sfx-warn.mp3' }
};

/* 이미지가 없을 때 쓰는 대체 배경색 */
const BG_FALLBACK = {
  title: 'linear-gradient(#8fe8f0,#2aa3b8 62%,#c9b27c 63%)',
  clean: 'linear-gradient(#8fe8f0,#2aa3b8 62%,#c9b27c 63%)',
  early: 'linear-gradient(#8fe8f0,#2aa3b8 62%,#c9b27c 63%)',
  industrial: 'linear-gradient(#9ab8a8,#4a7f80 62%,#8a7a58 63%)',
  polluted: 'linear-gradient(#6d6a48,#3f4b3a 62%,#4e4430 63%)',
  restored: 'linear-gradient(#a8f2e8,#37c0b0 62%,#d8c88a 63%)'
};

/* =====================================================================
   2. 수업 자료 데이터 (제목·설명·이미지·출처를 자유롭게 수정)
   실제 사진/신문 자료는 ASSETS.history.industry 경로에 PNG로 넣어 주세요.
   ===================================================================== */
const HISTORY = {
  title: '1960~70년대 사상 공업화의 시작',
  image: ASSETS.history.industry,
  text: '사상 지역은 국가 주도 공업지구로 발전하게 되면서 1970~1980년대 정부의 공업단지 조성과 기반시설 확충 정책에 따라 중소기업 중심으로 활발하게 운영되었어',
};

/* 산업화 이벤트로 즉시 적용되는 변화 / 이후 선택마다 이어지는 오염 */
const INDUSTRY_EFFECT = { s: -15, w: -20, h: -22 };
const POST_DRIFT = { w: -2 };
const WARN_LEVEL = 30;
const NAMES = { s: '생존력', w: '수질', h: '서식지' };

/* =====================================================================
   3. 게임 진행 데이터 — e: 지표 변화량, tag: eco(환경 보전) / dev(개발 우선) / mix(절충)
   ===================================================================== */
const STAGES = [
        // 1회차: 산업화 이전의 낙동강
  { text: '아직 대규모 공업단지가 들어서기 전의 낙동강이야.\n어디에 자리를 잡고 사는게 좋을까?', choices: [
    { t: '물이 깨끗하고 물살이 적당한 모래톱에 자리 잡는다', e: { s: 3, w: 3, h: 2 }, tag: 'eco' },
    { t: '먹이가 풍부하지만 생활하수가 유입되는 마을 근처에 자리 잡는다', e: { s: 4, w: -5, h: 0 }, tag: 'mix' },
    { t: '물이 깨끗하지만 모래톱이 좁은 곳에 자리 잡는다', e: { s: -2, w: 5, h: -4 }, tag: 'mix' } ] },

  // 2회차: 산업화의 시작과 공장 건설
  { text: '경제 성장을 위해 낙동강 주변에 공장을 건설하려고 해. 공장이 들어서면 일자리가 늘어나지만 강의 환경도 달라질거야!', choices: [
    { t: '모래톱과 습지를 보존하고 공장을 강에서 떨어진 곳에 건설한다', e: { s: -2, w: -4, h: 0 }, tag: 'eco' },
    { t: '공업용수를 쉽게 확보할 수 있도록 강 바로 옆에 공장을 건설한다', e: { s: -6, w: -10, h: -8 }, tag: 'dev' },
    { t: '강 주변에 공장을 건설하되 일부 습지를 보호 구역으로 지정한다', e: { s: -3, w: -6, h: -3 }, tag: 'mix' } ] },

  // 3회차: 산업화와 도시화
  { text: '공장에 일자리가 생기면서 많은 사람이 도시로 모였어. 그 때문일까?주택이 늘어나고 생활하수가 강으로 흘러들어와!', choices: [
    { t: '기존 주거 지역을 활용하고 생활하수 처리 시설을 설치한다', e: { s: -1, w: -2, h: 0 }, tag: 'eco' },
    { t: '늘어나는 인구를 수용하기 위해 강 주변까지 주택을 건설한다', e: { s: -7, w: -10, h: -9 }, tag: 'dev' },
    { t: '주택을 확충하되 강 주변의 녹지와 모래톱을 보존한다', e: { s: -4, w: -7, h: -2 }, tag: 'mix' } ] },
     
    // 보너스 퀴즈 1
  { quiz: true,
    question: '1962년 정부가 주도하는 이 계획에 따라 노동집약적 경공업을 중심으로 공업화가 본격화 됐어, 이 계획의 이름은 뭘까?',
    answers: ['경제개발계획'],
    explanation: '1962년 정부가 주도하는 경제개발계획에 따라 노동집약적 경공업 중심으로 공업화가 본격화 되었고, 낙동강 주변에는 공업단지가 조성되면서 공업화가 진행되었어.',
    reward: { s: 5, w: 5, h: 5 },
    penalty: { s: -5, w: -5, h: -5 }
  },

    // 4회차: 공업화의 확대와 공장 폐수
  { text: '공장이 늘어나면서 제대로 처리되지 않은 폐수가 낙동강으로 흘러들어오고 있어. 물이 탁해지고 숨쉬기가 힘들어!', choices: [
    { t: '공장에 폐수 처리 시설을 설치한다', e: { w: 5, s: 2, h: -3 }, tag: 'eco' },
    { t: '생산 비용을 줄이기 위해 폐수 처리 없이 공장을 가동한다', e: { w: -12, s: -7, h: -5 }, tag: 'dev' },
    { t: '폐수의 영향을 적게 받는 모래톱으로 이동한다', e: { w: 2, s: 4, h: -5 }, tag: 'mix' } ] },
    
    { history: true },

      // 5회차: 공업화와 하천 개발
  { text: '공업 시설과 도시를 확장하기 위해 강 주변의 모래톱과 습지를 개발하려고 하나봐. 내가 살아갈 공간이 점점 줄어들고 있어!', choices: [
    { t: '남아 있는 모래톱과 습지를 보호한다', e: { h: 3, s: 2, w: -3 }, tag: 'eco' },
    { t: '공업 시설을 확충하기 위해 모래톱과 습지를 매립한다', e: { h: -12, s: -8, w: -5 }, tag: 'dev' },
    { t: '개발 지역을 피해 오염이 적은 좁은 모래톱으로 이동한다', e: { w: 5, s: 1, h: -4 }, tag: 'mix' } ] },

  // 6회차: 하천 구조와 서식지 변화
  { text: '홍수를 예방하고 도시를 보호하기 위해 제방을 건설한대. 하지만 내가 살아가는 모래톱과 얕은 물가가 사라질거야!', choices: [
    { t: '자연형 제방을 조성하고 모래톱을 보존한다', e: { h: 4, s: 2, w: -2 }, tag: 'eco' },
    { t: '콘크리트 제방을 건설하고 하천을 직선화한다', e: { h: -10, w: -4, s: -6 }, tag: 'dev' },
    { t: '제방을 건설하되 물의 흐름이 원활한 생태 구간을 확보한다', e: { w: 4, s: 3, h: -3 }, tag: 'mix' } ] },
   
    // 보너스 퀴즈 2
  { quiz: true,
    question: '국가의 성장을 위해 특정 지역에 오염과 희생이 전개된 곳을 뭐라고 부를까?',
    answers: ['희생지대'],
    explanation: '희생지대는 국가의 경제 성장을 위해 특정 지역에 오염과 희생이 전개된 곳을 의미해.',
    reward: { s: 5, w: 5, h: 5 },
    penalty: { s: -5, w: -5, h: -5 }
  },

      // 7회차: 하천 생태계 훼손
  { text: '오염과 하천 개발이 계속되면서 물고기와 수생 생물이 줄어들고 있어... 내가 살아갈 수 있는 환경도 점점 줄어들고 있어!', choices: [
    { t: '오염 물질의 배출을 줄이고 수질을 개선한다', e: { w: 6, h: -3, s: 2 }, tag: 'eco' },
    { t: '생태계 보호보다 공장의 생산량 확대를 우선한다', e: { w: -10, h: -8, s: -7 }, tag: 'dev' },
    { t: '공장 가동을 유지하면서 남아 있는 모래톱을 보호한다', e: { w: -4, h: 3, s: 1 }, tag: 'mix' } ] },

  // 8회차: 재첩 개체 수 감소
  { text: '수질 오염과 서식지 감소로 내 친구들이 급격히 사라지고 있어... 재첩을 채취하며 살아가는 주민들도 어려움을 겪고 있대!', choices: [
    { t: '재첩 채취를 일시적으로 중단하고 보호 구역을 지정한다', e: { h: 4, s: 5, w: 0 }, tag: 'eco' },
    { t: '주민들의 생계를 위해 재첩 채취를 계속한다', e: { h: -5, s: -10, w: 0 }, tag: 'dev' },
    { t: '재첩 채취량을 제한하고 주민들과 하천 정화 활동을 진행한다', e: { h: 1, s: 2, w: 5 }, tag: 'mix' } ] },

  // 9회차: 환경 문제에 대한 사회적 대응
  { text: '낙동강의 오염이 심각해지자 지역 주민과 시민들이 환경 보호 운동을 시작했대. 기업과 정부도 환경 문제에 대응하기 시작했어!', choices: [
    { t: '시민 환경 운동에 동참하고 공장 폐수 배출 규제를 요구한다', e: { w: 12, h: 1, s: 9 }, tag: 'eco' },
    { t: '지역 경제와 일자리를 위해 기존 생산 방식을 유지한다', e: { w: -8, h: -4, s: -5 }, tag: 'dev' },
    { t: '주민과 기업이 협력하여 하천 정화와 서식지 보호 활동을 진행한다', e: { w: 7, h: 5, s: 9 }, tag: 'mix' } ] },
        
    // 보너스 퀴즈 3
  { quiz: true,
    question: '미래 세대의 필요를 충족할 능력을 해치지 않으면서 현재 세대의 필요를 충족하는 발전을 무엇이라고 할까?',
    answers: ['지속 가능한 발전', '지속가능한 발전', '지속가능한발전', '지속 가능 발전', '지속가능발전'],
    explanation: '지속 가능한 발전은 경제 성장과 환경 보호, 사회적 발전을 함께 추구하며 현재 세대와 미래 세대의 삶을 고려하는 발전 방식이야.',
    reward: { s: 5, w: 5, h: 5 },
    penalty: { s: -5, w: -5, h: -5 }
  },

        // 10회차: 환경 정책과 한정된 예산
  { text: '낙동강의 생태계를 되살리기 위해 정부가 환경 개선 예산을 마련했대. 하지만 모든 환경 문제를 한꺼번에 해결하기에는 예산이 부족하다고 하는 거 있지. 어디에 우선 투자할까?', choices: [
    { t: '공장의 폐수 처리 시설을 확충하여 수질을 개선한다', e: { s: 9, w: 16, h: -2 }, tag: 'eco' },
    { t: '훼손된 모래톱과 습지를 복원하여 서식지를 확보한다', e: { s: 8, w: -2, h: 12 }, tag: 'eco' },
    { t: '오염원 관리와 서식지 보호에 예산을 나누어 투자한다', e: { s: 10, w: 7, h: 5 }, tag: 'mix' } ] },

   // 11회차: 하천 생태계 복원
  { text: '낙동강의 생태계를 되살리기 위한 복원 사업이 시작됐대. 하지만 복원에는 많은 비용과 시간이 필요해. 어떤 사업을 우선해야 할까?', choices: [
    { t: '오염된 하천 퇴적물을 제거하여 수질을 개선한다', e: { s: -3, w: 14, h: -4 }, tag: 'eco' },
    { t: '자연형 하천과 모래톱을 복원하여 서식지를 확보한다', e: { s: 7, w: 2, h: 15 }, tag: 'eco' },
    { t: '재첩 채취량을 제한하고 주민들과 재첩 보호 활동을 진행한다', e: { s: 14, w: -2, h: 3 }, tag: 'mix' } ] },

   // 12회차: 인간과 생태계의 공존
  { text: '공업화는 사람들의 삶을 풍요롭게 만들었지만 낙동강의 생태계에도 많은 변화를 가져왔어. 앞으로 인간과 우리가 함께 살아가기 위해 어떤 발전 방향을 선택해야 할까?', choices: [
    { t: '친환경 산업으로 전환하고 공장의 오염 물질 배출을 줄인다', e: { s: 10, w: 15, h: 2 }, tag: 'eco' },
    { t: '하천 생태 보호 구역을 확대하고 자연환경을 장기적으로 복원한다', e: { s: 10, w: 2, h: 13 }, tag: 'eco' },
    { t: '지속 가능한 재첩 채취와 주민 참여형 환경 관리를 추진한다', e: { s: 15, w: 5, h: 5 }, tag: 'mix' } ] }
];


/* =====================================================================
   4. 엔딩 데이터 (img 는 ASSETS.endings 의 키)
   ===================================================================== */
const ENDINGS = {
  death: {
    title: '재첩의 사망 엔딩',
    img: 'death',
    face: 'dead',
    bg: 'polluted',
    desc: '재첩은 더 이상 오염된 강에서 버티지 못했어요. 인간의 삶은 풍요로워졌지만, 재첩에게 공업화는 생존을 위협하는 변화였어요.',
    q: '인간에게 공업화는 발전의 역사였지만, 재첩에게는 어떤 역사였을까요?'
  },

  collapse: {
    title: '생태계 붕괴 엔딩',
    img: 'crisis',
    face: 'sick',
    bg: 'polluted',
    desc: '수질이 악화되고 서식지마저 사라지면서 낙동강의 생태계가 무너졌어요. 재첩은 간신히 살아남았지만 앞으로의 생존을 장담할 수 없어요.',
    q: '인간이 누린 경제적 발전의 이면에는 어떤 생태적 희생이 있었을까요?'
  },

  isolation: {
    title: '서식지 고립 엔딩',
    img: 'isolation',
    face: 'sad',
    bg: 'industrial',
    desc: '수질에 비해 서식지의 회복이 부족했어요. 모래톱과 습지가 줄어들면서 재첩은 좁은 공간에서 살아가게 되었어요.',
    q: '수질을 개선하는 것만으로 훼손된 생태계를 회복할 수 있을까요?'
  },

  pollution: {
    title: '수질 오염 위기 엔딩',
    img: 'crisis',
    face: 'sick',
    bg: 'polluted',
    desc: '재첩이 살아갈 공간은 남아 있지만 수질 오염 문제가 해결되지 않았어요. 재첩은 오염된 물속에서 힘겹게 살아가고 있어요.',
    q: '서식지를 보호하는 것만으로 생물의 생존을 보장할 수 있을까요?'
  },

  critical: {
    title: '위태로운 생존 엔딩',
    img: 'crisis',
    face: 'tired',
    bg: 'industrial',
    desc: '낙동강의 환경은 조금씩 나아지고 있지만 재첩은 공업화 과정에서 입은 피해를 충분히 회복하지 못했어요. 생존은 여전히 위태로워요.',
    q: '환경이 개선되더라도 과거에 발생한 생태적 피해는 쉽게 회복될 수 있을까요?'
  },

  unstable: {
    title: '불안정한 생존 엔딩',
    img: 'crisis',
    face: 'sad',
    bg: 'industrial',
    desc: '재첩은 공업화와 환경 오염의 위기를 견뎌냈어요.\n하지만 수질과 서식지는 아직 충분히 회복되지 않았고 지속적인 보호가 필요해요.',
    q: '단순히 살아남는 것과 건강한 환경에서 살아가는 것은 어떻게 다를까요?'
  },

  recovery: {
    title: '생태계 회복 엔딩',
    img: 'recovery',
    face: 'happy',
    bg: 'restored',
    desc: '오염원을 줄이고 훼손된 서식지를 복원하면서 낙동강의 생태계가 회복되기 시작했어요. 재첩도 다시 안정적으로 살아갈 수 있게 되었어요.',
    q: '훼손된 생태계를 회복하기 위해 인간은 어떤 노력과 책임을 감수해야 할까요?'
  },

  coexistence: {
    title: '인간과 생태계의 공존 엔딩',
    img: 'coexistence',
    face: 'happy',
    bg: 'restored',
    desc: '주민과 기업, 정부가 환경 문제를 해결하기 위해 노력했어요. 인간의 삶과 재첩의 생존을 함께 고려하면서 지속 가능한 미래의 가능성을 발견했어요.',
    q: '인간과 자연이 함께 살아가는 발전을 위해 우리는 어떤 선택을 해야 할까요?'
  }
};

/* =====================================================================
   5. 순수 계산 함수 (지표 계산 / 엔딩 판정)
   ===================================================================== */
const clamp = v => Math.max(0, Math.min(100, v));
const newState = () => ({ s: 65, w: 70, h: 70, i: 0, eco: 0, dev: 0, bal: 0, industry: false, warned: {}, log: [], lastD: 0, mood: null });
let S = newState();

function applyEffect(state, e) {
  const old = {
    s: state.s,
    w: state.w,
    h: state.h
  };

  // 지표별 최대 수치
  state.w = Math.max(0, Math.min(90, state.w + (e.w || 0)));
  state.h = Math.max(0, Math.min(90, state.h + (e.h || 0)));
  state.s = Math.max(0, Math.min(85, state.s + (e.s || 0)));

  // 수질과 서식지의 동시 90% 도달 방지
  if (state.w === 90 && state.h === 90) {
    if (state.w - old.w > state.h - old.h) {
      state.h = 89;
    } else if (state.h - old.h > state.w - old.w) {
      state.w = 89;
    } else {
      state.w = 89;
      state.h = 89;
    }
  }

  // 환경 조건에 따른 생존력 상한
  const survivalLimit = Math.min(
    85,
    Math.floor((state.w + state.h) / 2),
    Math.min(state.w, state.h) + 10
  );

  state.s = Math.min(state.s, survivalLimit);

// 환경 패널티 계산
let penalty = 0;

if (state.w <= 0) {
  penalty += 3;
}

if (state.h <= 0) {
  penalty += 3;
}

// 환경 수치가 0%이면 생존력 회복 차단
if (penalty > 0) {
  state.s = Math.min(state.s, old.s);
  state.s = Math.max(0, state.s - penalty);
}

  // 실제 수치 변화량 반환
  return {
    s: state.s - old.s,
    w: state.w - old.w,
    h: state.h - old.h
  };
}

function judgeEnding(st) {
  const { s, w, h, eco, dev, bal } = st;

  // 1. 재첩의 사망
  if (s <= 0) return 'death';

  // 2. 생태계 붕괴
  if (w <= 20 && h <= 20) return 'collapse';

  // 3. 서식지 고립
  if (h <= 25 && h <= w) return 'isolation';

  // 4. 수질 오염 위기
  if (w <= 25) return 'pollution';

  // 5. 위태로운 생존
  if (s <= 25) return 'critical';

  // 6. 인간과 생태계의 공존
  if (s >= 45 && w >= 45 && h >= 45 && bal >= 4) {
    return 'coexistence';
  }

  // 7. 생태계 회복
  if (s >= 50 && w >= 50 && h >= 50) {
    return 'recovery';
  }

  // 8. 불안정한 생존
  return 'unstable';
}

function bgKey() {
  const round = STAGES.slice(0, S.i + 1).filter(st => st.choices).length;

  if (round <= 1) {
    return 'clean';
  }

  if (round <= 3) {
    return 'early';
  }

  if (S.w <= 40) {
    return 'polluted';
  }

  if (round >= 11 && S.w >= 65 && S.h >= 65) {
    return 'restored';
  }

  return 'industrial';
}
function faceNow() {
  if (S.s <= 0) return 'dead'; if (S.mood) return S.mood;
  if (S.s <= WARN_LEVEL) return 'sick'; if (S.h <= WARN_LEVEL) return 'scared'; if (S.w <= WARN_LEVEL) return 'angry';
  if (S.lastD > 0) return 'happy'; if (S.lastD < 0) return 'sad';
  return S.industry ? 'tired' : 'default';
}
const effText = e => Object.keys(e).map(k => `${NAMES[k]} ${e[k] > 0 ? '+' : ''}${e[k]}`).join(' · ');

/* =====================================================================
   6. 화면/이미지 유틸
   ===================================================================== */
const $ = id => document.getElementById(id);
const FACE = { default: '😊', happy: '😆', sad: '😢', angry: '😠', scared: '😱', tired: '😩', sick: '🤒', dead: '💀' };
const FACE_LINE = { default: '너무 평온해ㅎㅎ', happy: '너무 기뻐!', sad: '우울해...', angry: '이건 아니지! 나 화났어!', scared: '엄.. 무서운데;', tired: '이제 좀 힘들어...', sick: '아파…', dead: '안녕...' };
const preloadedClams = {};

function preloadClamImages() {
  Object.entries(ASSETS.clam).forEach(([face, src]) => {
    const img = new Image();
    img.src = src;
    preloadedClams[face] = img;
  });
}

function setImg(box, src, fb) {
  const current = box.querySelector('img');

  // 동일한 이미지가 표시되어 있다면 유지
  if (current && current.getAttribute('src') === src) {
    box.dataset.src = src;
    return;
  }

  box.dataset.src = src;

  const im = new Image();
  im.alt = '';

  // 새 이미지 로딩이 완료되면 교체
  im.onload = () => {
    if (box.dataset.src === src) {
      box.replaceChildren(im);
    }
  };

  // 이미지 로딩에 실패했을 때만 이모지 표시
  im.onerror = () => {
    if (box.dataset.src === src) {
      box.innerHTML = `<span class="fb">${fb}</span>`;
    }
  };

  im.src = src;
}

function setBg(el, key) { el.style.setProperty('--bg', `url("${ASSETS.bg[key]}")`); el.style.setProperty('--fb', BG_FALLBACK[key]); }
function setClam(box, face) { setImg(box, ASSETS.clam[face], `<b>🐚</b><small>${FACE[face]}</small>`); }

// 챕터 전환 애니메이션
function chapterTransition(next) {
  let fade = document.getElementById('chapterFade');

  if (!fade) {
    fade = document.createElement('div');
    fade.id = 'chapterFade';
    document.body.appendChild(fade);
  }

  fade.style.pointerEvents = 'auto';

  // 기존 화면에서 1초간 대기
  setTimeout(() => {

    // 화면이 서서히 어두워짐
    fade.classList.add('fade-in');

    setTimeout(() => {

      // 새로운 챕터 화면으로 전환
      next();

      // 검은 화면에서 잠시 대기
      setTimeout(() => {

        // 새로운 화면이 서서히 나타남
        fade.classList.remove('fade-in');

        setTimeout(() => {
          fade.style.pointerEvents = 'none';
        }, 800);

      }, 300);

    }, 800);

  }, 1000);
}

function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }

/* =====================================================================
   7. 오디오 (BGM 1개 재사용, 같은 곡은 다시 시작하지 않음)
   ===================================================================== */
const Snd = {
  unlocked: false,
  on: true,
  vol: 0.5,
  sfxEnabled: false,

  // BGM 비활성화
  bgm(key) {},

  unlock() {
    this.unlocked = true;
  },

  setOn(v) {
    this.on = v;
  },

  setVol(v) {
    this.vol = v;
  },

  // 효과음 기능 유지 (현재 비활성화)
  sfx(name) {
    if (!this.sfxEnabled) return;
    if (!this.unlocked || !this.on || !ASSETS.sfx[name]) return;

    const a = new window.Audio(ASSETS.sfx[name]);
    a.volume = this.vol;
    a.onerror = () => {};
    a.play().catch(() => {});
  }
};

/* =====================================================================
   8. 팝업
   ===================================================================== */
let modalCb = null;
function modal(html, bgKeyName, cb) {
  const box = $('box'); box.innerHTML = html; modalCb = cb || null;
  box.style.setProperty('--bg', bgKeyName ? `url("${ASSETS.popups[bgKeyName]}")` : 'none');
  $('modal').hidden = false;
  box.querySelectorAll('[data-ok]').forEach(b => b.onclick = closeModal);
}
function closeModal() { $('modal').hidden = true; const cb = modalCb; modalCb = null; if (cb) cb(); }

function showHistory(cb) {
  modal(`<div class="warn-ico" id="hIco"></div><h3>${HISTORY.title}</h3><div class="himg" id="hImg">자료 이미지 영역</div><p>${HISTORY.text}</p>${HISTORY.source ? `<div class="src">${HISTORY.source}</div>` : ''}<button class="btn blue" data-ok>확인 ✓</button>`, 'history', cb);
  setImg($('hIco'), ASSETS.icons.history, '📜');
  const box = $('hImg'), im = new Image(); im.onload = () => { box.innerHTML = ''; box.append(im); }; im.src = HISTORY.image;
}
function showWarnings(list, done) {
  if (!list.length) return done();
  const k = list.shift(), msg = { s: '재첩의 생존이 심각하게 위협받고 있어요!', w: '수질 오염이 심각해졌어요!', h: '재첩의 서식지가 심각하게 줄어들었어요!' }[k];
  Snd.sfx('warn');
  modal(`<div class="warn-ico" id="wIco"></div><h3>${msg}</h3><p>${NAMES[k]} 수치가 ${WARN_LEVEL}% 이하가 되었어요.</p><button class="btn" data-ok>알겠어요</button>`, 'event', () => showWarnings(list, done));
  setImg($('wIco'), ASSETS.icons.warning, '⚠️');
}
function showSettings() {
  if (!Snd.sfxEnabled) {
    modal(`
      <h3>설정</h3>
      <p>현재 사운드 기능은 비활성화되어 있습니다.</p>
      <button class="btn" data-ok>닫기</button>
    `, null);
    return;
  }

  modal(`
    <h3>설정</h3>
    <label>
      <input type="checkbox" id="sOn"
        ${Snd.on ? 'checked' : ''}>
      효과음 켜기
    </label>
    <label>
      효과음 음량
      <input type="range" id="sVol" min="0" max="100"
        value="${Math.round(Snd.vol * 100)}">
    </label>
    <button class="btn" data-ok>닫기</button>
  `, null);

  $('sOn').onchange = e => Snd.setOn(e.target.checked);
  $('sVol').oninput = e => Snd.setVol(e.target.value / 100);
}

/* =====================================================================
   9. 게임 진행
   ===================================================================== */
function initStats() {
  document.querySelectorAll('.stat').forEach(r => setImg(r.querySelector('.ico'), ASSETS.icons[r.dataset.k], { s: '🐚', w: '💧', h: '🌱' }[r.dataset.k]));
}
function tween(el, from, to) {
  const t0 = performance.now();
  (function f(t) { const p = Math.min(1, (t - t0) / 500); el.textContent = Math.round(from + (to - from) * p) + '%'; if (p < 1) requestAnimationFrame(f); })(t0);
}
function paintStat(k, d) {
  const row = document.querySelector(`.stat[data-k=${k}]`);
  const val = row.querySelector('.val');

  const from = parseInt(val.textContent) || 0;

  tween(val, from, S[k]);

  row.querySelector('.bar i').style.width = S[k] + '%';

  row.classList.toggle('low', S[k] <= WARN_LEVEL);

  // 수질 또는 서식지 0%일 때 패널티 표시
  row.classList.toggle(
    'penalty-active',
    (k === 'w' || k === 'h') && S[k] <= 0
  );

  if (d) {
    const f = document.createElement('i');
    f.className = 'd ' + (d > 0 ? 'up' : 'dn');
    f.textContent = (d > 0 ? '+' : '') + d;
    row.append(f);

    setTimeout(() => f.remove(), 1200);
  }
}
function refresh(deltas) {
  ['s', 'w', 'h'].forEach(k => paintStat(k, deltas && deltas[k]));
  setBg($('game'), bgKey()); Snd.bgm(bgKey());

  updateEra();

  setClam($('clam'), faceNow());
}

function updateEra() {
  const round = STAGES.slice(0, S.i + 1).filter(st => st.choices).length;

  let era;

  if (round <= 1) {
    era = '공업화 이전의 낙동강';
  } else if (round <= 3) {
    era = '공업화의 시작';
  } else if (round <= 6) {
    era = '공업화의 확대';
  } else if (round <= 8) {
    era = '공업화와 생태계 위기';
  } else if (round <= 10) {
    era = '환경 문제 인식과 대응';
  } else {
    era = '지속 가능한 발전을 향하여';
  }

  $('era').textContent = `현재 시대: ${era}`;
}

preloadClamImages();

const ERA_INTROS = [
  {
    title: '공업화 이전의 낙동강',
    bg: 'clean',
    face: 'happy',
    text: '안녕! 나는 낙동강에 살고 있는 재첩이야.\n아직 이곳에는 대규모 공업단지가 들어서기 전이야.\n앞으로 나와 함께 낙동강의 변화를 살펴보자!'
  },
  {
    title: '공업화의 시작',
    bg: 'early',
    face: 'default',
    text: '강 주변에 공장과 새로운 마을이 들어서기 시작했어.\n사람들의 생활은 어떻게 달라질까?\n그리고 내가 사는 낙동강은 어떻게 변하게 될까?'
  },
  {
    title: '공업화의 확대',
    bg: 'industrial',
    face: 'scared',
    text: '공장이 점점 많아지고 공업화가 빠르게 진행되고 있어.\n사람들의 생활은 편리해지고 있지만,\n우리가 살아가는 환경도 달라지고 있어.'
  },
  {
    title: '공업화와 생태계 위기',
    bg: 'polluted',
    face: 'sick',
    text: '강물이 오염되고 우리가 살아갈 공간도 줄어들고 있어.\n재첩을 채취하며 살아가는 사람들도 어려움을 겪고 있대.\n우리는 이 위기를 극복할 수 있을까?'
  },
  {
    title: '환경 문제 인식과 대응',
    bg: 'industrial',
    face: 'tired',
    text: '사람들이 환경 문제의 심각성을 알아차리기 시작했어.\n깨끗한 낙동강을 되찾으려면\n어떤 노력이 필요할까?'
  },
  {
    title: '지속 가능한 발전을 향하여',
    bg: 'industrial',
    face: 'default',
    text: '이제 사람들의 생활과 자연환경을 함께 생각해야 해.\n인간과 재첩이 함께 살아갈 수 있는 낙동강을\n우리의 선택으로 만들어 보자!'
  }
];

let typingTimer = null;

function typeText(element, text, speed = 55, onDone) {
  clearTimeout(typingTimer);

  element.textContent = '';

  const letters = Array.from(text);
  let index = 0;

  function typing() {
    if (index < letters.length) {
      element.textContent += letters[index];
      index++;

      typingTimer = setTimeout(typing, speed);
    } else {
      typingTimer = null;

      if (onDone) onDone();
    }
  }

  typing();
}

function showEraIntro(index, next) {
  const intro = ERA_INTROS[index];

  $('introChapter').textContent =
    `CHAPTER ${String(index + 1).padStart(2, '0')}`;

  $('introEra').textContent = intro.title;

  setBg($('eraIntro'), intro.bg);

  setClam($('introClam'), intro.face);

  $('introNext').style.visibility = 'hidden';

  $('introNext').textContent = '이야기 시작하기 ▶';

  show('eraIntro');

  typeText($('introText'), intro.text, 45, () => {
    $('introNext').style.visibility = 'visible';
  });

  $('introNext').onclick = () => {
    clearTimeout(typingTimer);
    Snd.sfx('click');
    next();
  };
}

// 현재까지 소개한 챕터 번호
let currentChapter = -1;

let speechChapter = -1;

// 재첩 말풍선 순차 진행
function playClamSpeech(chapter, text, onDone) {
  const speech = $('clamSpeech');
  const bubble = $('bubble');
  const next = $('speechNext');
  const choices = $('choices');

  const isNewChapter = speechChapter !== chapter;

  speechChapter = chapter;

  const pages = isNewChapter
    ? [
        {
          phase: 'chapter',
          text: `CHAPTER ${String(chapter + 1).padStart(2, '0')}`
        },
        {
          phase: 'title',
          text: ERA_INTROS[chapter].title
        },
        {
          phase: 'story',
          text: text
        }
      ]
    : [
        {
          phase: 'story',
          text: text
        }
      ];

  let page = 0;
  let typing = false;

  choices.classList.remove('reveal');
  choices.classList.add('waiting');

  $('dialog').textContent = '';
  $('dialog').hidden = true;

  function finishTyping() {
    clearTimeout(typingTimer);
    typingTimer = null;

    bubble.textContent = pages[page].text;
    typing = false;

    // 마지막 대사 출력 완료
    if (page === pages.length - 1) {
      next.hidden = true;
      speech.onclick = null;
      speech.style.cursor = 'default';

      choices.classList.remove('waiting');
      choices.classList.add('reveal');

      if (onDone) onDone();
    } else {
      next.hidden = false;
    }
  }

  function showPage() {
    speech.dataset.phase = pages[page].phase;

    bubble.textContent = '';
    bubble.style.whiteSpace = 'pre-line';

    next.hidden = true;
    typing = true;

    typeText(
      bubble,
      pages[page].text,
      55,
      finishTyping
    );
  }

  speech.style.cursor = 'pointer';

  speech.onclick = () => {
    Snd.sfx('click');

    // 타이핑 중 터치하면 현재 문장 완성
    if (typing) {
      finishTyping();
      return;
    }

    // 다음 대사로 이동
    if (page < pages.length - 1) {
      page++;
      showPage();
    }
  };

  showPage();
}

// 회차에 따른 챕터 구분
function getChapter(round) {
  if (round <= 1) return 0;
  if (round <= 3) return 1;
  if (round <= 6) return 2;
  if (round <= 8) return 3;
  if (round <= 10) return 4;
  return 5;
}

function startGame() {
  S = newState();

  currentChapter = -1;
  speechChapter = -1;

  clearTimeout(typingTimer);
  typingTimer = null;

  Snd.unlock();
  Snd.sfx('click');

  render();
}

function render() {
  const st = STAGES[S.i];

  if (S.s <= 0 || !st) return endGame();

  const round = STAGES.slice(0, S.i + 1)
    .filter(stage => stage.choices).length;

  const chapter = getChapter(round);

  // 새로운 챕터 소개 화면
  if (chapter !== currentChapter) {
    const firstChapter = currentChapter === -1;

    currentChapter = chapter;

    const openChapter = () => {
      showEraIntro(chapter, () => {
        show('game');
        refresh();
        render();
      });
    };

    if (firstChapter) {
      openChapter();
    } else {
      chapterTransition(openChapter);
    }

    return;
  }

  updateEra();

  setBg($('game'), bgKey());
  Snd.bgm(bgKey());

  // 이전 말풍선 상태 초기화
  clearTimeout(typingTimer);
  typingTimer = null;

  $('clamSpeech').dataset.phase = 'story';
  $('clamSpeech').onclick = null;
  $('clamSpeech').style.cursor = 'default';

  $('speechNext').hidden = true;
  $('dialog').hidden = false;
  $('dialog').textContent = '';

  const box = $('choices');

  box.classList.remove('waiting', 'reveal');
  box.innerHTML = '';

  // 역사 자료 및 보너스 퀴즈
  if (st.history) return historyEvent();
  if (st.quiz) return quizIntro(st);

  // 일반 선택지 숨김
  box.classList.add('waiting');

  // 선택지 생성
  st.choices.forEach((c, n) => {
    const b = document.createElement('button');

    b.className = 'btn choice choice-card';

b.dataset.choice = n;

b.innerHTML = `

  <div class="choice-content">

    <div class="choice-number">
      CHOICE ${String(n + 1).padStart(2, '0')}
    </div>

    <div class="choice-description">
      ${c.t}
    </div>

    <div class="choice-divider"></div>

    <div class="choice-effects">
  ${[
    ['s', 'survival-icon.png', '생존력'],
    ['w', 'water-icon.png', '수질'],
    ['h', 'habitat-icon.png', '서식지']
  ].map(([key, icon, name]) => {
    const value = c.e[key] || 0;

    const color =
      value > 0 ? 'positive' :
      value < 0 ? 'negative' : 'neutral';

    return `
      <span class="effect-chip ${color}"
            title="${name}">
        <img src="assets/icons/${icon}" alt="${name}">
        <b>${value > 0 ? '+' : ''}${value}</b>
      </span>
    `;
  }).join('')}
</div>

  </div>
`;

b.onclick = () => choose(n);

box.append(b);
  });

  // 재첩 말풍선 실행
  playClamSpeech(chapter, st.text, () => {
    $('dialog').hidden = false;

    $('dialog').textContent =
      `${FACE_LINE[faceNow()]} 어떻게 할까? (${round}/${STAGES.filter(st => st.choices).length})`;
  });
}

function quizIntro(st) {
  $('bubble').textContent = '보물상자를 발견했어!';
  $('choices').innerHTML = '';
  $('dialog').textContent =
    '뭐가 들었는지 우리 살펴볼까?!';

  const popup = document.createElement('div');
  popup.id = 'quizIntroPopup';

  popup.innerHTML = `
    <div class="bonus-intro">

      <div class="bonus-heading">
        BONUS QUIZ
      </div>

      <div class="bonus-subtitle">
        낙동강에서 보물상자를 발견했어!
      </div>

      <button id="openBonusQuiz"
              class="treasure-button"
              aria-label="보물상자 열기">

        <div class="treasure-glow"></div>

        <span class="treasure-star star1">✦</span>
        <span class="treasure-star star2">✦</span>
        <span class="treasure-star star3">✧</span>
        <span class="treasure-star star4">✦</span>
        <span class="treasure-star star5">✧</span>
        <span class="treasure-star star6">✦</span>

        <img
          class="treasure-image"
          src="assets/icons/treasure-closed.png"
          alt="보물상자"
        >

      </button>

      <div class="treasure-guide">
        터치하여 보물상자 열기 ▲
      </div>

    </div>
  `;

  document.body.appendChild(popup);

  $('openBonusQuiz').onclick = () => {
    $('openBonusQuiz').disabled = true;

    Snd.sfx('click');

    popup.classList.add('opening');

    const chest = popup.querySelector('.treasure-image');

    chest.src = 'assets/icons/treasure-open.png';

    setTimeout(() => {
      popup.classList.add('closing');

      setTimeout(() => {
        popup.remove();
        quizEvent(st);
      }, 400);

    }, 900);
  };
}

function quizEvent(st) {
  const quizNumber = STAGES.slice(0, S.i + 1)
    .filter(x => x.quiz).length;

  $('bubble').style.whiteSpace = 'normal';

  $('bubble').innerHTML = `
    <div class="quiz-heading">
      BONUS QUIZ ${String(quizNumber).padStart(2, '0')} / 03
    </div>

    <div id="quizQuestion" class="quiz-question"></div>

    <div id="quizRewards" class="quiz-rewards" hidden>

      <div class="quiz-reward positive">
        <div class="quiz-reward-label">정답 보상</div>
        <div class="quiz-reward-value">
          <img src="assets/icons/survival-icon.png" alt="생존력">
          <img src="assets/icons/water-icon.png" alt="수질">
          <img src="assets/icons/habitat-icon.png" alt="서식지">
          <b>+5</b>
        </div>
      </div>

      <div class="quiz-reward negative">
        <div class="quiz-reward-label">오답 감점</div>
        <div class="quiz-reward-value">
          <img src="assets/icons/survival-icon.png" alt="생존력">
          <img src="assets/icons/water-icon.png" alt="수질">
          <img src="assets/icons/habitat-icon.png" alt="서식지">
          <b>-5</b>
        </div>
      </div>

    </div>
  `;

  $('dialog').textContent = '';

  const box = $('choices');

  box.innerHTML = `
    <div id="quizAnswerCard" class="quiz-answer-card" hidden>

      <div class="quiz-answer-label">
        YOUR ANSWER
      </div>

      <div class="quiz-answer-title">
        정답을 입력해 주세요!
      </div>

      <input id="quizAnswer"
        type="text"
        placeholder="정답 입력"
        autocomplete="off"
        disabled>

      <div id="quizInputGuide" aria-live="polite"></div>

      <button class="btn" id="quizSubmit" disabled>
        정답 제출 ▶
      </button>

    </div>
  `;

  const input = $('quizAnswer');
  const submit = $('quizSubmit');

  let submitted = false;

  // 문제 타이핑 효과
  typeText($('quizQuestion'), st.question, 45, () => {
    $('quizRewards').hidden = false;
    $('quizAnswerCard').hidden = false;

    input.disabled = false;
    submit.disabled = false;

    $('dialog').textContent = '';
  });

  const checkAnswer = () => {
    if (submitted || input.disabled) return;

    const answer = input.value.trim().replace(/\s+/g, '');

    if (!answer) {
      $('quizInputGuide').textContent =
        '정답을 입력해 주세요!';
      input.focus();
      return;
    }

    submitted = true;
    input.disabled = true;
    submit.disabled = true;

    const correct = st.answers.some(
      a => a.replace(/\s+/g, '') === answer
    );

    const effect = correct ? st.reward : st.penalty;
    const d = applyEffect(S, effect);

    S.lastD = d.s + d.w + d.h;
    S.mood = null;

    Snd.sfx(correct ? 'good' : 'bad');
    refresh(d);

    // 생존력 0%이면 즉시 사망 엔딩
    if (S.s <= 0) {
      endGame();
      return;
    }

    // 정답 및 오답 화면 효과
    const flash = document.createElement('div');

    flash.className = correct
      ? 'quiz-flash correct'
      : 'quiz-flash incorrect';

    document.body.appendChild(flash);

    setTimeout(() => flash.remove(), 800);

    $('bubble').innerHTML = `
      <div class="quiz-result ${correct ? 'correct' : 'incorrect'}">
        ${correct ? 'CORRECT!' : 'INCORRECT'}
      </div>

      <div id="quizResultText" class="quiz-result-text"></div>
    `;

    $('quizResultText').textContent = correct
      ? '정답이야!'
      : `오답이야!\n정답: ${st.answers[0]}`;

    $('dialog').textContent =
      `${st.explanation}\n→ ${effText(d)}`;

    box.innerHTML = `
      <button class="btn quiz-next" id="quizNext">
        다음 회차로 이동 ▶
      </button>
    `;

    $('quizNext').onclick = () => {
      $('quizNext').disabled = true;

      warnThen(() => {
        S.i++;
        render();
      });
    };
  };

  submit.onclick = checkAnswer;

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      checkAnswer();
    }
  });
}

function historyEvent() {
  $('bubble').textContent =
  '강 주변에 공업단지가 조성되고 있어!\n도착한 역사 자료를 확인해보자.';
  $('dialog').textContent = '역사 자료가 도착했어…';
  Snd.bgm('industrial');

  $('choices').innerHTML = `
    <button id="historyMail" class="history-mail">
      <span class="mail-envelope">
        <img src="assets/icons/mail-icon.png" alt="역사 자료">
      </span>
      <span class="mail-title">새로운 역사 자료 도착!</span>
      <span class="mail-guide">▲ 클릭하여 열람하기</span>
    </button>
  `;

  function openHistory() {
    showHistory(() => {
    const before = { s: S.s, w: S.w, h: S.h };

applyEffect(S, INDUSTRY_EFFECT);

// 산업화 직후 지표별 최대 수치 제한
S.s = Math.min(S.s, 45);
S.w = Math.min(S.w, 45);
S.h = Math.min(S.h, 45);

// 변경된 환경 조건에 맞춰 생존력 상한 재계산
S.s = Math.min(
  S.s,
  Math.floor((S.w + S.h) / 2),
  Math.min(S.w, S.h) + 10
);

// 실제 피해량 계산
const d = {
  s: S.s - before.s,
  w: S.w - before.w,
  h: S.h - before.h
}; S.industry = true; S.mood = 'scared'; S.lastD = -1;
    refresh(d); $('game').classList.add('shake'); setTimeout(() => $('game').classList.remove('shake'), 400);
    let penaltyMsg = '';

if (S.w <= 0) {
  penaltyMsg += '\n⚠ 수질 0%: 심각한 수질 오염으로 생존력 -5 패널티';
}

if (S.h <= 0) {
  penaltyMsg += '\n⚠ 서식지 0%: 서식 공간 상실로 생존력 -5 패널티';
}

$('dialog').textContent =
  `공업화가 시작되었어요! (${effText(d)})`;

// 공업화 피해로 생존력이 0%가 되면 즉시 사망
if (S.s <= 0) {
  endGame();
  return;
}

setTimeout(() => warnThen(() => {
  S.mood = null;
  S.i++;
  render();
}), 900);
    });
  }

  $('historyMail').onclick = () => {
    $('historyMail').disabled = true;
    openHistory();
  };
}

function choose(n) {
  const c = STAGES[S.i].choices[n];

  document.querySelectorAll('#choices .choice-card')
    .forEach((b, index) => {

      b.disabled = true;

      if (index === n) {
        b.classList.add('selected');
      } else {
        b.classList.add('unselected');
      }

    });
  const e = Object.assign({}, c.e);
  let drift = '';
  if (S.industry) { e.w = (e.w || 0) + POST_DRIFT.w; drift = ` / 오염 계속 유입 수질 ${POST_DRIFT.w}`; }
  const d = applyEffect(S, e);
  S.lastD = d.s + d.w + d.h; S.mood = null;
  if (c.tag === 'eco') S.eco++; else if (c.tag === 'dev') S.dev++; else S.bal++;
  S.log.push(c.t);
  Snd.sfx(S.lastD >= 0 ? 'good' : 'bad');
  refresh(d);
  let penaltyMsg = '';

if (S.w <= 0) {
  penaltyMsg += '\n⚠ 수질 0%: 심각한 수질 오염으로 생존력 -5 패널티';
}

if (S.h <= 0) {
  penaltyMsg += '\n⚠ 서식지 0%: 서식 공간 상실로 생존력 -5 패널티';
}

$('dialog').textContent =
  `「${c.t}」\n→ ${effText(d)}\n${FACE_LINE[faceNow()]}`;

  // 생존력 0%이면 대기 시간 없이 즉시 사망
if (S.s <= 0) {
  endGame();
  return;
}

setTimeout(() => warnThen(() => {
  S.i++;
  render();
}), 2100);
}
function warnThen(next) {
  // 생존력 0%이면 경고창 없이 즉시 사망
  if (S.s <= 0) {
    endGame();
    return;
  }

  const list = ['s', 'w', 'h'].filter(
    k => S[k] <= WARN_LEVEL && !S.warned[k]
  );

  list.forEach(k => S.warned[k] = true);
  setClam($('clam'), faceNow());

  showWarnings(list, () => {
    if (S.s <= 0) {
      endGame();
      return;
    }

    next();
  });
}

/* =====================================================================
   10. 엔딩 / 다시하기
   ===================================================================== */
function endGame() {
  const id = judgeEnding(S), E = ENDINGS[id];

  // Firebase에 엔딩 결과 자동 전송
  if (window.clamFirebase?.saveEnding) {
    window.clamFirebase.saveEnding(id)
      .catch(error => {
        console.error("엔딩 결과 전송 실패:", error);
      });
  } else {
    console.error("Firebase 연결을 확인해 주세요.");
  }

  setBg($('ending'), E.bg);
  Snd.bgm('ending');
  show('ending');

  $('endTitle').textContent = E.title;

  setImg(
    $('endClam'),
    ASSETS.clam[E.face],
    `<b>🐚</b><small>${FACE[E.face]}</small>`
  );

  $('endDesc').textContent = E.desc;

  $('endStats').innerHTML = ['s', 'w', 'h']
    .map(k => `<span>${NAMES[k]} ${S[k]}%</span>`)
    .join('');

  $('endQ').textContent = E.q;

  // 기존 선택 기록 제거
  const oldReport = document.getElementById('endReport');
  if (oldReport) oldReport.remove();

  // 학생의 선택 기록 생성
  const report = document.createElement('div');
  report.id = 'endReport';

  report.innerHTML = `
    <h3>나의 공업화 여정</h3>
    <p>전체 12회차 중 ${S.log.length}회차 진행</p>

    <div class="end-choice-summary">
      <span>🌱 환경 보호 ${S.eco}회</span>
      <span>🏭 개발 중심 ${S.dev}회</span>
      <span>🤝 절충형 ${S.bal}회</span>
    </div>

    <details class="end-choice-log">
      <summary>나의 선택 기록 확인하기 ▼</summary>
      <ol>
        ${S.log.map(t => `<li>${t}</li>`).join('')}
      </ol>
    </details>
  `;

  $('endStats').insertAdjacentElement('afterend', report);
}

function restart() { S = newState(); Snd.sfx('click'); show('title'); Snd.bgm('title'); }

/* =====================================================================
   11. 초기화
   ===================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  initStats(); setBg($('title'), 'title'); setClam($('titleClam'), 'default');
  Snd.want = 'title';
  $('startBtn').onclick = startGame;
  $('retryBtn').onclick = restart;
  $('moreBtn').onclick = openJournal;

$('journalBack').onclick = () => {
  Snd.sfx('click');
  show('ending');
};

$('journalMemo').addEventListener('input', saveJournal);

$('journalCopy').onclick = copyJournal;
  document.querySelectorAll('[data-act=settings]').forEach(b => b.onclick = showSettings);
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && $('box').querySelector('#sOn')) closeModal(); });
});

$('journalSave').onclick = confirmJournalSave;

function resetJournalShare() {
  $('journalSave').classList.remove('saved');

  $('journalSave').textContent =
    '📢 내 의견 공유하기';

  $('journalComplete').hidden = true;
}

$('journalMemo').addEventListener(
  'input',
  resetJournalShare
);

$('journalName').addEventListener('input', () => {
  saveJournal();
  resetJournalShare();
});

/* ========================================
   개인 생태환경 기록장
======================================== */

const JOURNAL_KEY = 'clam_eco_journal_v2';

// 기록장 열기
function openJournal() {
  Snd.sfx('click');

  const endingId = judgeEnding(S);
  const E = ENDINGS[endingId];

  setBg($('ecoJournal'), E.bg);

  try {
    $('journalMemo').value =
      localStorage.getItem(JOURNAL_KEY) || '';

    $('journalName').value =
      localStorage.getItem(JOURNAL_KEY + '_name') || '';

    $('journalSaveStatus').textContent =
      '나만의 기록장 · 자동 저장';

  } catch (e) {
    $('journalSaveStatus').textContent =
      '자동 저장을 사용할 수 없어요.';
  }

  updateJournalCount();

  show('ecoJournal');
}

// 글자 수 표시
function updateJournalCount() {
  const memo = $('journalMemo').value;

  $('journalCount').textContent =
    `${Array.from(memo).length}자`;
}

// 작성 내용 자동 저장
function saveJournal() {
  const memo = $('journalMemo').value;
  const name = $('journalName').value;

  updateJournalCount();

  try {
    localStorage.setItem(JOURNAL_KEY, memo);
    localStorage.setItem(JOURNAL_KEY + '_name', name);

    $('journalSaveStatus').textContent =
      '✓ 자동 저장 완료';

  } catch (e) {
    $('journalSaveStatus').textContent =
      '자동 저장 실패 · 기록을 복사해 주세요.';
  }
}

// 작성 내용 복사
async function copyJournal() {
  const memo = $('journalMemo').value;

  if (!memo.trim()) {
    $('journalSaveStatus').textContent =
      '먼저 나의 생각을 작성해 주세요.';
    return;
  }

  try {
    await navigator.clipboard.writeText(memo);

    Snd.sfx('click');

    $('journalSaveStatus').textContent =
      '✓ 기록을 복사했어요!';
  } catch (e) {
    $('journalMemo').focus();
    $('journalMemo').select();

    $('journalSaveStatus').textContent =
      '선택된 내용을 직접 복사해 주세요.';
  }
}

async function confirmJournalSave() {
  const name = $('journalName').value.trim();
  const memo = $('journalMemo').value.trim();
  const button = $('journalSave');

  if (button.disabled) return;

  // 이름 입력 확인
  if (!name) {
    $('journalSaveStatus').textContent =
      '먼저 이름을 입력해 주세요.';

    $('journalName').focus();
    return;
  }

  // 의견 입력 확인
  if (!memo) {
    $('journalSaveStatus').textContent =
      '먼저 나의 생각을 작성해 주세요.';

    $('journalMemo').focus();
    return;
  }

  // Firebase 연결 확인
  if (!window.clamFirebase?.shareJournal) {
    $('journalSaveStatus').textContent =
      '서버에 연결되지 않았어요. 다시 시도해 주세요.';
    return;
  }

  saveJournal();

  // 공유 중 중복 클릭 및 입력 방지
  button.disabled = true;
  $('journalName').disabled = true;
  $('journalMemo').disabled = true;

  button.classList.remove('saved');
  button.textContent = '📡 의견 공유 중...';
  $('journalComplete').hidden = true;

  try {
    const endingId = judgeEnding(S);

    await window.clamFirebase.shareJournal(
      name,
      memo,
      endingId
    );

    Snd.sfx('good');

    button.classList.add('saved');
    button.textContent = '✓ 의견 공유 완료!';

    $('journalSaveStatus').textContent =
      '✓ 학급 현황판에 공유되었어요.';

    $('journalComplete').hidden = false;

  } catch (error) {

    console.error('의견 공유 실패:', error);

    button.classList.remove('saved');
    button.textContent = '📢 다시 공유하기';

    $('journalSaveStatus').textContent =
      '공유하지 못했어요. 다시 시도해 주세요.';

  } finally {
    button.disabled = false;
    $('journalName').disabled = false;
    $('journalMemo').disabled = false;
  }
}