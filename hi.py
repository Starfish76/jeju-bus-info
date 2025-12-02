# jeju_bus_dump.py
# 필요 라이브러리: pip install requests

import json
import requests

JEJU_BUS = {
    "BASE_URL": "https://open.jejudatahub.net/api/proxy/aaatD6D1atta1611at1t6a1b6at1b11a",
    "API_KEY": "pp40rj66_647c6tje_06t3337bt30j73",  # 네 키
}

def fetch_all_bus_routes(start_station_id=None, limit=100):
    """
    버스 노선 기본 정보 API 전체 페이지를 돌면서 data를 모두 모은다.
    start_station_id 를 주면 그 정류소 기준으로 필터링해서 가져옴.
    """
    # pdf 가이드에 나온 형식:
    # https://open.jejudatahub.net/api/proxy/{dataset_id}/{your_appkey}?number=1&limit=100&startStationId=...
    base_url = JEJU_BUS["BASE_URL"].rstrip("/")
    api_key = JEJU_BUS["API_KEY"]
    url = f"{base_url}/{api_key}"

    page = 1
    all_data = []
    total_cnt = None

    while True:
        params = {
            "number": page,   # 페이지 번호
            "limit": limit,   # 페이지당 개수 (최대 100)
        }
        if start_station_id is not None:
            params["startStationId"] = str(start_station_id)

        print(f"[INFO] 요청: page={page}, params={params}")
        resp = requests.get(url, params=params, timeout=10)
        resp.raise_for_status()

        body = resp.json()

        if total_cnt is None:
            total_cnt = body.get("totCnt")

        data_page = body.get("data", [])
        has_more = body.get("hasMore", False)

        all_data.extend(data_page)
        print(
            f"[INFO] page {page} 수신: {len(data_page)}건, "
            f"누적 {len(all_data)}건 (totCnt={total_cnt})"
        )

        if not has_more:
            break

        page += 1

    # totCnt가 None 이면 실제 개수로라도 채워줌
    if total_cnt is None:
        total_cnt = len(all_data)

    # 원하는 형태대로 감싸서 반환 (원하면 그냥 all_data만 저장해도 됨)
    return {
        "totCnt": total_cnt,
        "count_fetched": len(all_data),
        "data": all_data,
    }

def main():
    # 모든 노선: start_station_id=None
    # 특정 출발 정류장만 보고 싶으면 여기에 ID 문자열을 넣어줘 예) "405002101"
    START_STATION_ID = None

    result = fetch_all_bus_routes(start_station_id=START_STATION_ID, limit=100)

    # data.json으로 저장 (UTF-8, 한글 깨지지 않게)
    with open("data.json", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print("\n[DONE] data.json 저장 완료!")
    print(f"totCnt={result['totCnt']}, 실제로 저장된 개수={result['count_fetched']}")

if __name__ == "__main__":
    main()
