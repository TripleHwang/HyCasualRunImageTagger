# HyCasual Run Image Tagger

로컬 플레이 영상을 브라우저에서 열고, 게임별 태그와 단축키를 직접 구성해서 레벨 이벤트를 기록하는 정적 웹앱입니다.

서버, 설치, 빌드 과정 없이 `index.html`만 열어 사용할 수 있습니다.

## 실행

1. 이 저장소를 내려받습니다.
2. `index.html`을 브라우저로 엽니다.
3. 상단 `Video` 버튼으로 로컬 플레이 영상을 선택합니다.

브라우저 보안 정책상 draft에는 영상 파일 자체가 저장되지 않습니다. draft를 다시 불러온 뒤에는 `Video`로 같은 영상을 다시 선택해야 합니다.

## 주요 기능

- 로컬 영상 파일 불러오기
- Space/J/L/Shift+J/Shift+L 기반 영상 제어
- 게임별 태그 추가, 수정, 삭제
- 태그별 단축키 매핑
- 단축키 충돌 시 기존 매핑 자동 해제
- 태그 클릭 또는 단축키 입력으로 이벤트 기록
- 기록된 이벤트 선택, 수정, 삭제, undo
- 레벨별 통계 자동 계산
- 브라우저 localStorage draft 저장/불러오기
- `.draft.json` 파일 export/import
- `raw_tags.json`, `level_profile.json`, `unity_beats.json`, `summary.csv` export

## 기본 태깅 흐름

1. `Video` 버튼으로 영상을 불러옵니다.
2. 레벨 시작 지점에서 `Start` 태그를 찍습니다.
3. 이벤트가 보일 때마다 `Reward`, `Good Gate`, `Bad Gate`, `Obstacle`, `New Mech` 같은 태그를 찍습니다.
4. 피니시 또는 EOL 시작 지점에서 `Finish` 태그를 찍습니다.
5. 레벨 종료 지점에서 `End` 태그를 찍습니다.
6. `Stats`, `Events`, `Export Preview` 탭에서 결과를 확인합니다.

## Tag Library

오른쪽 `Tag Library`에서 프로젝트별 태그 세트를 관리합니다.

- `New Tag`: 새 태그 입력 시작
- `Label`: 화면에 보이는 태그 이름
- `Type`: export에 들어가는 내부 타입 ID
- `Shortcut`: 태그 입력 단축키
- `Color`: Quick Tags, timeline, table pill 색상
- `Add / Update`: 태그 추가 또는 수정
- `Delete`: 선택한 태그 정의 삭제

`level_start`, `level_end`, `finish`는 레벨 통계 계산에 필요한 core tag라 삭제할 수 없습니다. Label, Shortcut, Color는 수정할 수 있습니다.

이미 찍힌 이벤트의 태그 정의를 삭제해도 이벤트 자체는 유지됩니다. 정의가 없는 타입은 회색 fallback 태그로 표시됩니다.

## Draft

Draft는 작업 중간 저장본입니다.

- `Save Draft`: 현재 브라우저의 localStorage에 저장
- `Load Draft`: localStorage에서 복원
- `Export Draft`: `<project_id>.draft.json` 파일로 다운로드
- `Import Draft`: `.draft.json` 파일에서 복원

Draft에 포함되는 값:

- 프로젝트 정보
- base speed
- 게임별 태그 세트
- 태그 shortcut 매핑
- 찍은 이벤트 목록
- 생성/수정 시간
- 영상 파일명

영상 파일 자체는 draft에 포함되지 않습니다.

## Export 파일

- `raw_tags.json`: 원본 이벤트 목록
- `level_profile.json`: 레벨별 난이도/구간 통계
- `unity_beats.json`: Unity 쪽에서 쓰기 쉬운 beat 데이터
- `summary.csv`: 레벨별 요약 표

## 단축키

- `Space`: 재생/일시정지
- `J`: 0.5초 뒤로
- `L`: 0.5초 앞으로
- `Shift+J`: 0.1초 뒤로
- `Shift+L`: 0.1초 앞으로
- `Z`: 마지막 태그 undo
- `Delete`: 선택한 이벤트 삭제
- `Enter`: 선택한 이벤트 시간 입력으로 포커스 이동
- `?`: Shortcuts 탭 열기

태그 입력 단축키는 `Tag Library`에서 게임별로 직접 설정합니다.

