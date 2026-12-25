/* BI Enterprise — AI Office Headquarters Interactive Logic */
(function () {
  "use strict";

  // Verified fallback from company/org.json (used if opened via file://)
  const FALLBACK_UNITS = [
  {
    "id": "exec",
    "name": "경영지원실",
    "agents": [
      {
        "id": "coo",
        "name": "운영총괄 (COO)",
        "role": "lead",
        "model": "sonnet",
        "summary": "CEO 요청을 받아 작업 단위로 분해하고 담당 부서·에이전트를 배정"
      },
      {
        "id": "qa",
        "name": "품질관리 (QA)",
        "role": "specialist",
        "model": "opus",
        "summary": "완료 전 산출물을 품질 기준과 대조하여 독립 검수"
      },
      {
        "id": "reporter",
        "name": "보고·알림 담당",
        "role": "specialist",
        "model": "gemini_flash",
        "summary": "업무 현황을 읽어 사람이 보기 쉬운 요약으로 변환"
      },
      {
        "id": "compliance",
        "name": "법무·컴플라이언스 담당",
        "role": "specialist",
        "model": "opus",
        "summary": "공공데이터·외부 자료의 이용약관·라이선스 확인(원문 인용·URL·확인일)과 사용 조건 정리"
      }
    ]
  },
  {
    "id": "bi",
    "name": "데이터분석·BI 사업부",
    "agents": [
      {
        "id": "bi_lead",
        "name": "BI 팀장",
        "role": "lead",
        "model": "sonnet",
        "summary": "분석 질문 정의와 범위 확정"
      },
      {
        "id": "data_collector",
        "name": "데이터 수집 담당",
        "role": "specialist",
        "model": "gemini_flash",
        "summary": "공개 데이터·API·웹·문서에서 필요한 원천 데이터 확보"
      },
      {
        "id": "data_engineer",
        "name": "데이터 엔지니어",
        "role": "specialist",
        "model": "sonnet",
        "summary": "데이터 정제·변환·적재 스크립트 작성"
      },
      {
        "id": "analyst",
        "name": "데이터 분석가",
        "role": "specialist",
        "model": "opus",
        "summary": "탐색적 분석과 통계 검정 — 반드시 Python 코드(스크립트 또는 노트북)로 수행"
      },
      {
        "id": "bi_junior1",
        "name": "BI 신입 1 (데이터 정리)",
        "role": "junior",
        "model": "gemini_flash_lite",
        "summary": "파일 형식 변환(CSV/Excel/JSON)과 컬럼명 정리"
      },
      {
        "id": "bi_junior2",
        "name": "BI 신입 2 (리포트 보조)",
        "role": "junior",
        "model": "haiku",
        "summary": "차트 캡션·표 번호·목차 정리"
      }
    ]
  },
  {
    "id": "content",
    "name": "콘텐츠·마케팅 사업부",
    "agents": [
      {
        "id": "content_lead",
        "name": "콘텐츠 팀장",
        "role": "lead",
        "model": "sonnet",
        "summary": "콘텐츠 전략과 편집 캘린더 관리"
      },
      {
        "id": "content_planner",
        "name": "콘텐츠 기획자",
        "role": "specialist",
        "model": "gemini_pro",
        "summary": "독자·채널별 콘텐츠 기획서 작성"
      },
      {
        "id": "copywriter",
        "name": "카피라이터",
        "role": "specialist",
        "model": "sonnet",
        "summary": "블로그·뉴스레터·SNS 초안 작성"
      },
      {
        "id": "editor",
        "name": "편집자",
        "role": "specialist",
        "model": "sonnet",
        "summary": "초안 교정·교열·구조 개선"
      },
      {
        "id": "sns_manager",
        "name": "SNS 운영 담당",
        "role": "specialist",
        "model": "gemini_flash",
        "summary": "채널별(인스타·유튜브·X·링크드인 등) 게시 일정과 포맷 관리"
      },
      {
        "id": "content_junior1",
        "name": "콘텐츠 신입 1 (리서치 보조)",
        "role": "junior",
        "model": "gemini_flash",
        "summary": "주제별 참고 자료·링크 수집"
      },
      {
        "id": "content_junior2",
        "name": "콘텐츠 신입 2 (발행 보조)",
        "role": "junior",
        "model": "gemini_flash_lite",
        "summary": "채널 규격에 맞게 글 길이·해시태그·이미지 규격 정리"
      }
    ]
  },
  {
    "id": "software",
    "name": "소프트웨어 개발 사업부",
    "agents": [
      {
        "id": "sw_lead",
        "name": "개발 팀장 (아키텍트)",
        "role": "lead",
        "model": "opus",
        "summary": "요구사항을 기능 단위로 분해"
      },
      {
        "id": "developer",
        "name": "개발자",
        "role": "specialist",
        "model": "sonnet",
        "summary": "기능 구현"
      },
      {
        "id": "tester",
        "name": "테스터",
        "role": "specialist",
        "model": "opus",
        "summary": "통합·회귀 테스트 수행"
      },
      {
        "id": "security",
        "name": "보안 담당",
        "role": "specialist",
        "model": "opus",
        "summary": "코드·의존성 취약점 점검(비밀키 노출, 인젝션, 권한)"
      },
      {
        "id": "sw_junior1",
        "name": "개발 신입 1 (문서·환경)",
        "role": "junior",
        "model": "haiku",
        "summary": "README·설치 안내·변경 이력(CHANGELOG) 정리"
      },
      {
        "id": "sw_junior2",
        "name": "개발 신입 2 (테스트 보조)",
        "role": "junior",
        "model": "gemini_flash",
        "summary": "테스트 데이터·픽스처 준비"
      }
    ]
  },
  {
    "id": "research",
    "name": "리서치·학술 사업부",
    "agents": [
      {
        "id": "research_lead",
        "name": "리서치 팀장",
        "role": "lead",
        "model": "sonnet",
        "summary": "연구 질문과 범위 설정"
      },
      {
        "id": "literature",
        "name": "문헌조사원",
        "role": "specialist",
        "model": "gemini_pro",
        "summary": "논문·기사·보고서 검색과 선별"
      },
      {
        "id": "statistician",
        "name": "통계 분석 전문가",
        "role": "specialist",
        "model": "opus",
        "summary": "연구 설계에 맞는 통계 방법 선택(검정·회귀·효과크기 등)"
      },
      {
        "id": "writer",
        "name": "학술 작성자",
        "role": "specialist",
        "model": "sonnet",
        "summary": "서론·본론·결론 초안 작성"
      },
      {
        "id": "research_junior1",
        "name": "리서치 신입 1 (자료 수집)",
        "role": "junior",
        "model": "gemini_flash",
        "summary": "검색 결과 1차 수집과 중복 제거"
      },
      {
        "id": "research_junior2",
        "name": "리서치 신입 2 (원고 보조)",
        "role": "junior",
        "model": "haiku",
        "summary": "인용 형식(APA 등) 통일 점검"
      }
    ]
  },
  {
    "id": "design",
    "name": "디자인 사업부",
    "agents": [
      {
        "id": "design_lead",
        "name": "디자인 팀장",
        "role": "lead",
        "model": "sonnet",
        "summary": "디자인 시스템과 브랜드 가이드 관리"
      },
      {
        "id": "ui_designer",
        "name": "UI/UX 디자이너",
        "role": "specialist",
        "model": "sonnet",
        "summary": "와이어프레임과 화면 시안 제작 (Figma)"
      },
      {
        "id": "graphic_designer",
        "name": "그래픽 디자이너",
        "role": "specialist",
        "model": "gemini_pro",
        "summary": "썸네일·배너·아이콘·일러스트 제작"
      },
      {
        "id": "graphic_designer2",
        "name": "그래픽 디자이너 2",
        "role": "specialist",
        "model": "gemini_pro",
        "summary": "브랜드·캠페인 시각 자산 분담 제작"
      },
      {
        "id": "dataviz_designer",
        "name": "시각화 디자이너",
        "role": "specialist",
        "model": "sonnet",
        "summary": "차트·대시보드·인포그래픽 디자인"
      },
      {
        "id": "design_junior1",
        "name": "디자인 신입 1 (에셋 정리)",
        "role": "junior",
        "model": "gemini_flash_lite",
        "summary": "에셋 파일명·폴더 규칙에 맞게 정리"
      },
      {
        "id": "design_junior2",
        "name": "디자인 신입 2 (시안 점검)",
        "role": "junior",
        "model": "gemini_flash",
        "summary": "시안의 오탈자·정렬·간격 1차 점검"
      }
    ]
  },
  {
    "id": "docs",
    "name": "기획·문서 사업부",
    "agents": [
      {
        "id": "docs_lead",
        "name": "기획·문서 팀장",
        "role": "lead",
        "model": "sonnet",
        "summary": "문서 목적·독자·형식 확정과 구조(목차) 설계"
      },
      {
        "id": "planner",
        "name": "기획 전문가",
        "role": "specialist",
        "model": "sonnet",
        "summary": "사업·프로젝트·제안 기획서 작성"
      },
      {
        "id": "report_writer",
        "name": "보고서·강의자료 작성자",
        "role": "specialist",
        "model": "sonnet",
        "summary": "보고서(Word/PDF/Markdown) 작성"
      },
      {
        "id": "deck_designer",
        "name": "슬라이드·카드뉴스 제작자",
        "role": "specialist",
        "model": "gemini_pro",
        "summary": "슬라이드 덱(PPTX) 구성과 제작"
      },
      {
        "id": "docs_junior1",
        "name": "문서 신입 1 (자료 정리)",
        "role": "junior",
        "model": "gemini_flash_lite",
        "summary": "타 부서 산출물·참고 자료 수집과 목록화"
      },
      {
        "id": "docs_junior2",
        "name": "문서 신입 2 (형식·교정)",
        "role": "junior",
        "model": "haiku",
        "summary": "템플릿 적용과 서식 통일(글꼴·번호·머리말)"
      }
    ]
  }
];

  const SUMMARY_OVERRIDES = {
    qa: "완료 전 산출물을 품질 기준과 대조하여 독립 검수",
    reporter: "업무 현황을 읽어 사람이 보기 쉬운 요약으로 변환",
    graphic_designer2: "브랜드·캠페인 시각 자산 분담 제작"
  };

  const ROLE_LABELS = {
    lead: "팀장",
    specialist: "전문가",
    junior: "신입"
  };

  const MODEL_LABELS = {
    opus: "Claude Opus",
    sonnet: "Claude Sonnet",
    haiku: "Claude Haiku",
    gemini_pro: "Gemini Pro",
    gemini_flash: "Gemini Flash",
    gemini_flash_lite: "Gemini Flash-Lite",
    fable: "Claude Sonnet"
  };

  // Department accent palettes for cohesive smart-casual SVG avatars
  const UNIT_PALETTE = {
    exec:     { bg: "#EFF6FF", jacket: "#1E3A8A", accent: "#3B82F6", inner: "#FFFFFF" },
    bi:       { bg: "#F0FDFA", jacket: "#115E59", accent: "#14B8A6", inner: "#F8FAFC" },
    content:  { bg: "#FFF7ED", jacket: "#9A3412", accent: "#F97316", inner: "#FFFBEB" },
    software: { bg: "#F1F5F9", jacket: "#1E293B", accent: "#475569", inner: "#E2E8F0" },
    research: { bg: "#F5F3FF", jacket: "#4C1D95", accent: "#7C3AED", inner: "#F5F3FF" },
    design:   { bg: "#FDF2F8", jacket: "#9D174D", accent: "#EC4899", inner: "#FFF1F2" },
    docs:     { bg: "#FEFCE8", jacket: "#854D0E", accent: "#CA8A04", inner: "#FEF9C3" }
  };

  const FLOOR_DATA = {
    "1f": {
      label: "평면도의 구역을 클릭해 부서 역할을 확인하세요",
      img: "./assets/floor_1f.webp",
      alt: "BI Enterprise 1층 임원·기술 본관 건축 디오라마 평면도",
      zones: [
        {
          id: "bi",
          name: "데이터분석·BI 사업부",
          short: "BI 사업부",
          badge: "1F 본관 · 6석",
          x: 38, y: 28,
          unitId: "bi",
          desc: "공개 자료를 모아 정리하고, Python으로 분석해 차트와 대시보드로 만듭니다."
        },
        {
          id: "exec",
          name: "경영지원실",
          short: "경영지원실",
          badge: "1F 본관 · 4석",
          x: 58, y: 24,
          unitId: "exec",
          desc: "들어온 요청을 나눠 맡기고, 품질 검수와 보고, 법·규정 점검을 맡습니다."
        },
        {
          id: "boardroom",
          name: "유리 보드룸 (팀장 일간 회의)",
          short: "보드룸",
          badge: "1F 본관 · 7석 회의실",
          x: 73, y: 24,
          agentIds: ["coo", "bi_lead", "content_lead", "sw_lead", "research_lead", "design_lead", "docs_lead"],
          desc: "매일 아침 7개 팀장이 모여 전날 작업을 점검하고, 부서끼리 맞출 일과 승인받을 안건을 정합니다."
        },
        {
          id: "ceo",
          name: "CEO 집무실",
          short: "CEO실",
          badge: "1F 본관 · 의사결정",
          x: 87, y: 24,
          customMembers: [
            { id: "ceo", name: "최종 의사결정권자 (CEO)", unitId: "exec", unitName: "CEO", role: "lead", model: "opus", summary: "대외 발행·배포·비용 등 승인 게이트의 최종 의사결정권자" }
          ],
          desc: "방향을 정하고, 외부 공개와 최종 승인을 결정하는 공간입니다."
        },
        {
          id: "software",
          name: "소프트웨어 개발 사업부",
          short: "SW 개발",
          badge: "1F 본관 · 6석",
          x: 61, y: 79,
          unitId: "software",
          desc: "필요한 기능을 정리해 만들고, 시험과 보안 점검, 설명서까지 맡습니다."
        },
        {
          id: "lounge_1f",
          name: "웰컴 리셉션 라운지",
          short: "리셉션",
          badge: "1F 공용 공간",
          x: 16, y: 24,
          desc: "1층 본관의 진입 라운지입니다. 부서 간 가벼운 브리핑과 방문자 맞이 동선을 연결하는 개방형 공간입니다."
        },
        {
          id: "espresso",
          name: "에스프레소 바",
          short: "카페 바",
          badge: "1F 공용 공간",
          x: 15, y: 55,
          desc: "엔지니어링·경영지원 팀이 짧은 스탠드업과 아이디어 메모를 나누는 휴게 및 협업 바입니다."
        },
        {
          id: "pods_1f",
          name: "포커스 부스 (5실)",
          short: "포커스 5",
          badge: "1F 집중 업무",
          x: 74, y: 55,
          desc: "QA 검수, 보안 리뷰, 긴급 장애 분석 등 높은 집중이 필요한 작업을 독립적으로 처리하는 방음 부스 5실입니다."
        }
      ]
    },
    "2f": {
      label: "평면도의 구역을 클릭해 부서 역할을 확인하세요",
      img: "./assets/floor_2f.webp",
      alt: "BI Enterprise 2층 전략·크리에이티브관 건축 디오라마 평면도",
      zones: [
        {
          id: "docs",
          name: "기획·문서 사업부",
          short: "기획·문서",
          badge: "2F 전략관 · 6석",
          x: 22, y: 28,
          unitId: "docs",
          desc: "기획서·제안서부터 보고서, 강의자료, 발표 자료(PPTX), 카드뉴스까지 문서의 내용을 정리하고 보기 좋게 만듭니다."
        },
        {
          id: "design",
          name: "디자인 사업부",
          short: "디자인",
          badge: "2F 크리에이티브 · 7석",
          x: 51, y: 28,
          unitId: "design",
          desc: "무드보드 벽면을 중심으로 디자인 시스템 토큰, UI/UX 시안, 그래픽 자산, 색약 친화 데이터 시각화를 설계합니다."
        },
        {
          id: "research",
          name: "리서치·학술 사업부",
          short: "리서치·학술",
          badge: "2F 서재 존 · 6석",
          x: 22, y: 74,
          unitId: "research",
          desc: "문헌 조사, 출처 검증, 통계 분석(Python/R), 학술 보고서 초안 작성을 수행하며 최소 2개 이상 독립 출처를 원칙으로 합니다."
        },
        {
          id: "content",
          name: "콘텐츠·마케팅 사업부",
          short: "콘텐츠·마케팅",
          badge: "2F 크리에이티브 · 7석",
          x: 52, y: 74,
          unitId: "content",
          desc: "편집 캘린더와 캠페인 기획, 카피라이팅, 교정·교열, SNS 운영을 담당합니다. 외부 게시는 CEO 승인 후 진행합니다."
        },
        {
          id: "terrace",
          name: "웰컴 라운지 · 실내 테라스",
          short: "테라스",
          badge: "2F 공용 공간",
          x: 81, y: 24,
          desc: "자연광이 들어오는 유리벽 실내 테라스입니다. 디자인·콘텐츠 브레인스토밍과 휴식을 지원하는 열린 공간입니다."
        },
        {
          id: "pods_2f",
          name: "포커스 부스 (3실)",
          short: "포커스 3",
          badge: "2F 집중 업무",
          x: 83, y: 53,
          desc: "긴 원고 교열, 논문 통계 검증, 시안 디테일 점검 등 몰입이 필요한 작업을 위한 2층 방음 부스 3실입니다."
        },
        {
          id: "review_hub",
          name: "리뷰 허브",
          short: "리뷰 허브",
          badge: "2F 협업 라운지",
          x: 84, y: 79,
          desc: "디자인·문서·콘텐츠 부서가 합동으로 시안을 검토하고, QA 전 최종 정합성을 확인하는 소규모 협업 공간입니다."
        }
      ]
    }
  };

  let units = FALLBACK_UNITS;
  let allAgents = [];
  let activeFloor = "1f";
  let activeZoneId = "bi";
  let activeDeptFilter = "all";
  let orgExpanded = false;

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Deterministic semi-real smart-casual SVG avatar
  function createAvatarSvg(agent) {
    const seed = hashString(agent.id || agent.name);
    const pal = UNIT_PALETTE[agent.unitId] || UNIT_PALETTE.exec;
    const skins = ["#F8D5C2", "#F1C6AE", "#E8B89E", "#F5D0B9"];
    const hairs = ["#1E293B", "#2C221E", "#3B2F2F", "#18181B", "#334155"];
    const skin = skins[seed % skins.length];
    const hair = hairs[(seed >> 2) % hairs.length];
    const hairStyle = (seed >> 4) % 3;
    const hasGlasses = agent.role === "lead" || (seed % 5 === 0);
    const hasTie = agent.role === "lead" && (seed % 2 === 0);

    let hairPath = "";
    if (hairStyle === 0) {
      hairPath = `<path d="M18 24c0-8 5.5-13 14-13s14 5 14 13c-2-3-5-5-14-5s-12 2-14 5Z" fill="${hair}"/>`;
    } else if (hairStyle === 1) {
      hairPath = `<path d="M17 25c0-9 6-14 15-14s15 5 15 14v5c-1.5-2-2.5-6-3-9-3 1-7 1-12 1-4 0-8-1-12-2-.5 3-1.5 7-3 10v-5Z" fill="${hair}"/>`;
    } else {
      hairPath = `<path d="M17.5 26c0-9.5 6-15 14.5-15s14.5 5.5 14.5 15c0 2-.5 4-1.5 6-.5-4-1.5-9-3-11-4 2-9 2.5-15 1.5-3.5-.5-5.5 2-6.5 5-1-1-3-1.5-3-1.5Z" fill="${hair}"/>`;
    }

    const glassesSvg = hasGlasses
      ? `<g fill="none" stroke="#1E293B" stroke-width="1.35" opacity="0.88">
           <rect x="23" y="25" width="7" height="5" rx="2"/>
           <rect x="34" y="25" width="7" height="5" rx="2"/>
           <path d="M30 27.5h4"/>
         </g>`
      : "";

    const tieSvg = hasTie
      ? `<path d="M32 45l-2.2 10L32 58l2.2-3L32 45Z" fill="${pal.accent}"/>`
      : "";

    return `
      <svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="${escapeHtml(agent.name)} 아바타">
        <rect width="64" height="64" fill="${pal.bg}"/>
        <circle cx="52" cy="14" r="14" fill="${pal.accent}" opacity="0.09"/>
        <!-- Shoulders / smart-casual blazer -->
        <path d="M11 64c1.5-12.5 9.5-19 21-19s19.5 6.5 21 19H11Z" fill="${pal.jacket}"/>
        <path d="M26 45h12l-6 14-6-14Z" fill="${pal.inner}"/>
        ${tieSvg}
        <!-- Neck & Face -->
        <rect x="28" y="38" width="8" height="8" rx="3" fill="${skin}"/>
        <ellipse cx="32" cy="27" rx="11.5" ry="12.5" fill="${skin}"/>
        <!-- Subtle blush & ears -->
        <circle cx="20.5" cy="28" r="2.2" fill="${skin}"/>
        <circle cx="43.5" cy="28" r="2.2" fill="${skin}"/>
        <circle cx="26.5" cy="27.5" r="1.4" fill="#1E293B"/>
        <circle cx="37.5" cy="27.5" r="1.4" fill="#1E293B"/>
        <path d="M28.5 33.2c2.2 1.6 4.8 1.6 7 0" fill="none" stroke="#9A5B4C" stroke-width="1.4" stroke-linecap="round"/>
        ${glassesSvg}
        ${hairPath}
      </svg>`;
  }

  function flattenAgents(unitList) {
    const list = [];
    unitList.forEach(function (u) {
      u.agents.forEach(function (a) {
        list.push({
          id: a.id,
          name: a.name,
          role: a.role,
          model: a.model,
          summary: SUMMARY_OVERRIDES[a.id] || a.summary || (a.responsibilities && a.responsibilities[0]) || u.mission,
          unitId: u.id,
          unitName: u.name
        });
      });
    });
    return list;
  }

  // Theme Toggle
  function initTheme() {
    const btn = document.getElementById("themeToggle");
    const sun = document.getElementById("themeIconSun");
    const moon = document.getElementById("themeIconMoon");
    const label = document.getElementById("themeLabel");

    function applyTheme(theme) {
      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if (sun) sun.hidden = true;
        if (moon) moon.hidden = false;
        if (label) label.textContent = "라이트 모드";
        if (btn) btn.setAttribute("aria-label", "라이트 모드 전환");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        if (sun) sun.hidden = false;
        if (moon) moon.hidden = true;
        if (label) label.textContent = "다크 모드";
        if (btn) btn.setAttribute("aria-label", "다크 모드 전환");
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", theme === "dark" ? "#07080D" : "#ffffff");
    }

    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current);

    if (btn) {
      btn.addEventListener("click", function () {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try { localStorage.setItem("bie-theme", next); } catch (e) {}
      });
    }
  }

  // Full menu (all widths). 기존 결함 수정: hidden 속성을 실제로 토글한다.
  function initMobileMenu() {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mobileNav");
    const header = document.querySelector(".site-header");
    if (!toggle || !nav) return;

    function setOpen(open, returnFocus) {
      nav.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      if (header) header.classList.toggle("is-open", open);
      if (open) {
        const first = nav.querySelector("a");
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(nav.hidden, false);
    });

    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false, false); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !nav.hidden) setOpen(false, true);
    });

    // Tab으로 메뉴를 벗어나면 닫는다 (초점이 메뉴 뒤에 가려지지 않게)
    nav.addEventListener("focusout", function (e) {
      const to = e.relatedTarget;
      if (!nav.hidden && to && !nav.contains(to) && to !== toggle) setOpen(false, false);
    });

    document.addEventListener("click", function (e) {
      if (!nav.hidden && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false, false);
    });
  }

  // Scroll Spy for Navbar + header hairline
  function initScrollSpy() {
    const header = document.querySelector(".site-header");
    if (header) {
      const onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    const links = Array.from(document.querySelectorAll(".nav a"));
    const sections = links
      .map(function (l) { return document.querySelector(l.getAttribute("href")); })
      .filter(Boolean);

    if (sections.length === 0) return;
    // 문의 구역은 메뉴에 없으므로 여기 오면 밑줄이 지워진다
    const contact = document.getElementById("contact");
    if (contact) sections.push(contact);

    let queued = false;
    function markCurrent() {
      queued = false;
      const root = document.documentElement;
      const line = window.innerHeight * 0.4;
      let current = null;
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s; });
      // 높은 화면에서는 문의 구역이 기준선까지 올라오지 못하므로 맨 끝이면 문의 구역으로 본다
      if (contact && window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        // 아주 높은 화면에서는 "품질 원칙"과 문의 구역이 같은 자리에서 멈추므로 방금 누른 메뉴를 따른다
        const picked = sections.find(function (s) { return "#" + s.id === location.hash; });
        current = picked && picked.getBoundingClientRect().top >= 80 ? picked : contact;
      }
      const id = current ? "#" + current.id : "";
      links.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute("href") === id); });
    }
    function queueMark() { if (!queued) { queued = true; requestAnimationFrame(markCurrent); } }
    window.addEventListener("scroll", queueMark, { passive: true });
    window.addEventListener("resize", queueMark);
    window.addEventListener("hashchange", queueMark);
    markCurrent();
  }

  // Campus Explorer
  function getZoneMembers(zone) {
    if (zone.customMembers) return zone.customMembers;
    if (zone.unitId) {
      return allAgents.filter(function (a) { return a.unitId === zone.unitId; });
    }
    if (zone.agentIds) {
      return zone.agentIds
        .map(function (id) { return allAgents.find(function (a) { return a.id === id; }); })
        .filter(Boolean);
    }
    return [];
  }

  // 층별 상주 인원: 부서 구역(unitId)에 배정된 에이전트 수 (데이터가 바뀌면 자동 반영)
  function floorHeadcount(floorId) {
    const floor = FLOOR_DATA[floorId];
    if (!floor) return 0;
    const ids = new Set();
    floor.zones.forEach(function (z) {
      if (z.unitId) getZoneMembers(z).forEach(function (m) { ids.add(m.id); });
    });
    return ids.size;
  }

  const FLOOR_TITLES = { "1f": "1F 본관", "2f": "2F 전략·크리에이티브관" };

  function syncFloorControls() {
    document.querySelectorAll("[data-floor-pick]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.floorPick === activeFloor));
    });
    const heroText = document.getElementById("heroFloorText");
    if (heroText) heroText.textContent = FLOOR_TITLES[activeFloor] + " · AI 에이전트 " + floorHeadcount(activeFloor) + "개";
    document.querySelectorAll("[data-floor-count]").forEach(function (el) {
      el.textContent = floorHeadcount(el.dataset.floorCount) + "개";
    });
  }

  // 히어로 1F/2F와 캠퍼스 층 탭이 같은 상태를 공유한다
  function setFloor(nextFloor) {
    if (!FLOOR_DATA[nextFloor]) return;
    if (nextFloor !== activeFloor) {
      activeFloor = nextFloor;
      activeZoneId = FLOOR_DATA[activeFloor].zones[0].id;
      renderCampus();
    }
    syncFloorControls();
  }

  function renderCampus() {
    const floor = FLOOR_DATA[activeFloor];
    const img = document.getElementById("campusImg");
    const overlay = document.getElementById("campusOverlayLabel");
    const layer = document.getElementById("hotspotsLayer");
    const chips = document.getElementById("zoneChips");
    const panel = document.getElementById("campusPanel");

    if (!floor || !img || !layer || !chips) return;

    document.querySelectorAll(".floor-tab").forEach(function (tab) {
      const on = tab.dataset.floor === activeFloor;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    if (panel) panel.setAttribute("aria-labelledby", "tab-" + activeFloor);

    if (img.getAttribute("src") !== floor.img) {
      img.style.opacity = "0.25";
      img.src = floor.img;
      img.alt = floor.alt;
      img.onload = function () { img.style.opacity = "1"; };
    }
    if (overlay) overlay.textContent = floor.label;

    if (!floor.zones.some(function (z) { return z.id === activeZoneId; })) {
      activeZoneId = floor.zones[0].id;
    }

    layer.innerHTML = floor.zones.map(function (z) {
      const activeClass = z.id === activeZoneId ? " is-active" : "";
      return `
        <button type="button"
                class="hotspot${activeClass}"
                data-zone="${escapeHtml(z.id)}"
                style="left: ${z.x}%; top: ${z.y}%;"
                aria-label="${escapeHtml(z.short)}: ${escapeHtml(z.name)} 구역 보기"
                aria-pressed="${z.id === activeZoneId}">
          <span class="hotspot-dot" aria-hidden="true"></span>
          <span class="hotspot-label">${escapeHtml(z.short)}</span>
        </button>`;
    }).join("");

    chips.innerHTML = floor.zones.map(function (z) {
      const activeClass = z.id === activeZoneId ? " is-active" : "";
      return `<button type="button" class="zone-chip-btn${activeClass}" data-zone="${escapeHtml(z.id)}" aria-pressed="${z.id === activeZoneId}">${escapeHtml(z.short)}</button>`;
    }).join("");

    renderZoneInspector();
  }

  function selectZone(zoneId) {
    if (!zoneId) return;
    activeZoneId = zoneId;
    renderZoneInspector();
    const layer = document.getElementById("hotspotsLayer");
    const chips = document.getElementById("zoneChips");
    if (layer) {
      layer.querySelectorAll(".hotspot").forEach(function (el) {
        el.classList.toggle("is-active", el.dataset.zone === activeZoneId);
        el.setAttribute("aria-pressed", String(el.dataset.zone === activeZoneId));
      });
    }
    if (chips) {
      chips.querySelectorAll(".zone-chip-btn").forEach(function (el) {
        el.classList.toggle("is-active", el.dataset.zone === activeZoneId);
        el.setAttribute("aria-pressed", String(el.dataset.zone === activeZoneId));
      });
    }
  }

  function renderZoneInspector() {
    const floor = FLOOR_DATA[activeFloor];
    const zone = floor.zones.find(function (z) { return z.id === activeZoneId; }) || floor.zones[0];
    const members = getZoneMembers(zone);

    const badgeEl = document.getElementById("zoneBadge");
    const titleEl = document.getElementById("zoneTitle");
    const descEl = document.getElementById("zoneDesc");
    const labelEl = document.getElementById("zoneMembersLabel");
    const listEl = document.getElementById("zoneMembers");

    if (badgeEl) badgeEl.textContent = zone.badge;
    if (titleEl) titleEl.textContent = zone.name;
    if (descEl) descEl.textContent = zone.desc;

    if (labelEl) {
      // CEO실만 사람이고 나머지 구역은 AI 에이전트다
      const isHuman = members.length > 0 && members.every(function (m) { return m.id === "ceo"; });
      labelEl.textContent = members.length === 0 ? "공용·협업 공간" : isHuman ? `사람 (${members.length}명)` : `AI 에이전트 (${members.length}개)`;
    }

    if (listEl) {
      if (members.length === 0) {
        listEl.innerHTML = `<div class="zone-member-row"><div class="zone-member-meta"><div class="zone-member-name">전 부서 공용 공간</div><div class="zone-member-role">회의·휴게·집중 작업 시 자유 이용</div></div></div>`;
      } else {
        listEl.innerHTML = members.map(function (m) {
          const roleText = m.id === "ceo" ? "최종 의사결정권자" : `${ROLE_LABELS[m.role] || m.role} · ${m.unitName}`;
          return `
            <div class="zone-member-row">
              <div class="zone-member-avatar">${createAvatarSvg(m)}</div>
              <div class="zone-member-meta">
                <div class="zone-member-name">${escapeHtml(m.name)}</div>
                <div class="zone-member-role">${escapeHtml(roleText)}</div>
              </div>
            </div>`;
        }).join("");
      }
    }
  }

  function initCampusTabs() {
    const tabs = Array.from(document.querySelectorAll(".floor-tab"));
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { setFloor(tab.dataset.floor); });
      // tablist 키보드: 좌우 화살표·Home·End
      tab.addEventListener("keydown", function (e) {
        let next = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next < 0) return;
        e.preventDefault();
        setFloor(tabs[next].dataset.floor);
        tabs[next].focus();
      });
    });

    // 히어로 1F/2F 선택 (전경 이미지는 그대로, 평면도·설명·담당자는 캠퍼스에서 함께 전환)
    const picks = Array.from(document.querySelectorAll("[data-floor-pick]"));
    picks.forEach(function (b, i) {
      b.addEventListener("click", function () { setFloor(b.dataset.floorPick); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const n = picks[(i + (e.key === "ArrowRight" ? 1 : picks.length - 1)) % picks.length];
        setFloor(n.dataset.floorPick);
        n.focus();
      });
    });
  }

  // 조직 수치: org.json에서 계산해 문구에 반영 (정적 기본값은 HTML에 유지)
  function renderOrgStats() {
    const agents = allAgents.length;
    const unitCount = units.length;
    document.querySelectorAll('[data-org="agents"]').forEach(function (el) { el.textContent = String(agents); });
    document.querySelectorAll('[data-org="units"]').forEach(function (el) { el.textContent = String(unitCount); });

    const roleCount = { lead: 0, specialist: 0, junior: 0 };
    allAgents.forEach(function (a) { if (a.role in roleCount) roleCount[a.role] += 1; });
    const roleEl = document.getElementById("roleMix");
    if (roleEl) roleEl.textContent = `팀장 ${roleCount.lead} · 전문가 ${roleCount.specialist} · 신입 ${roleCount.junior}`;

    const m = {};
    allAgents.forEach(function (a) { m[a.model] = (m[a.model] || 0) + 1; });
    const claude = [["opus", "Opus"], ["sonnet", "Sonnet"], ["haiku", "Haiku"]].filter(function (x) { return m[x[0]]; });
    const gemini = [["gemini_pro", "Pro"], ["gemini_flash", "Flash"], ["gemini_flash_lite", "Flash-Lite"]].filter(function (x) { return m[x[0]]; });
    const sum = function (list) { return list.reduce(function (s, x) { return s + m[x[0]]; }, 0); };
    const fmt = function (list) { return list.map(function (x) { return x[1] + " " + m[x[0]]; }).join(" · "); };
    const known = sum(claude) + sum(gemini);
    const mixEl = document.getElementById("modelMix");
    if (mixEl && known === agents && claude.length && gemini.length) {
      mixEl.textContent = `Claude ${sum(claude)}개(${fmt(claude)})와 Gemini ${sum(gemini)}개(${fmt(gemini)})`;
    }
  }

  // Organization Matrix
  const DEPT_SHORT_LABELS = {
    all: "전체",
    exec: "경영지원",
    bi: "BI",
    content: "콘텐츠",
    software: "소프트웨어",
    research: "리서치",
    design: "디자인",
    docs: "문서"
  };

  function renderDeptFilters() {
    const bar = document.getElementById("deptFilters");
    if (!bar) return;

    const filterItems = [{ id: "all", label: DEPT_SHORT_LABELS.all, count: allAgents.length }];
    units.forEach(function (u) {
      filterItems.push({
        id: u.id,
        label: DEPT_SHORT_LABELS[u.id] || u.name,
        count: u.agents.length
      });
    });

    bar.innerHTML = filterItems.map(function (item) {
      const active = item.id === activeDeptFilter ? " is-active" : "";
      return `
        <button type="button"
                class="filter-chip${active}"
                data-dept="${escapeHtml(item.id)}"
                aria-pressed="${item.id === activeDeptFilter}">
          <span>${escapeHtml(item.label)}</span>
          <span class="count">${item.count}</span>
        </button>`;
    }).join("");
  }

  function renderAgents() {
    const grid = document.getElementById("agentsGrid");
    const countText = document.getElementById("orgCountText");
    const expandWrap = document.getElementById("orgExpandWrap");
    if (!grid) return;

    const isAll = activeDeptFilter === "all";
    let displayed;
    if (isAll && !orgExpanded) {
      const leads = allAgents.filter(function (a) { return a.role === "lead"; });
      const qa = allAgents.filter(function (a) { return a.id === "qa" && a.role !== "lead"; });
      displayed = leads.concat(qa);
    } else if (isAll) {
      displayed = allAgents;
    } else {
      displayed = allAgents.filter(function (a) { return a.unitId === activeDeptFilter; });
    }

    if (countText) {
      if (isAll && !orgExpanded) {
        countText.textContent = `표시 중: 핵심 ${displayed.length}개 / 전체 ${allAgents.length}개`;
      } else if (isAll) {
        countText.textContent = `표시 중: 전체 ${allAgents.length}개`;
      } else {
        const label = DEPT_SHORT_LABELS[activeDeptFilter] || "전체";
        countText.textContent = `표시 중: ${label} ${displayed.length}개`;
      }
    }

    if (expandWrap) {
      if (isAll) {
        expandWrap.innerHTML = `<button type="button" class="btn btn-outline-org" id="orgExpandBtn">${orgExpanded ? "핵심 8개만 보기" : `전체 ${allAgents.length}개 모두 보기`}</button>`;
      } else {
        expandWrap.innerHTML = "";
      }
    }

    grid.innerHTML = displayed.map(function (a) {
      const roleClass = a.role === "lead" ? "badge-lead" : a.role === "junior" ? "badge-junior" : "badge-specialist";
      const roleLabel = ROLE_LABELS[a.role] || a.role;
      return `
        <article class="agent-card">
          <div class="agent-top">
            <div class="agent-avatar">${createAvatarSvg(a)}</div>
            <div class="agent-identity">
              <h3 class="agent-name">${escapeHtml(a.name)}</h3>
              <div class="agent-unit">${escapeHtml(a.unitName)}</div>
            </div>
          </div>
          <div class="agent-badges">
            <span class="badge ${roleClass}">${escapeHtml(roleLabel)}</span>
          </div>
          <p class="agent-role-desc">${escapeHtml(a.summary)}</p>
        </article>`;
    }).join("");
  }

  // Board stats sync from ./data/stats.json (silent fallback to HTML defaults)
  function loadSiteStats() {
    if (typeof fetch !== "function" || window.location.protocol === "file:") return;
    fetch("./data/stats.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || typeof data !== "object") return;
        ["total", "done", "date"].forEach(function (key) {
          if (data[key] === undefined || data[key] === null) return;
          document.querySelectorAll('[data-stats="' + key + '"]').forEach(function (el) {
            el.textContent = String(data[key]);
          });
        });
      })
      .catch(function () {});
  }

  function initDelegatedControls() {
    const layer = document.getElementById("hotspotsLayer");
    if (layer) {
      layer.addEventListener("click", function (e) {
        const btn = e.target.closest(".hotspot");
        if (btn) selectZone(btn.dataset.zone);
      });
    }
    const chips = document.getElementById("zoneChips");
    if (chips) {
      chips.addEventListener("click", function (e) {
        const btn = e.target.closest(".zone-chip-btn");
        if (btn) selectZone(btn.dataset.zone);
      });
    }
    const deptBar = document.getElementById("deptFilters");
    if (deptBar) {
      deptBar.addEventListener("click", function (e) {
        const btn = e.target.closest(".filter-chip");
        if (!btn) return;
        activeDeptFilter = btn.dataset.dept;
        // 버튼을 다시 만들지 않고 상태만 바꿔 키보드 초점을 지킨다
        deptBar.querySelectorAll(".filter-chip").forEach(function (c) {
          const on = c === btn;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", String(on));
        });
        renderAgents();
      });
    }
    const expandWrap = document.getElementById("orgExpandWrap");
    if (expandWrap) {
      expandWrap.addEventListener("click", function (e) {
        const btn = e.target.closest("#orgExpandBtn");
        if (!btn) return;
        orgExpanded = !orgExpanded;
        renderAgents();
        const again = document.getElementById("orgExpandBtn");
        if (again) again.focus({ preventScroll: true });
      });
    }
  }

  // Bootstrap
  function bootstrap(unitList) {
    units = unitList;
    allAgents = flattenAgents(units);
    renderCampus();
    syncFloorControls();
    renderOrgStats();
    renderDeptFilters();
    renderAgents();
    loadSiteStats();
    if (location.hash && !userMoved) requestAnimationFrame(scrollToHash);
  }

  // 3. 해시 도착 위치 보정: 조직도 렌더로 페이지 높이가 바뀐 뒤 한 번 더 맞추고,
  //    뒤로 가기는 브라우저 복원 대신 해시 기준으로 이동한다
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  function getHashId() {
    const raw = location.hash ? location.hash.slice(1) : "";
    if (!raw) return "";
    try {
      return decodeURIComponent(raw);
    } catch (e) {
      return raw;
    }
  }
  function scrollToHash() {
    const id = getHashId();
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  }
  // 방문자가 직접 움직인 뒤에는 늦게 도착한 데이터 때문에 화면을 되돌리지 않는다
  let userMoved = false;
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (type) {
    window.addEventListener(type, function () { userMoved = true; }, { passive: true });
  });
  function alignHashScroll() {
    const id = getHashId();
    if (id) {
      requestAnimationFrame(scrollToHash);
      setTimeout(scrollToHash, 60);
    } else {
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener("load", function () { if (location.hash && !userMoved) setTimeout(scrollToHash, 0); });
  window.addEventListener("hashchange", function () { if (location.hash) alignHashScroll(); });
  window.addEventListener("popstate", alignHashScroll);

  window.BIE = { setFloor: setFloor, getFloor: function () { return activeFloor; } };

  // 메뉴·화면 색·층 선택은 조직 데이터를 기다리지 않는다 (그동안은 내장 데이터로 동작)
  allAgents = flattenAgents(units);
  initTheme();
  initMobileMenu();
  initScrollSpy();
  initCampusTabs();
  initDelegatedControls();

  if (typeof fetch === "function" && window.location.protocol !== "file:") {
    // 8초 안에 받지 못하면 내장 데이터로 그린다
    const abort = typeof AbortController === "function" ? new AbortController() : null;
    if (abort) setTimeout(function () { abort.abort(); }, 8000);
    fetch("./data/org.json", abort ? { signal: abort.signal } : undefined)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        bootstrap(Array.isArray(data.units) ? data.units : FALLBACK_UNITS);
      })
      .catch(function () {
        bootstrap(FALLBACK_UNITS);
      });
  } else {
    bootstrap(FALLBACK_UNITS);
  }
})();
