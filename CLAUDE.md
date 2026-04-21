# ずっと真夜中でいいのに。라이브 캘린더

zutomayo.net/live/ 의 전체 라이브 스케줄을 보여주는 웹앱.
빌드 도구 없음 — `index.html`을 브라우저에서 직접 열면 동작한다.

## 파일 구조

```
live-calender/
├── index.html   # 앱 셸 (마크업)
├── style.css    # 라이트 테마 스타일
├── data.js      # 전체 이벤트 데이터 (EVENTS 배열)
└── main.js      # 캘린더 렌더링 및 이벤트 핸들링
```

## 데이터 (data.js)

- 출처: zutomayo.net/live/2 ~ live/52
- 없는 페이지(404): live/1, 5, 11, 13, 27, 31
- live/43 아레나 투어 날짜는 live/47과 중복이므로 live/47만 사용
- 각 공연은 날짜별 개별 객체로 관리

### 이벤트 스키마

```js
{
  id: 52,                  // live/페이지 번호
  tourName: "투어명",
  type: "tour",            // tour | festival | special | member-only | online
  date: "2026-02-28",      // YYYY-MM-DD
  venue: "공연장명",
  city: "도시",
  country: "Japan",
  status: "SOLD_OUT",      // SOLD_OUT | AVAILABLE | CANCELLED | TBA
  detailUrl: "https://zutomayo.net/live/52"
}
```

### 이벤트 타입 색상

| type | 조건 | 색상 |
|------|------|------|
| tour | country === "Japan" | 보라 #7c3aed |
| tour | 해외 | 파랑 #0284c7 |
| festival | — | 초록 #16a34a |
| special | — | 주황 #d97706 |
| member-only | — | 빨강 #be123c |
| online | — | 회색 #64748b |
| (any) | status === CANCELLED | 회색 #9ca3af |

## UI 동작

- 초기 진입 시 가장 가까운 미래 공연이 있는 월로 이동
- 날짜 클릭 → 우측 상세 패널에 해당 날짜 공연 목록 표시
- 공연 없는 날짜 클릭 시 "공연 없음" 메시지 표시
- 일요일 날짜 빨간색, 토요일 파란색
- 오늘 날짜 보라 원으로 강조

## 데이터 추가/수정 방법

`data.js`의 `EVENTS` 배열에 객체를 추가한다. 날짜 오름차순 정렬을 권장하지만 필수는 아님 (렌더링 시 날짜로 필터링).

새 공연 추가 예시:
```js
{ id: 53, tourName: "새 투어명", type: "tour", date: "2026-07-01",
  venue: "공연장", city: "Tokyo", country: "Japan",
  status: "TBA", detailUrl: "https://zutomayo.net/live/53" },
```
