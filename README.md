# Vestry (베스트리)

**입어 보고 사는 옷 쇼핑몰.** 키, 몸무게, 성별, 둘레 치수를 넣으면 회색 3D 마네킹이 내 체형으로 바뀌고, 고른 옷을 입은 모습을 마우스로 돌려 볼 수 있습니다.

이름은 라틴어 vestis(옷)와 영어 try(입어 보다)를 합친 것입니다. 영어 단어 vestry 에는 성직자가 옷을 갈아입는 방이라는 뜻도 있습니다.

- 메인 페이지: 히어로, 광고, 상품 목록
- 상품 상세 페이지: 사진 6장, 상품 설명, 3D 피팅룸, 사이즈 추천
- 장바구니까지 쓸 수 있는 데모이며 로그인과 결제는 없습니다.

## 기술 구성

- React 19, React Router 8, Zustand 5, TanStack Query 5, TypeScript 7, Vite 8
- 3D: three.js, React Three Fiber
- 아키텍처: Feature-Sliced Design(FSD)

## 세팅

Node.js 24를 권장합니다. 22.22 이상의 22 버전과 26 이상도 쓸 수 있고, 23과 25는 지원하지 않습니다. fnm 을 쓰면 `fnm use` 로 `.node-version` 에 적힌 버전에 맞출 수 있습니다.

```bash
npm install
```

별도 서버나 환경 변수는 필요 없습니다. 나중에 환경 변수가 생기면 `.env.example` 에 이름을 적고 실제 값은 `.env.local` 에 둡니다. 상품 데이터, 사진, 3D 파일이 모두 `public/` 에 들어 있습니다.

## 실행

```bash
npm run dev       # 개발 서버. http://localhost:5173
npm run build     # 타입 검사 후 dist/ 에 빌드
npm run preview   # 빌드 결과 확인. http://localhost:4173
```

3D 화면에는 WebGL 2를 지원하는 브라우저가 필요합니다.

## 검사

```bash
npm run check     # 아래 네 가지를 차례로 실행
npm run lint      # oxlint
npm run lint:fsd  # FSD 계층 규칙(steiger)
npm test          # vitest
npm run format    # prettier 로 정리
```

## 화면

| 주소                   | 내용                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `/`                    | 히어로(3D 마네킹과 줄자), 광고, 상품 목록. 종류, 성별, 정렬 조건은 주소에 남습니다. |
| `/products/:productId` | 사진 6장, 구매 옵션, 피팅룸, 상품 설명, 완성 치수표                                 |

장바구니와 내 치수는 브라우저의 localStorage 에 저장됩니다. 로그인과 결제는 없습니다.

## 폴더 구조

위 계층은 아래 계층만 가져다 쓸 수 있고, 다른 슬라이스는 `index.ts` 로만 접근합니다.

```text
src/
  app/        라우터, 공통 레이아웃, 전역 스타일, QueryClient
  pages/      home, product-detail, not-found
  widgets/    화면 블록: hero-fitting-stage, promotion-banners, product-catalog,
              fitting-room, product-gallery, cart-drawer 등
  features/   사용자 동작: edit-body-measurements, coordinate-outfit,
              select-product-option, add-to-cart, filter-products
  entities/   product, mannequin(3D 엔진), body-profile, cart
  shared/     공통 컴포넌트(ui), API 요청(api), 경로(config), 도구 함수(lib)
tools/        3D 파일과 상품 사진을 만드는 스크립트
public/       상품 데이터(api), 사진(images), 3D 파일(avatar)
```

상태는 성격에 따라 나눕니다.

- 서버에서 받는 상품과 3D 파일: TanStack Query
- 새로고침해도 남아야 하는 내 치수와 장바구니: Zustand
- 목록의 필터와 정렬: 주소의 검색 매개변수
- 한 화면에서만 쓰는 값: `useState`

## 코드 규칙

- 이름만 보고 역할을 알 수 있게 짓습니다. `data`, `item`, `handler` 대신 `cartLine`, `fittedGarment`, `requestViewAngle` 처럼 씁니다.
- 참, 거짓 값은 `is`, `has`, `can` 으로 시작하고, 단위가 있는 숫자는 `heightCm`, `weightKg` 처럼 단위를 붙입니다.
- 컴포넌트 파일은 `PascalCase.tsx`, 나머지는 `kebab-case.ts` 를 씁니다. 스타일은 컴포넌트 옆의 CSS Modules 에 둡니다.
- 주석에는 코드로 알 수 없는 이유만 적습니다.

## 피팅 엔진

`src/entities/mannequin/lib` 에 있으며 모든 계산이 브라우저에서 이루어집니다.

1. `solve-body-shape.ts`: 마네킹 메시의 높이가 입력한 키와, 부피가 몸무게와 맞을 때까지 체형을 조절합니다. 가슴, 허리, 엉덩이를 입력하면 해당 단면의 둘레도 맞춥니다.
2. `fit-garment.ts`: 옷을 몸에 묶고, 사이즈 치수만큼 품을 주고, 몸과 안쪽 옷 밖으로 밀어냅니다.
3. `dress-mannequin.ts`: 안쪽 옷부터 차례로 입히고 겉옷에 가려진 면을 지웁니다.

알아 둘 점:

- 천의 물리 시뮬레이션이 아니라 사이즈별 품의 차이를 보여 주는 근사입니다. 주름과 원단의 늘어남은 계산하지 않습니다.
- 둘레를 비워 두면 키와 몸무게로 추정하므로 실제와 다를 수 있습니다.
- 몸무게가 많이 나가는 체형에서는 허리 뒤쪽이나 깃에 작은 틈이 보일 수 있습니다.

## 상품 추가

1. `public/api/products.json` 에 상품을 추가합니다. 형식은 `src/entities/product/model/types.ts` 의 `Product` 입니다.
2. 새 3D 옷이면 `tools/avatar-assets/garment-catalog.ts` 에 원본과 저작자를 적고 3D 파일을 다시 만듭니다.
3. `npm run assets:photos <productId>` 로 상품 사진을 만듭니다. Google Chrome 이 설치되어 있어야 합니다.

3D 파일을 다시 만들려면 원본을 아래 구조로 받아 둡니다.

```text
<원본 폴더>/
  body/    MakeHuman 저장소의 makehuman/data 중 3dobjs, rigs, targets
  packs/   에셋 팩의 압축을 푼 폴더: dress01, dress03, pants01, pants02,
           shirts01, shirts02, skirts02, suits01, system
```

```bash
npm run assets:avatar -- <원본 폴더>
```

에셋 팩은 [MakeHuman Community](https://static.makehumancommunity.org/assets/assetpacks.html)에서 받습니다.

## 3D 모델 저작자 표시

마네킹의 바탕은 MakeHuman(CC0)이고, 옷은 MakeHuman Community 의 CC0 및 CC BY 모델을 가공했습니다. 옷마다 저작자와 라이선스가 [public/avatar/CREDITS.txt](public/avatar/CREDITS.txt)에 있습니다. CC BY 모델이 들어 있으므로 배포할 때 이 파일과 바닥글의 링크를 지우지 마세요.
