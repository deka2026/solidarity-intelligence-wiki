# 스킬 — 웹사이트 제작 기법 업그레이드 (2026-12 전수 조사 반영)

> 작성일: 2026-12-24 | 작성: 데카(김일영) + Claude Code
> 근거: [사교원 사이트 전수 조사 종합 보고](2026-12-24-사교원사이트-전수조사-종합보고.md) · [개선 지시문](2026-12-24-사교원사이트-개선-지시문.md) · [수정 결과](2026-12-24-사교원사이트-수정-결과.md)
> 앞선 판: [[skill-html-app-merge-and-tiers]] (2026-07)

## 언제 쓰나

사이트를 새로 만들거나 고칠 때마다. 7월에 적어 둔 기법(검증된 단일 HTML 위에 얹기)은 시안과 데모를 빨리 내는 데는 여전히 맞다. 그런데 그 방식으로 다섯 달 운영한 사이트를 12월에 전수 조사해 보니, 같은 기법이 운영 단계에서는 아래 문제를 만들었다. 이 문서는 그 문제마다 바꾼 기법을 적는다.

이 문서의 코드는 견본 화면(나쁜 예·좋은 예 한 쌍)에서 돌려 확인한 것이다. 사교원 라이브 사이트에 그대로 넣어 확인한 것은 아니다.

## 무엇이 바뀌었나

| 예전 기법 | 운영에서 드러난 문제 (전수 조사) | 바꾼 기법 |
|---|---|---|
| 한 파일에 모든 화면·자료·스크립트 | 햇소자 `index.html` 1.61MB, 로그인 전 첫 화면이 쓰는 것은 10%쯤 | 1. 첫 화면에 필요한 것만 싣는다 |
| 쪽마다 색·글씨 크기를 직접 적음 | 색 변수를 16개 파일이 따로 정의, 흐린 글씨 대비 3.6~4.1:1 | 2. 토큰 한 곳 |
| PC 화면을 만들고 휴대폰은 나중에 | 본문 15px, 누르는 곳 28~32px, 표가 2~3자 폭으로 눌림 | 3. 휴대폰 기준값을 먼저 |
| 끼운 틀(iframe) 높이를 서로 주고받음 | 틀 높이 40,196px까지 폭주 | 4. 내용 높이만, 바뀔 때만 |
| 숫자·날짜·값을 화면마다 직접 적음 | 연구 실적 26건/31건/곧 공개 등 11가지 사실이 화면마다 다름 | 5. 사실은 한 파일 |
| 스크립트가 화면을 다 그림, 주소는 `#/` | 스크립트 없이 읽히는 본문 211자, 검색으로 들어올 길 없음 | 6. 본문은 HTML에, 주소는 제 주소로 |
| 안 된 곳은 「준비 중」으로 열어 둠 | 「준비 중·곧·확정 후」 22곳 안팎, 견본 상품이 산지·인증을 단정 | 7. 없으면 숨긴다 |
| 이모지를 아이콘·그림 대신 씀 | 설명서 한 쪽에 258개, 상품 사진 12개가 전부 이모지 | 8. 그림 자리는 실물 사진이나 선 아이콘 |
| 고친 뒤 눈으로 한 번 봄 | 지시 47건 중 15건이 한두 곳에만 반영된 채 「완료」 | 9. 숫자로 재고, 라이브에서 확인 |

---

## 1. 첫 화면에 필요한 것만 싣는다

줄 수를 줄여 얻는 것은 10~15%다. 큰 효과는 첫 화면이 쓰지 않는 것을 떼어 내는 데서 난다.

- **자료는 스크립트 밖으로.** 문항·사전·공고문 같은 긴 자료는 `.json` 파일로 빼고, 그 화면에 들어갈 때 `fetch`로 받는다.
- **한 화면에서만 쓰는 스크립트는 그 화면에서만.** 상담창·시연 도구·팝업을 모든 쪽에 싣지 않는다.

```js
// 누를 때 받는다
document.querySelector('#open-chat').addEventListener('click', async () => {
  const { openChat } = await import('./ai-dock.js');
  openChat();
});
```

- **관리자 코드는 손님 쪽 파일에 넣지 않는다.** 따로 된 쪽으로 나눈다.
- **배포할 때 압축한다.** 주석 떼기와 압축만으로 15~30% 줄었다(terser 실측). 원본은 그대로 두고 배포본만 압축한다.
- **백업은 git이 한다.** `index.backup-1221.html` 같은 사본을 저장소에 쌓지 않는다.

예전 원칙 「재작성하지 말고 얹어라」는 그대로 둔다. 다만 얹을 때 **새 화면·새 자료는 새 파일로** 얹는다. 원본 파일을 키우지 않는다.

## 2. 토큰 한 곳

색·글씨 크기·누르는 높이를 CSS 변수로 한 파일에 두고, 모든 쪽이 그 파일을 부른다. 쪽 안에서는 변수 이름만 쓴다.

```css
/* sk-tokens.css — 값은 여기서만 바꾼다 */
:root{
  --sk-ink:   #1f2a1c;   /* 본문 글씨 */
  --sk-muted: #4f6349;   /* 보조 글씨 */
  --sk-bg:    #faf7ef;   /* 바탕 */
  --sk-text:  16px;      /* 본문 */
  --sk-small: 14px;      /* 보조 글 최소 */
  --sk-tap:   44px;      /* 누르는 곳·입력 칸 최소 높이 */
}
body{ font-size:var(--sk-text); line-height:1.7; color:var(--sk-ink); background:var(--sk-bg); }
button, input, select, textarea, .btn{ min-height:var(--sk-tap); font-size:var(--sk-text); }
```

- 글씨 색을 정할 때는 바탕과의 대비를 잰다. `node docs/tools/contrast.js '#6e8469' '#faf7ef'` → `3.80:1 미달`. 위 표의 `#4f6349`는 같은 바탕에서 6.10:1이다(예시 값이다. 실제 색은 디자인에서 정한다).
- 토큰 파일을 싣기만 하고 쓰지 않으면 소용없다. 조사 때 `sk-tokens.css`는 모든 쪽에 실렸지만 쓰는 화면이 0곳이었다. **쪽 안에 색 값(`#…`)이 직접 남아 있는지 검색해서 0으로 만든다.**
- 글씨 크기를 스크립트로 다시 정하는 함수가 있으면 16px 규칙을 덮는지 확인한다. 조사 때 15px의 원인이 이것이었다.

## 3. 휴대폰 기준값을 먼저

만들기 전에 정해 두는 값: **본문 16px, 보조 글 14px 이상, 누르는 곳과 입력 칸 44px 이상, 가로 스크롤 없음.** 화면을 390px 폭으로 먼저 만들고 넓혀 간다.

**입력 칸에는 이름표를 단다.** `placeholder`는 이름표가 아니다.

```html
<label for="nm">이름</label>
<input id="nm" autocomplete="name">
```

**칸이 많은 표는 휴대폰에서 카드로 바꾼다.**

```html
<table class="cards">
  <thead><tr><th>사업</th><th>기간</th><th>사업비</th></tr></thead>
  <tbody><tr>
    <td data-label="사업">어촌신활력증진사업</td>
    <td data-label="기간">2023~2026</td>
    <td data-label="사업비">92.1억 원</td>
  </tr></tbody>
</table>
```

```css
@media (max-width:600px){
  table.cards thead{ position:absolute; left:-9999px; }
  table.cards, table.cards tbody, table.cards tr, table.cards td{ display:block; width:auto; }
  table.cards tr{ border:1px solid #d9d4c5; border-radius:12px; padding:12px; margin:0 0 12px; background:#fff; }
  table.cards td::before{ content:attr(data-label); display:block; font-size:var(--sk-small); color:var(--sk-muted); }
}
```

메뉴가 많으면 휴대폰에서는 가로 탭으로 늘어놓지 말고 아래로 순서대로 놓는다.

## 4. 끼운 틀 높이: 내용 높이만, 바뀔 때만

**폭주하는 까닭.** 안쪽이 `document.documentElement.scrollHeight`(문서 전체 높이)를 보내면, 그 값은 틀 높이보다 작아지지 않는다. 바깥이 받은 값에 몇 px을 더해 틀을 키우면 안쪽 값도 따라 커지고, 이것이 끝없이 되풀이된다. 견본에서 5초 만에 729px이 늘었다.

**안쪽 (틀 안에 들어가는 쪽)**

```js
(function(){
  if (window.parent === window) return;            // 틀 안이 아닐 때는 아무것도 안 한다
  let last = 0;
  function send(){
    const h = Math.ceil(document.body.getBoundingClientRect().height);  // 문서 높이가 아니라 내용 높이
    if (Math.abs(h - last) < 2) return;            // 값이 바뀔 때만 보낸다
    last = h;
    parent.postMessage({type:'sk-height', h:h}, location.origin);
  }
  new ResizeObserver(send).observe(document.body);
  send();
})();
```

**바깥쪽**

```html
<iframe data-autoheight src="teamlearning/" title="팀러닝" style="width:100%;border:0"></iframe>
```

```js
addEventListener('message', function(e){
  if (e.origin !== location.origin || !e.data || e.data.type !== 'sk-height') return;
  const f = [...document.querySelectorAll('iframe[data-autoheight]')].find(f => f.contentWindow === e.source);
  if (f) f.style.height = e.data.h + 'px';         // 받은 값 그대로. 더하지 않는다
});
```

- 안쪽 `body`에 `min-height:100vh`나 `height:100%`가 있으면 내용 높이가 틀 높이를 따라가서 다시 폭주한다. 틀 안에서는 뺀다.
- 안쪽 `body`의 바깥 여백(`margin`)은 높이에 안 잡힌다. 틀 안에서는 `margin:0`으로 두고 안쪽 여백(`padding`)을 쓴다.
- 안과 밖의 주소(출처)가 다르면 `location.origin` 자리에 상대 주소를 정확히 적는다. `'*'`를 쓰지 않는다.
- 타이머(`setInterval`)로 되풀이해 보내지 않는다.
- **완료 기준**: 화면을 연 지 30초 뒤, 틀 높이와 안 내용 높이의 차가 50px 안.

## 5. 사실은 한 파일

실적 숫자, 날짜, 전화, 값, 기한은 화면에 직접 적지 않고 `facts.json` 한 곳에서 가져온다.

```json
{ "research_count": "31건", "course_format": "3박 4일" }
```

```html
연구 실적 <b data-fact="research_count">31건</b>
```

```js
fetch('/facts.json').then(r => r.json()).then(function(facts){
  document.querySelectorAll('[data-fact]').forEach(function(el){
    const v = facts[el.dataset.fact];
    if (v) el.textContent = v;                     // 값이 없으면 HTML에 적힌 글을 그대로 둔다
  });
}).catch(function(){});
```

- HTML 안에도 같은 값을 적어 둔다. 스크립트가 꺼져 있어도 읽히고(6번), 파일을 못 받아도 빈칸이 안 된다.
- HTML에 적힌 값과 `facts.json`이 어긋나는지는 배포 전에 검색으로 대조한다. 여러 사이트가 같은 값을 쓰면 `llms.txt`와 구조화 데이터도 이 파일에서 만든다.
- **없는 사실을 채우지 않는다.** 값을 받지 못한 칸은 7번대로 숨기고 「답 대기」 목록에 올린다. → [[lesson-source-attribution-honesty]]

## 6. 본문은 HTML에, 주소는 제 주소로

검색 엔진과 AI는 스크립트를 돌리지 않고 읽는 일이 많다. 스크립트가 그린 글은 그들에게 없는 글이다.

- 조직 소개, 대표 실적, 연락처, 손님별 안내는 **HTML 본문에 직접** 적는다. 스크립트는 그 위에 움직임만 더한다.
- 검색으로 들어와야 하는 화면(컨설팅, 교육과정, 자료실, 문의)은 `#/consulting`이 아니라 `/consulting/`처럼 **제 주소를 가진 쪽**으로 만든다. `#/` 주소는 로그인 뒤의 앱 화면에만 쓴다.
- 같은 소개가 두 사이트에 있으면 하나를 정본으로 정하고 다른 쪽에 `<link rel="canonical" href="정본 주소">`를 단다.
- 구조화 데이터(`application/ld+json`), `sitemap.xml`, `robots.txt`, `llms.txt`를 둔다. 사이트맵에는 지금 쓰는 공개 화면만 넣는다.
- 바깥 스크립트(CDN, 글꼴, 지도)가 막혀도 화면이 떠야 한다. 초기화를 바깥 스크립트 뒤에 묶지 않는다.

## 7. 없으면 숨긴다

손님이 누를 수 있는 단추가 「준비 중」으로 끝나면 안 된다.

```html
<section data-pending="답 대기: 후원 계좌" hidden>
  <a class="btn" href="/support/">후원하기</a>
</section>
```

- 값이 오면 `hidden`만 떼면 된다. `data-pending`을 검색하면 남은 숙제 목록이 나온다.
- 견본 자료(가짜 상품, 「A리·B리」 사례)는 손님 화면에 올리지 않는다. 꼭 보여야 하면 「예시」라고 화면에 밝힌다.
- **장애와 미출시를 가른다.** 서버가 응답하지 않을 때의 문구는 「준비 중입니다」가 아니라 「잠시 불러오지 못했습니다」와 전화번호다.
- 시험 표시, 「시험판·(가칭)」, 등급 미리보기 띠, 직원용 문은 손님 화면에서 뺀다.

## 8. 그림 자리는 실물 사진이나 선 아이콘

- 이모지를 아이콘·사진 대신 쓰지 않는다. 기기마다 다르게 보이고, 화면 읽기 도구가 이름을 다 읽는다.
- 아이콘은 선 아이콘 한 벌(SVG)로 통일한다.
- 실제 상품, 실제 마을, 실제 사람은 실물 사진이어야 한다. 생성한 그림은 장식에만 쓰고, 실물인 것처럼 보이게 하지 않는다.
- 빈 상태(자료 0건)는 회색 한 줄로 두지 말고, 무엇을 하면 채워지는지와 그 단추를 보인다.

## 9. 숫자로 재고, 라이브에서 확인한다

`docs/tools/site-check.js`가 주소마다 휴대폰(390)·PC(1280) 두 폭으로 열어 아래를 잰다.

| 재는 것 | 기준 |
|---|---|
| 본문 글씨(가장 흔한 글씨 크기) | 16px 이상 |
| 14px 미만 글자 비율 | 0% |
| 44px 미만 누르는 곳 (문장 속 고리는 뺌) | 0 |
| 이름표 없는 입력 칸 | 0 |
| 가로 스크롤 | 없음 |
| 틀 높이 − 안 내용 높이 | 50px 안 |
| 「준비 중·곧 공개·추후 공지·확정 후」 문구 수 | 0 |
| 스크립트 오류 | 0 |
| 스크립트 없이 읽히는 글자 수 | 고치기 전보다 많게 |

```bash
npm i playwright && npx playwright install chromium   # 처음 한 번
node docs/tools/site-check.js https://사이트/ https://사이트/about/
WAIT_MS=30000 node docs/tools/site-check.js https://사이트/academy/   # 끼운 틀이 있는 화면
```

견본 화면에서 나온 값(휴대폰 폭):

| | 본문 글씨 | 14px 미만 | 44px 미만 | 이름표 없음 | 틀 − 내용 | 「준비 중」류 |
|---|---|---|---|---|---|---|
| 나쁜 예 | 13px | 93% | 3/3 | 1/1 | 729px (5초 뒤, 계속 늚) | 2 |
| 좋은 예 | 16px | 0% | 0/3 | 0/1 | 0px | 0 |

**이 스크립트가 못 보는 것**: 로그인 뒤 화면, 화면 일부에만 뜨는 창, 다른 출처의 끼운 틀, 글씨와 바탕의 대비(색은 `contrast.js`로 따로 잰다), 문구가 사실인지. 이것들은 사람이 본다.

**일하는 순서**

1. **범위를 먼저 센다.** 「전 사이트」 지시면 대상 화면 목록부터 만든다. 보고는 「몇 곳 중 몇 곳」으로 한다.
2. **고치기 전에 잰다.** 두 폭으로 화면을 찍고 `site-check.js` 값을 남긴다.
3. **저장소에서 고쳐 배포한다.** 라이브에서 직접 고치지 않는다.
4. **라이브 주소를 열어 다시 잰다.** 「했다」의 기준은 저장소가 아니라 라이브다. 보고에는 커밋 번호와 라이브에서 확인한 방법을 함께 적는다.
5. **확인하지 못한 것은 못 했다고 적는다.** 원인을 못 찾았으면 닫지 않는다.

## 체크리스트

- [ ] 첫 화면이 쓰지 않는 자료·스크립트를 떼어 냈는가
- [ ] 쪽 안에 직접 적힌 색 값이 0인가(토큰만 쓰는가)
- [ ] 흐린 글씨 색의 대비가 4.5:1 이상인가
- [ ] 휴대폰에서 본문 16px, 보조 글 14px, 누르는 곳 44px 이상인가
- [ ] 입력 칸마다 이름표가 있는가
- [ ] 끼운 틀이 30초 뒤에도 내용 높이와 50px 안인가
- [ ] 숫자·날짜·연락처가 `facts.json` 값과 같은가
- [ ] 조직 소개·실적·연락처가 스크립트 없이 읽히는가
- [ ] 손님이 누르는 단추가 「준비 중」으로 끝나는 곳이 0인가
- [ ] 라이브 주소에서 `site-check.js`를 돌린 값을 보고에 붙였는가

## 관련

[[skill-html-app-merge-and-tiers]] · [[lesson-artifact-and-browser-pitfalls]] · [[lesson-source-attribution-honesty]] · [[lesson-visual-impact-is-density-not-effects]] · [[handover-sakyowon-first-screen-mockup]] · [[skill-supabase-auth-pitfalls]] · 위키 판: [website-quality-baseline](../wiki/how-to/website-quality-baseline.md)
