---
version: alpha
name: Room Rubato
description: 그림 속 방에서 익숙한 물건을 고르고, 내가 눈여겨보는 기준을 찾아가는 작은 편집실.
colors:
  canvas: "#FEF1D0"
  surface: "#FFFDF7"
  ink: "#010D6E"
  action: "#0042AF"
  on-action: "#FFFFFF"
  warm-accent: "#A84824"
typography:
  editorial-heading:
    fontFamily: MaruBuriSemiBold
    fontSize: 1.875rem
  body:
    fontFamily: Wanted Sans Variable
    fontSize: 1rem
  caption:
    fontFamily: Wanted Sans Variable
    fontSize: 0.75rem
rounded:
  button: 12px
  panel: 16px
spacing:
  gutter: 20px
  entry-gap: 12px
  section-gap: 24px
---
# Room Rubato

## Overview
집 앞에서 설명을 읽는 서비스가 아니라 방 안에서 하나를 직접 고르는 서비스다. 홈의 도슨트는 한 문장만 말한다. 작품 비교는 실제 이미지와 질문이 먼저 나온다. 관찰실은 조작하고 선택을 남기는 곳, 콘텐츠는 아직 저장할 필요 없이 둘러보는 목록이다.

## Colors
바탕의 종이색은 공간감을 위한 것이다. 본문과 폼 위의 질감 필터, 장식용 네온과 보라색 그라데이션은 사용하지 않는다. 파란 채움은 화면의 주 행동 하나에만 쓴다. 열린 것·선택한 것·저장된 것은 색 말고도 글과 상태로 표시한다.

## Typography
제목과 브랜드만 편집용 명조를 쓴다. 본문·버튼은 Wanted Sans. 12px 크기는 짧은 제목표나 출처용이지 본문 크기가 아니다. 라벨은 서술형 문장이 아니라 지금 하는 행동을 말한다.

## Layout
320×640에서 브랜드와 메뉴가 한 줄, 방과 첫 행동이 첫 화면에 보인다. 삽화의 숨은 물건은 필수 통로가 아니다. 키보드로 접근할 수 있는 분야 목록을 옆 동선으로 유지한다. 작은 화면에서 작품 비교는 두 이미지를 먼저 보이고, 출처와 해설은 각 작품 바로 아래에서 펼친다.

## Components
한 번에 주 버튼 하나. 목록은 큰 카드 반복보다 구분선, 제목과 짧은 예고 문장. 초점은 테두리로 확인되며 대화상자가 닫히면 원래 선택으로 돌아간다. 저장과 삭제는 첫 체험보다 뒤에 둔다. 계정·데이터 안내의 사실이나 범위는 스타일이나 카피 때문에 바꾸지 않는다.

## Release checks
신규·재방문을 따로 테스트한다. 320/360/390/412/768/1280에서 첫 화면과 다음 행동을 확인한다. 사례 이미지, 정오표·저장 안내는 실제 내용과 대조하며, 분석 도구 대신 테스트로 확인한 내용을 이용자 행동 실적으로 쓰지 않는다.

형식 참고: [Google Labs DESIGN.md](https://github.com/google-labs-code/design.md). 시각 사례는 [getdesign.md](https://getdesign.md/about)를 참고하되 다른 서비스의 외형을 복제하지 않는다.
