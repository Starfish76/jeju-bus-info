// --------------------
// 기본 상태값
// --------------------
const DEFAULT_START_STATION = '405002101';  // 지금은 의미 없음(필터 안 함)
let currentRoutes = [];
let currentStartStationId = DEFAULT_START_STATION;

let filteredRoutes = [];
let visibleRouteCount = 0;
const INITIAL_VISIBLE_ROUTES = 2; // 처음에 보여줄 카드 개수
const LOAD_MORE_STEP = 5;

let currentLanguage = 'en';
let map = null;
let etaTimer = null;
let stopClusterLayer = null;
// --------------------
// i18n (한/영/일 번역)
// --------------------
const translations = {
    en: {
        // 공통 상태 메시지
        loading_routes: "Loading Jeju bus routes...",
        empty_routes: "No routes were returned for this station.",
        fetch_error: "Unable to load bus data. Please try again.",
        eta_pending: "Calculating the next bus...",

        // 헤더 / 소개
        welcome_title: "Welcome to the Jeju Bus Info Platform",
        welcome_desc: "Check key Jeju routes and bus stops in one place.",
        bus_info: "Bus Information",
        lang_ko: "Korean",
        lang_en: "English",
        lang_ja: "Japanese",
        route_search_placeholder: "Search bus number (ex. 600, 730, 510)",
        stops_label: "stops",
        next_bus_label: "Next bus",
        minutes_short: "min",
        unnamed_route: "Unnamed route",

        // 지도 / 표
        map_title: "Bus Stop Map",
        comparison_title: "Key Routes",
        transport_type: "Route",
        cost: "Fare",
        time: "Avg. Time",
        pros: "Highlights",

        // 예시 노선 설명(기존 표용)
        route_101: "101",
        route_101_fare: "2,000 won",
        route_101_time: "50 min",
        route_101_note: "Direct airport - Jocheon - Gimnyeong - Seongsan - Namwon",

        route_102: "102",
        route_102_fare: "2,000 won",
        route_102_time: "55 min",
        route_102_note: "Direct Jeju Terminal - Airport - Aewol - Hallim - Daejeong",

        route_111: "111",
        route_111_fare: "2,000 won",
        route_111_time: "70 min",
        route_111_note: "Direct Airport - City Hall - Jeju National University Hospital - Daecheon-dong - Susan - Seongsan",

        route_121: "121",
        route_121_fare: "2,000 won",
        route_121_time: "60 min",
        route_121_note: "Pyoseon - Seongeup - Daecheon-dong - Donggwangyang - Airport",
        
        route_122: "122",
        route_122_fare: "2,000 won",
        route_122_time: "60 min",
        route_122_note: "Airport - Gonggwangyang - Daecheon-dong - Seongeup - Pyoseon",

        // 카드용 제목/설명 (상단 600/780/730 카드에 대응)
        airport_route: "600 Airport Limousine",
        route_desc: "Direct from Jeju Airport to Pyoseon",
        city_route: "780 Eastbound Express",
        city_route_desc: "Connects Jeju City to Pyoseon and Seongsan",

        // 푸터
        footer_text: "(c) 2024 Jeju Bus Info Platform. All rights reserved.",
        privacy: "Privacy Policy",
        terms: "Terms of Service",
        contact: "Contact",

        // Help page
        home: "Home",
        help_back: "Back to Bus Info",
        help_title: "How to use Kakao Map & Naver Map",
        help_intro: "Step-by-step guide for visitors who need English-friendly navigation in Korea.",
        help_warning: "Google Maps has limited transit/road coverage in Korea. For reliable directions, use Kakao Map or Naver Map instead.",
        help_kakao_title: "Kakao Map (카카오맵)",
        help_naver_title: "Naver Map (네이버지도)",
        help_install_label: "Install",
        help_language_label: "Language",
        help_search_label: "Search tips",
        help_transit_label: "Public transit",
        help_kakao_install_desc: "Search “Kakao Map” in App Store / Google Play and install.",
        help_kakao_lang_desc: "Tap ⋯ → Settings → Language → choose English (or your preferred language).",
        help_kakao_search_desc: "Use English names if available (e.g., “Jeju Airport”, “Seongsan Ilchulbong”). If not found, try Korean spelling copy/paste.",
        help_kakao_transit_desc: "Tap the bus/train icon after searching a place → pick your route → press Start for live guidance.",
        help_naver_install_desc: "Search “Naver Map” in App Store / Google Play and install.",
        help_naver_lang_desc: "Tap ⋯ → Settings → Language → select English (or another supported language).",
        help_naver_search_desc: "Works best with Korean names. If English fails, paste Korean text from this site or other sources.",
        help_naver_transit_desc: "After searching a destination, tap Directions → choose the bus tab → pick a route and start navigation.",
        help_quick_title: "Quick tips",
        help_quick_airport_label: "Airport to Pyoseon",
        help_quick_airport_desc: "Common routes: 600 (limousine), 730/780 (eastbound). Check our main page for live info.",
        help_quick_copy_label: "Copy & paste Korean",
        help_quick_copy_desc: "If English search fails, copy place names in Korean (e.g., “표선해수욕장”, “성산일출봉”).",
        help_quick_offline_label: "Offline prep",
        help_quick_offline_desc: "Screenshot directions when on Wi‑Fi. Both apps need data for live updates."
    },

    ko: {
        loading_routes: "제주 전체 버스 노선 정보를 불러오는 중입니다...",
        empty_routes: "표시할 버스 노선이 없습니다.",
        fetch_error: "버스 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.",
        eta_pending: "다음 버스를 계산하는 중...",

        welcome_title: "제주 버스 정보 플랫폼에 오신 것을 환영합니다",
        welcome_desc: "제주도의 주요 버스 노선과 정류장을 한눈에 확인하세요.",
        bus_info: "버스 정보",
        lang_ko: "한국어",
        lang_en: "영어",
        lang_ja: "일본어",
        route_search_placeholder: "버스 번호 검색 (예: 600, 730, 510)",
        stops_label: "정류장",
        next_bus_label: "다음 버스",
        minutes_short: "분",
        unnamed_route: "이름 없는 노선",

        map_title: "버스 정류장 지도",
        comparison_title: "주요 노선",
        transport_type: "노선",
        cost: "요금",
        time: "평균 소요 시간",
        pros: "특징",
        
        route_101: "101",
        route_101_fare: "2,000원",
        route_101_time: "50분",
        route_101_note: "제주공항–성산 직통",
        route_102: "102",
        route_102_fare: "2,000원",
        route_102_time: "55분",
        route_102_note: "제주터미널–공항–애월–한림–대정 직통",
        route_111: "111",
        route_111_fare: "2,000원",
        route_111_time: "70분",
        route_111_note: "제주공항–시청–제주대병원–대천동–수산–성산 직통",
        route_121: "121",
        route_121_fare: "2,000원",
        route_121_time: "60분",
        route_121_note: "표선–성읍–대천동–동광양–공항",
        route_122: "122",
        route_122_fare: "2,000원",
        route_122_time: "60분",
        route_122_note: "공항–공광양–대천동–성읍–표선",
        airport_route: "600 공항 리무진",
        route_desc: "제주공항에서 표선까지 연결하는 직통 노선",
        city_route: "780 동부 급행",
        city_route_desc: "제주시와 표선·성산을 연결하는 급행 버스",

        footer_text: "(c) 2024 제주 버스 정보 플랫폼. All rights reserved.",
        privacy: "개인정보 처리방침",
        terms: "이용 약관",
        contact: "문의하기",

        // Help page
        home: "홈",
        help_back: "버스 정보로 돌아가기",
        help_title: "카카오맵·네이버맵 사용 방법",
        help_intro: "한국에서 영어로 길찾기가 필요한 방문객을 위한 단계별 안내입니다.",
        help_warning: "Google 지도는 한국에서 대중교통/도로 정보가 제한적입니다. 정확한 안내를 위해 카카오맵 또는 네이버지도 사용을 권장합니다.",
        help_kakao_title: "카카오맵 (Kakao Map)",
        help_naver_title: "네이버지도 (Naver Map)",
        help_install_label: "설치",
        help_language_label: "언어",
        help_search_label: "검색 팁",
        help_transit_label: "대중교통",
        help_kakao_install_desc: "앱스토어/구글플레이에서 \"Kakao Map\"을 검색해 설치하세요.",
        help_kakao_lang_desc: "⋯ → 설정 → 언어 → 영어(또는 원하는 언어)로 변경.",
        help_kakao_search_desc: "가능하면 영문 지명을 사용하세요(예: Jeju Airport, Seongsan Ilchulbong). 없으면 한글 지명을 복사/붙여넣기.",
        help_kakao_transit_desc: "장소 검색 후 버스/기차 아이콘 선택 → 경로 선택 → 시작 버튼으로 안내 시작.",
        help_naver_install_desc: "\"Naver Map\"을 검색해 설치하세요.",
        help_naver_lang_desc: "⋯ → 설정 → 언어 → 영어(또는 지원 언어) 선택.",
        help_naver_search_desc: "한글 지명이 가장 잘 동작합니다. 영문 검색이 안 되면 한글을 복사해 붙여넣으세요.",
        help_naver_transit_desc: "목적지 검색 후 길찾기 → 버스 탭 선택 → 경로 선택 후 안내 시작.",
        help_quick_title: "빠른 팁",
        help_quick_airport_label: "공항 → 표선",
        help_quick_airport_desc: "주요 노선: 600(리무진), 730/780(동부 방면). 실시간 정보는 메인 페이지에서 확인하세요.",
        help_quick_copy_label: "한글 복사/붙여넣기",
        help_quick_copy_desc: "영문 검색이 안 되면 한글 지명을 복사해서 사용하세요(예: “표선해수욕장”, “성산일출봉”).",
        help_quick_offline_label: "오프라인 준비",
        help_quick_offline_desc: "와이파이에서 길찾기를 캡처해 두세요. 실시간 안내에는 데이터가 필요합니다.",

        // Language labels
        lang_ko: "한국어",
        lang_en: "영어",
        lang_ja: "일본어"
    },

    ja: {
        loading_routes: "済州島のバス路線を読み込み中です...",
        empty_routes: "表示できるバス路線がありません。",
        fetch_error: "バスデータを読み込めませんでした。後でもう一度お試しください。",
        eta_pending: "次のバスを計算中...",

        welcome_title: "済州バス情報プラットフォームへようこそ",
        welcome_desc: "済州島の主要バス路線と停留所を一目で確認できます。",
        bus_info: "バス情報",
        route_search_placeholder: "バス番号検索 (例: 600, 730, 510)",
        stops_label: "停留所",
        next_bus_label: "次のバス",
        minutes_short: "分",
        unnamed_route: "名前のない路線",

        map_title: "バス停マップ",
        comparison_title: "主要路線",
        transport_type: "路線",
        cost: "運賃",
        time: "平均所要時間",
        pros: "ポイント",

        route_101: "101",
        route_101_fare: "2,000ウォン",
        route_101_time: "50分",
        route_101_note: "済州空港–城山直通",
        route_102: "102",
        route_102_fare: "2,000ウォン",
        route_102_time: "55分",
        route_102_note: "済州ターミナル–空港–アェウォル–ハンリム–テジョン直通",
        route_111: "111",
        route_111_fare: "2,000ウォン",
        route_111_time: "70分",
        route_111_note: "済州空港–市庁–済州大学病院–大川洞–水産–城山直通",
        route_121: "121",
        route_121_fare: "2,000ウォン",
        route_121_time: "60分",
        route_121_note: "表善–城邑–大川洞–東光陽–空港",
        route_122: "122",
        route_122_fare: "2,000ウォン",
        route_122_time: "60分",
        route_122_note: "空港–公光陽–大川洞–城邑–表善",
        airport_route: "101 空港リムジン",
        route_desc: "済州空港から表善までの直通バス",
        city_route: "102 東部エクスプレス",
        city_route_desc: "済州市と表善・城山を結ぶエクスプレスバス",

        footer_text: "(c) 2024 済州バス情報プラットフォーム. All rights reserved.",
        privacy: "プライバシーポリシー",
        terms: "利用規約",
        contact: "お問い合わせ",

        // Help page
        home: "ホーム",
        help_back: "バス情報に戻る",
        help_title: "Kakao Map と Naver Map の使い方",
        help_intro: "韓国で英語対応のナビが必要な旅行者向けステップガイドです。",
        help_warning: "Google マップは韓国での交通/道路情報が限定的です。正確な案内には Kakao Map または Naver Map を利用してください。",
        help_kakao_title: "Kakao Map（カカオマップ）",
        help_naver_title: "Naver Map（ネイバーマップ）",
        help_install_label: "インストール",
        help_language_label: "言語",
        help_search_label: "検索のコツ",
        help_transit_label: "公共交通",
        help_kakao_install_desc: "App Store / Google Playで「Kakao Map」を検索してインストール。",
        help_kakao_lang_desc: "⋯ → 設定 → 言語 → 英語（または希望の言語）を選択。",
        help_kakao_search_desc: "可能なら英語名を使用（例: Jeju Airport, Seongsan Ilchulbong）。見つからない場合は韓国語名をコピー＆ペースト。",
        help_kakao_transit_desc: "場所検索後にバス/電車アイコン → ルートを選択 → Start を押して案内開始。",
        help_naver_install_desc: "「Naver Map」を検索してインストール。",
        help_naver_lang_desc: "⋯ → 設定 → 言語 → 英語（または対応言語）を選択。",
        help_naver_search_desc: "韓国語名が最も安定します。英語で出ない場合は韓国語をコピー＆ペーストしてください。",
        help_naver_transit_desc: "目的地検索後に Directions → バスタブ → ルート選択して案内開始。",
        help_quick_title: "クイックヒント",
        help_quick_airport_label: "空港 → 表善",
        help_quick_airport_desc: "主な路線: 600（リムジン）、730/780（東部方面）。リアルタイム情報はメインページで確認してください。",
        help_quick_copy_label: "韓国語をコピー＆ペースト",
        help_quick_copy_desc: "英語検索で出ない場合は韓国語地名をコピーして使ってください（例: “表善海水浴場”, “城山日出峰”）。",
        help_quick_offline_label: "オフライン準備",
        help_quick_offline_desc: "Wi‑Fiで経路をスクリーンショット。リアルタイム案内にはデータ通信が必要です。",

        // Language labels
        lang_ko: "韓国語",
        lang_en: "英語",
        lang_ja: "日本語"
    }
};

function getTranslation(key) {
    const dict = translations[currentLanguage] || translations.en;
    return dict[key] || translations.en[key] || key;
}

function changeLanguage(lang) {
    if (!translations[lang]) lang = 'en';
    currentLanguage = lang;

    // data-translate 속성 가진 모든 요소 업데이트
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.dataset.translate;
        const value = getTranslation(key);
        if (value) el.textContent = value;
    });

    // 언어 버튼 라벨도 번역
    document.querySelectorAll('.lang-btn').forEach(btn => {
        const labelKey = `lang_${btn.dataset.lang}`;
        const label = getTranslation(labelKey);
        if (label) btn.textContent = label;
    });

    const searchInput = document.getElementById('route-search-input');
    if (searchInput) {
        searchInput.placeholder = getTranslation('route_search_placeholder');
    }

    // 언어 버튼 active 표시
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // 이미 노선이 로딩된 상태라면 카드도 다시 그려주기
    if (currentRoutes.length) {
        if (filteredRoutes.length) {
            renderFilteredRoutes();
        } else {
            renderBusRoutes(currentRoutes);
        }
        updateBusTimes(true);
    }
}

function setupEventListeners() {
    // 언어 버튼
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            changeLanguage(lang);
        });
    });

    // (미래용) 노선 카드 클릭 → 지도에 경로 표시할 때를 위해 이벤트 위임
    const routesContainer = document.querySelector('.bus-routes');
    if (routesContainer) {
        routesContainer.addEventListener('click', (event) => {
            const card = event.target.closest('.route-card');
            if (!card) return;
            const routeId = card.dataset.routeId;
            const route = currentRoutes.find(r => r.routeId === routeId);
            if (!route) return;

            // TODO: 여기서 route 정보를 이용해 지도에 경로 표시 기능 구현
            console.log('[TODO] show route on map for:', route);
        });
    }
}

// --------------------
// DOM 준비되면 실행
// --------------------
document.addEventListener('DOMContentLoaded', () => {
    // 기존 초기화 로직
    setupEventListeners();
    changeLanguage(currentLanguage);
    setTimeout(initializeMap, 100);

    const hasBusPanel = document.getElementById('bus-panel');
    if (hasBusPanel) {
        // 🔍 검색창 & 더보기 버튼 이벤트 연결
        setupRouteSearch();
        setupLoadMoreButton();

        // 실제 버스 데이터 로딩
        loadBusRoutes();
        startRealTimeUpdates();
    }
});

// --------------------
// 버스 노선 로딩(data.json 사용)
// --------------------
async function loadBusRoutes(startStationId = DEFAULT_START_STATION, options = {}) {
    currentStartStationId = startStationId;
    setBusPanelMessage(getTranslation('loading_routes'));

    try {
        const response = await window.fetchRealBusData(startStationId, options);
        if (!response || !Array.isArray(response.data) || response.data.length === 0) {
            setBusPanelMessage(getTranslation('empty_routes'));
            currentRoutes = [];
            filteredRoutes = [];
            return;
        }

        currentRoutes = response.data;

        // 🔍 현재 검색어 기준으로 필터링해서 렌더링
        applyRouteFilter();
    } catch (error) {
        console.error('Failed to load real bus routes:', error);
        setBusPanelMessage(getTranslation('fetch_error'));
    }
}

// 🔍 검색 조건에 따라 currentRoutes → filteredRoutes
function applyRouteFilter() {
    const input = document.getElementById('route-search-input');
    const query = input ? input.value.trim().toLowerCase() : '';

    if (!currentRoutes.length) {
        setBusPanelMessage(getTranslation('empty_routes'));
        toggleLoadMore(false);
        return;
    }

    if (!query) {
        // 검색어 없으면 전체 노선을 대상으로 (하지만 화면에는 일부만)
        filteredRoutes = [...currentRoutes];
    } else {
        // routeNumber 기준 부분 일치 검색
        filteredRoutes = currentRoutes.filter(route =>
            String(route.routeNumber || '').toLowerCase().includes(query)
        );
    }

    if (!filteredRoutes.length) {
        setBusPanelMessage(getTranslation('empty_routes'));
        toggleLoadMore(false);
        return;
    }

    // 처음에는 2개만 보여줌
    visibleRouteCount = Math.min(INITIAL_VISIBLE_ROUTES, filteredRoutes.length);
    renderFilteredRoutes();
}

// 필터된 결과 중 visibleRouteCount 만큼만 카드로 렌더링
function renderFilteredRoutes() {
    const container = document.querySelector('.bus-routes');
    if (!container) return;

    const routesToShow = filteredRoutes.slice(0, visibleRouteCount);
    container.innerHTML = routesToShow.map(createRouteCard).join('');

    const hasMore = filteredRoutes.length > visibleRouteCount;
    toggleLoadMore(hasMore);

    // 카드 다시 그릴 때 ETA도 다시 표시
    updateBusTimes(true);
}

// 기존 renderBusRoutes 호출이 어딘가에서 쓰일 수 있으니,
// 내부적으로 새 로직을 사용하게만 바꿔 둠 (호환용)
function renderBusRoutes(routes) {
    currentRoutes = routes || [];
    filteredRoutes = [...currentRoutes];
    visibleRouteCount = Math.min(INITIAL_VISIBLE_ROUTES, filteredRoutes.length);
    renderFilteredRoutes();
}

// 더보기 버튼 상태 제어
function toggleLoadMore(show) {
    const btn = document.getElementById('load-more-routes');
    if (!btn) return;

    if (!show) {
        btn.style.display = 'none';
        return;
    }

    const remaining = filteredRoutes.length - visibleRouteCount;
    btn.style.display = 'block';
    btn.textContent = remaining > 0 ? `더보기 (${remaining})` : '더보기';
}

// 🔍 검색창 이벤트 연결
function setupRouteSearch() {
    const input = document.getElementById('route-search-input');
    const button = document.getElementById('route-search-btn');
    if (!input || !button) return;

    const triggerSearch = () => {
        applyRouteFilter();
    };

    button.addEventListener('click', triggerSearch);

    // 엔터 키로도 검색 가능
    input.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            triggerSearch();
        }
    });
}

// ➕ 더보기 버튼 클릭 시 추가 카드 표시
function setupLoadMoreButton() {
    const btn = document.getElementById('load-more-routes');
    if (!btn) return;

    btn.addEventListener('click', () => {
        if (!filteredRoutes.length) return;

        visibleRouteCount = Math.min(
            filteredRoutes.length,
            visibleRouteCount + LOAD_MORE_STEP
        );

        renderFilteredRoutes();
    });
}

function createRouteCard(route) {
    const kmLength = route.routeLength ? `${(Number(route.routeLength) / 1000).toFixed(1)} km` : '';
    const stationInfo = route.stationCount ? `${route.stationCount} ${getTranslation('stops_label')}` : '';
    const extra = [stationInfo, kmLength].filter(Boolean).join(' · ');
    const title = route.routeName || getTranslation('unnamed_route');

    return `
        <div class="route-card" data-route-id="${route.routeId}">
            <div class="route-number">${route.routeNumber || '-'}</div>
            <div class="route-info">
                <h4>${title}</h4>
                <p>${route.startStationName || '-'} → ${route.endStationName || '-'}</p>
                <div class="route-times">
                    <span class="next-time js-next-bus" data-route-id="${route.routeId}">
                        ${getTranslation('eta_pending')}
                    </span>
                    ${extra ? `<span class="route-meta">${extra}</span>` : ''}
                </div>
            </div>
        </div>
    `;
}

function setBusPanelMessage(message) {
    const container = document.querySelector('.bus-routes');
    if (container) {
        container.innerHTML = `<p class="bus-status">${message}</p>`;
    }
}

function refreshBusInfo() {
    const refreshBtn = document.querySelector('.refresh-btn');
    if (!refreshBtn) return;

    const originalContent = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<div class="loading"></div>';

    loadBusRoutes(currentStartStationId, { skipCache: true })
        .finally(() => {
            refreshBtn.innerHTML = originalContent;
        });
}

function updateBusTimes(force = false) {
    if (!currentRoutes.length) return;

    document.querySelectorAll('.js-next-bus').forEach(span => {
        const route = currentRoutes.find(r => r.routeId === span.dataset.routeId);
        const eta = generatePseudoEta(route);
        // 지금은 영어로 고정. 필요하면 i18n 키로 분리 가능
        span.textContent = `${getTranslation('next_bus_label')}: ${eta} ${getTranslation('minutes_short')}`;
    });

    if (force) return;
}

function generatePseudoEta(route) {
    if (!route) return Math.floor(Math.random() * 10) + 5;
    const length = Number(route.routeLength) || 80000;
    const base = Math.max(5, Math.round(length / 8000));
    return base + Math.floor(Math.random() * 6);
}

// --------------------
// 지도: 제주도 전체 보기
// --------------------
// --------------------
// 지도: 제주도 전체 보기 + 정류장 클러스터
// --------------------
const JEJU_CENTER = [33.38, 126.55];  // 제주도 대략 중심
const JEJU_ZOOM = 10;                  // 처음에는 제주 전체가 보이는 줌 레벨

function initializeMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) {
        console.warn('Map container (#map) not found.');
        return;
    }
    if (typeof L === 'undefined') {
        console.warn('Leaflet (L) is not loaded.');
        return;
    }

    if (map) {
        // 이미 만들어져 있다면 뷰만 재설정
        map.setView(JEJU_CENTER, JEJU_ZOOM);
        return;
    }

    map = L.map('map').setView(JEJU_CENTER, JEJU_ZOOM);

    // 기본 타일: OSM
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // ✅ 여기서 정류장 GeoJSON을 클러스터로 로딩
    loadBusStopMarkers();
}

/**
 * bus_stop.geojson을 불러와서 클러스터 마커로 지도에 추가
 * - 파일 위치: index.html과 같은 폴더에 bus_stop.geojson 있다고 가정
 *   (다른 위치면 경로만 바꿔주면 됨)
 */
async function loadBusStopMarkers() {
    if (!map) return;

    // 기존 클러스터가 있다면 제거 (새로고침 대비)
    if (stopClusterLayer) {
        map.removeLayer(stopClusterLayer);
        stopClusterLayer = null;
    }

    try {
        const response = await fetch('bus_stop.geojson', { cache: 'no-cache' });
        if (!response.ok) {
            throw new Error(`Failed to load bus_stop.geojson: ${response.status} ${response.statusText}`);
        }

        const geojson = await response.json();

        // 클러스터 그룹 생성
        stopClusterLayer = L.markerClusterGroup({
            // 특정 줌 이상에서는 클러스터 풀고 개별 마커로 보여주기
            disableClusteringAtZoom: 16,
            maxClusterRadius: 60
        });

        // GeoJSON → Leaflet 레이어
        const stopsLayer = L.geoJSON(geojson, {
            pointToLayer: (feature, latlng) => {
                const props = feature.properties || {};
                const name = props.stop_name || '정류장';
                const desc = props.description || '';

                const popupHtml = `
                    <strong>${name}</strong>
                    ${desc ? `<br>${desc}` : ''}
                `;

                return L.marker(latlng).bindPopup(popupHtml);
            }
        });

        stopClusterLayer.addLayer(stopsLayer);
        stopClusterLayer.addTo(map);

        // 전체 정류장이 화면에 적당히 보이도록 맞추기 (원하면 주석 해제)
        // const bounds = stopClusterLayer.getBounds();
        // if (bounds.isValid()) {
        //     map.fitBounds(bounds, { padding: [20, 20] });
        // }

        console.log('✅ bus_stop.geojson loaded with clustering');

    } catch (error) {
        console.error('❌ Failed to load bus_stop.geojson:', error);
    }
}




function startRealTimeUpdates() {
    if (etaTimer) clearInterval(etaTimer);
    // 1분마다 ETA 다시 계산 (지금은 랜덤이지만 구조만 유지)
    etaTimer = setInterval(() => {
        updateBusTimes(false);
    }, 60 * 1000);
}
