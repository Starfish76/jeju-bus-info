// config.js
// 제주 버스 정보: 공공데이터 API 대신 로컬 data.json을 사용하는 설정 파일

class LocalBusDataStore {
    constructor() {
        this._cache = null;
    }

    async _loadAllFromFile() {
        // 이미 한 번 읽었으면 캐시 사용
        if (this._cache) return this._cache;

        const response = await fetch('data.json', { cache: 'no-cache' });
        if (!response.ok) {
            throw new Error(`Failed to load data.json: ${response.status} ${response.statusText}`);
        }

        const json = await response.json();

        // data.json 구조: { "totCnt": ..., "count_fetched": ..., "data": [ ... ] }
        if (!Array.isArray(json.data)) {
            throw new Error('data.json has unexpected structure (missing "data" array)');
        }

        this._cache = json;
        return this._cache;
    }

    /**
     * 지금은 startStationId를 무시하고 제주 전체 노선을 반환.
     * 나중에 출발 정류장/노선번호별 필터링을 추가하려면 여기에서 처리하면 됨.
     */
    async fetchBusRoutes(_startStationId, options = {}) {
        if (options.skipCache) {
            this._cache = null;  // 강제 리로드
        }
        const all = await this._loadAllFromFile();
        return all; // { totCnt, count_fetched, data: [...] }
    }
}

const localBusStore = new LocalBusDataStore();

/**
 * script.js에서 사용하는 진입 함수.
 * 시그니처는 기존 그대로 유지해서 다른 코드 수정 없이 사용 가능.
 */
window.fetchRealBusData = async function (startStationId, options = {}) {
    return await localBusStore.fetchBusRoutes(startStationId, options);
};
