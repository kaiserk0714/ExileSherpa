# src

```
src/
├─ index.html      화면 틀
├─ app/            화면 코드. order.txt 순서대로 이어 붙인다
│   ├─ core/         시작, 메뉴, 입력, 저장, 패치 노트
│   ├─ stats/        분석, DPS, 생존
│   ├─ ascendancy/   전직
│   ├─ passive/      패시브
│   ├─ skill/        스킬
│   ├─ gear/         장비, 주얼, 플라스크, 호신부
│   │   └─ sim/        장비 시뮬레이션 창
│   ├─ weapon-set/   무기 세트
│   ├─ guide/        레벨링 가이드
│   └─ pob/          불러오기, 내보내기
├─ engine/         계산 코드: 빌드 구성(engine), DPS(calc), 방어(def), 저항(resist), 정신력(spirit), 무기 세트(sets), 추천(advise, roles), PoB(import, export)
├─ data/           게임 자료. input/은 자료를 만들 때만 쓰는 재료
├─ i18n/           영어 문구 (en.json 화면 코드, st.json 고정 화면)
├─ notes/          패치 노트 (ko.txt, en.txt)
├─ styles/         모양
├─ assets/         그림
├─ version.txt     버전
└─ tools/          build.sh 만들기, ship.sh 사이트에 올리기, update.sh 게임 패치 때 자료 갱신
```

`dist/`와 `poe2.html`은 `tools/build.sh`가 만듭니다. 직접 고치지 않습니다.

새 화면 파일을 만들면 `app/order.txt`에 이름을 넣습니다. 뒤 파일이 앞 파일의 함수를 덧씌우는 곳이 있어 순서를 지켜야 합니다.

## 패치 노트 문체

`notes/ko.txt`는 대화체(~해요, ~예요, ~했어요)를 쓰지 않고 짧은 명사형으로 적는다.

- 추가함, 변경함, 삭제함, 수정함, 표시함, 적용됨
- 줄 끝에 마침표를 찍지 않는다
