<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg" />
  <img src="docs/images/logo-light.svg" alt="Vestry" width="320" />
</picture>

**입어 보고 사는 옷 쇼핑몰**

키와 몸무게를 넣으면 회색 3D 마네킹이 내 체형으로 바뀌고,<br />고른 옷을 입은 모습을 마우스로 돌려 볼 수 있습니다.

<img src="docs/images/home.webp" alt="Vestry 첫 화면. 왼쪽에 성별과 몸무게 입력이 있고, 오른쪽에 키 162cm를 가리키는 줄자와 옷을 입은 마네킹이 서 있다." width="100%" />

</div>

이름은 라틴어 vestis(옷)와 영어 try(입어 보다)를 합친 것입니다. 장바구니까지 쓸 수 있는 데모이며 로그인과 결제는 없습니다.

## 바로 실행하기

Node.js 24를 권장합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다. 별도 서버나 환경 변수는 필요 없습니다.

## 내 몸에 입혀보기

같은 후드 스웨트셔츠를 두 체형에 입힌 모습입니다. 마네킹의 키와 부피, 둘레가 입력한 치수에 맞게 바뀌고, 옷은 사이즈표의 치수만큼 품이 달라집니다.

| 여성 155cm, 48kg, S 사이즈                                                                                                         | 남성 188cm, 95kg, XL 사이즈                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/images/body-small.webp" alt="155cm, 48kg 여성 체형의 마네킹이 S 사이즈 후드 스웨트셔츠를 입은 모습" width="100%" /> | <img src="docs/images/body-large.webp" alt="188cm, 95kg 남성 체형의 마네킹이 XL 사이즈 후드 스웨트셔츠를 입은 모습" width="100%" /> |

- 성별, 키, 몸무게를 넣고, 필요하면 가슴, 허리, 엉덩이 둘레를 더합니다.
- 마우스로 끌어 돌리고, 버튼으로 앞, 옆, 뒤를 보거나 확대합니다.
- 내 몸과 옷의 치수를 부위별로 비교해 맞는 사이즈를 추천합니다.
- 어울리는 상의, 하의, 겉옷을 함께 입혀 봅니다.
- 치수를 이름 붙여 여러 개 저장해 두고 피팅룸에서 골라 바로 입어 봅니다.

## 화면

<img src="docs/images/fitting-room.webp" alt="피팅룸. 왼쪽에 내 치수 입력, 가운데에 코트를 입은 마네킹, 오른쪽에 사이즈 추천과 치수 비교표가 있다." width="100%" />

| 상품 목록                                                                                                   | 상품 상세                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/images/product-list.webp" alt="옷 종류, 성별, 정렬로 고를 수 있는 상품 목록" width="100%" /> | <img src="docs/images/product-detail.webp" alt="코트 사진 6장과 색상, 사이즈 선택이 있는 상품 상세 페이지" width="100%" /> |

| 주소                   | 내용                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `/`                    | 히어로, 광고, 상품 목록. 종류, 성별, 정렬 조건은 주소에 남습니다.                       |
| `/products/:productId` | 사진 6장, 구매 옵션, 3D 피팅룸, 상품 설명, 완성 치수표                                  |
| `/mypage`              | 신상정보(이름, 닉네임, 휴대전화)                                                        |
| `/mypage/body-presets` | 신체정보 프리셋 조회, 등록, 수정, 삭제                                                  |
| `/mypage/addresses`    | 별칭을 붙인 주소 조회, 등록, 수정, 삭제                                                 |
| `/mypage/purchases`    | 구매내역. 검색 기간은 주소에 남습니다.                                                  |
| 모든 화면              | 메뉴, 마이페이지, 장바구니, 바닥글. 장바구니와 내 치수는 브라우저의 localStorage에 남음 |

### 마이페이지의 가상 유저

로그인과 데이터베이스가 생기기 전까지 가상 유저 `user00000001` 하나로 동작합니다. 유저 키는 `src/shared/config/current-user.ts`에 있습니다.

| 정보            | 두는 곳                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| 신체정보 프리셋 | localStorage. 하나마다 `user00000001_20261230150405006`처럼 유저 키와 만든 날짜, 시각(밀리초까지)을 이은 키를 씁니다. |
| 주소            | localStorage의 `user00000001_addresses`                                                                               |
| 신상정보        | `public/api/users/user00000001/profile.json`의 예시 데이터. 보기만 할 수 있습니다.                                    |
| 구매내역        | `public/api/users/user00000001/purchases.json`의 예시 데이터. 결제 기능이 없어 장바구니와 이어지지 않습니다.          |

## 세팅과 명령어

| 항목      | 지원 범위                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| Node.js   | 24 권장. 22.22 이상의 22 버전과 26 이상도 가능하고, 23과 25는 지원하지 않습니다. fnm을 쓰면 `fnm use`로 맞춥니다. |
| 브라우저  | WebGL 2를 지원하는 Chrome 111, Edge 111, Firefox 114, Safari 16.4 이상                                            |
| 환경 변수 | 지금은 없습니다. 생기면 `.env.example`에 이름을 적고 실제 값은 `.env.local`에 둡니다.                             |

| 명령어             | 하는 일                               |
| ------------------ | ------------------------------------- |
| `npm run dev`      | 개발 서버 실행. http://localhost:5173 |
| `npm run build`    | 타입 검사 후 `dist/`에 빌드           |
| `npm run preview`  | 빌드 결과 확인. http://localhost:4173 |
| `npm run check`    | 아래 세 검사와 빌드를 차례로 실행     |
| `npm run lint`     | 코드 검사(oxlint)                     |
| `npm run lint:fsd` | FSD 계층 규칙 검사(steiger)           |
| `npm test`         | 테스트(vitest)                        |
| `npm run format`   | 코드 정리(prettier)                   |

## 기술 구성

| 역할          | 사용한 것                                          |
| ------------- | -------------------------------------------------- |
| 화면          | React 19, TypeScript 7, Tailwind CSS 4, Pretendard |
| 라우팅        | React Router 8                                     |
| 서버 데이터   | TanStack Query 5                                   |
| 브라우저 상태 | Zustand 5                                          |
| 3D            | three.js, React Three Fiber                        |
| 빌드와 검사   | Vite 8, Vitest 5, oxlint, steiger                  |
| 구조          | Feature-Sliced Design(FSD)                         |

상태는 성격에 따라 나눕니다.

- 상품, 구매내역, 3D 파일처럼 받아 오는 데이터는 TanStack Query에 둡니다.
- 새로고침해도 남아야 하는 내 치수, 신체정보 프리셋, 주소, 장바구니는 Zustand에 둡니다.
- 목록의 필터와 정렬, 구매내역의 검색 기간은 주소의 검색 매개변수에 둡니다.
- 한 화면에서만 쓰는 값은 `useState`에 둡니다.

## 폴더 구조

```text
vestry/
├── src/
│   ├── app/                          앱 시작점
│   │   ├── data-fetching/            QueryClient 설정
│   │   ├── layouts/                  헤더와 바닥글이 있는 공통 레이아웃
│   │   ├── router/                   주소와 페이지 연결
│   │   └── styles/                   전역 스타일, 색상, 글꼴
│   ├── pages/                        주소마다 하나씩 있는 페이지
│   │   ├── home/
│   │   ├── product-detail/
│   │   ├── my-page/                  서브메뉴와 하위 페이지 네 개
│   │   └── not-found/
│   ├── widgets/                      페이지를 이루는 큰 블록
│   │   ├── site-header/              메뉴, 로고, 마이페이지와 장바구니 버튼
│   │   ├── site-footer/
│   │   ├── hero-fitting-stage/       첫 화면의 마네킹과 줄자
│   │   ├── promotion-banners/        광고
│   │   ├── product-catalog/          상품 목록
│   │   ├── product-gallery/          상품 사진
│   │   ├── product-purchase-panel/   가격, 옵션, 담기 버튼
│   │   ├── fitting-room/             3D 피팅룸
│   │   ├── product-description/      상품 설명과 치수표
│   │   ├── cart-drawer/              장바구니
│   │   ├── user-profile/             신상정보
│   │   ├── body-preset-manager/      신체정보 프리셋 관리
│   │   ├── address-book/             주소록
│   │   └── purchase-history/         구매내역
│   ├── features/                     사용자가 하는 동작
│   │   ├── edit-body-measurements/   내 치수 입력
│   │   ├── edit-body-preset/         신체정보 프리셋 입력
│   │   ├── apply-body-preset/        저장한 치수 불러오기
│   │   ├── edit-address/             주소 입력
│   │   ├── search-purchases/         구매 기간 검색
│   │   ├── select-product-option/    색상과 사이즈 선택
│   │   ├── coordinate-outfit/        함께 입을 옷 고르기
│   │   ├── filter-products/          목록 필터와 정렬
│   │   └── add-to-cart/
│   ├── entities/                     서비스의 핵심 대상
│   │   ├── mannequin/                3D 마네킹과 피팅 엔진
│   │   ├── product/                  상품과 사이즈 비교
│   │   ├── body-profile/             내 치수와 신체정보 프리셋 저장
│   │   ├── user/                     신상정보
│   │   ├── address/                  주소 저장
│   │   ├── purchase/                 구매내역
│   │   └── cart/                     장바구니 저장
│   ├── shared/                       어디서나 쓰는 코드
│   │   ├── ui/                       버튼, 슬라이더, 서랍, 로고 등 공통 컴포넌트
│   │   ├── api/                      JSON과 바이너리 요청
│   │   ├── config/                   주소, 사이트 이름, 가상 유저
│   │   └── lib/                      형식 변환, 날짜, 바이너리 해석, 공통 훅
│   └── main.tsx
├── public/
│   ├── api/products.json             상품 데이터
│   ├── api/users/                    가상 유저의 신상정보와 구매내역
│   ├── avatar/                       마네킹과 옷 3D 파일, 저작자 표시
│   └── images/                       상품 사진과 광고 이미지
├── tools/
│   ├── avatar-assets/                3D 파일을 만드는 스크립트
│   └── product-images/               상품 사진을 찍는 스크립트
├── docs/images/                      README에 쓰는 이미지
├── .env.example
└── index.html
```

위 계층은 아래 계층만 가져다 씁니다. 순서는 `app → pages → widgets → features → entities → shared`이고, 다른 슬라이스는 `index.ts`로만 접근합니다. 각 슬라이스는 필요에 따라 `ui/`, `model/`, `lib/`, `api/`로 나눕니다.

## 코드 규칙

- 이름만 보고 역할을 알 수 있게 짓습니다. `data`, `item`, `handler` 대신 `cartLine`, `fittedGarment`, `requestViewAngle`처럼 씁니다.
- 참, 거짓 값은 `is`, `has`, `can`으로 시작하고, 단위가 있는 숫자는 `heightCm`, `weightKg`처럼 단위를 붙입니다.
- 컴포넌트 파일은 `PascalCase.tsx`, 나머지는 `kebab-case.ts`를 씁니다.
- 스타일은 Tailwind 클래스로 씁니다. 색, 글자 크기, 간격은 `src/app/styles/global.css`의 `@theme`에 이름을 붙여 두고 `bg-tape`, `text-lead`, `px-gutter`처럼 가져다 씁니다. 클래스로 쓰기 어려운 줄자 눈금은 `tape-measure.css`에 있습니다.
- 주석에는 코드로 알 수 없는 이유만 적습니다.

## 피팅 엔진

`src/entities/mannequin/lib`에 있으며 모든 계산이 브라우저에서 이루어집니다.

1. **몸 만들기** (`solve-body-shape.ts`): 마네킹의 높이가 입력한 키와, 부피가 몸무게와 맞을 때까지 체형을 조절합니다. 둘레를 입력하면 가슴, 허리, 엉덩이 단면도 맞춥니다.
2. **옷 맞추기** (`fit-garment.ts`): 옷을 몸에 묶고, 사이즈 치수만큼 품을 주고, 몸과 안쪽 옷 밖으로 밀어냅니다.
3. **겹쳐 입히기** (`dress-mannequin.ts`): 안쪽 옷부터 차례로 입히고 겉옷에 가려진 면을 지웁니다.

알아 둘 점은 다음과 같습니다.

- 천의 물리 시뮬레이션이 아니라 사이즈별 품의 차이를 보여 주는 근사입니다. 주름과 원단의 늘어남은 계산하지 않습니다.
- 둘레를 비워 두면 키와 몸무게로 추정하므로 실제와 다를 수 있습니다.
- 몸무게가 많이 나가는 체형에서는 허리 뒤쪽이나 깃에 작은 틈이 보일 수 있습니다.
- 옷끼리 뚫고 나오는 일부 조합은 막아 두었습니다. `products.json`의 `incompatibleProductIds`에서 정합니다.

## 상품 추가

1. `public/api/products.json`에 상품을 추가합니다. 형식은 `src/entities/product/model/types.ts`의 `Product`입니다.
2. 새 3D 옷이면 `tools/avatar-assets/garment-catalog.ts`에 원본과 저작자를 적고 3D 파일을 다시 만듭니다.
3. 상품 사진을 만듭니다. Google Chrome이 설치되어 있어야 합니다.

```bash
npm run assets:avatar -- <원본 폴더>
npm run assets:photos -- <productId>
```

3D 원본은 저장소에 없습니다. 아래 구조로 받아 둡니다. 에셋 팩은 [MakeHuman Community](https://static.makehumancommunity.org/assets/assetpacks.html)에 있습니다.

```text
<원본 폴더>/
├── body/     MakeHuman 저장소의 makehuman/data 중 3dobjs, rigs, targets
└── packs/    압축을 푼 에셋 팩: dress01, dress03, pants01, pants02,
              shirts01, shirts02, skirts02, suits01, system
```

## 3D 모델 저작자 표시

마네킹의 바탕은 MakeHuman(CC0)이고, 옷은 MakeHuman Community의 CC0 및 CC BY 모델을 가공했습니다. 옷마다 저작자와 라이선스가 [public/avatar/CREDITS.txt](public/avatar/CREDITS.txt)에 있습니다. CC BY 모델이 들어 있으므로 배포할 때 이 파일과 바닥글의 링크를 지우지 마세요.
