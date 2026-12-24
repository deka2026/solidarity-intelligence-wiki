// 쓰는 법: node site-check.js https://example.org/ https://example.org/about
const { chromium } = require('playwright');
const PENDING = /준비\s*중|곧 공개|추후 공지|확정 후/g;
const WAIT = Number(process.env.WAIT_MS || 5000);   // 끼운 틀 높이는 30초(30000)로 잰다

function measure() {
  const shown = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
  // 1) 글씨: 보이는 글자 가운데 14px 미만의 비율, 가장 흔한 글씨 크기
  let all = 0, small = 0; const sizes = {};
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.trim(), p = n.parentElement;
    if (!t || !p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName) || !shown(p)) continue;
    const px = parseFloat(getComputedStyle(p).fontSize);
    all += t.length; if (px < 14) small += t.length;
    sizes[px] = (sizes[px] || 0) + t.length;
  }
  const body = Object.entries(sizes).sort((a, b) => b[1] - a[1])[0];
  // 2) 누르는 곳: 높이 44px 미만 (문장 속 고리는 뺀다)
  const taps = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')]
    .filter(shown)
    .filter(el => !(el.tagName === 'A' && getComputedStyle(el).display === 'inline'));
  const lowTaps = taps.filter(el => el.getBoundingClientRect().height < 44);
  // 3) 이름표 없는 입력 칸
  const fields = [...document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')].filter(shown);
  const noLabel = fields.filter(el => !(el.labels && el.labels.length) &&
    !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.title);
  // 4) 끼운 틀: 틀 높이와 안 내용 높이의 차 (같은 출처만 잴 수 있다)
  const frames = [...document.querySelectorAll('iframe')].filter(shown).map(f => {
    try { return Math.round(f.getBoundingClientRect().height - f.contentDocument.body.getBoundingClientRect().height); }
    catch (e) { return null; }
  });
  return {
    '본문 글씨(px)': body ? Number(body[0]) : 0,
    '14px 미만 글자(%)': all ? Math.round(small / all * 100) : 0,
    '44px 미만 누르는 곳': lowTaps.length + '/' + taps.length,
    '이름표 없는 입력 칸': noLabel.length + '/' + fields.length,
    '가로 스크롤': document.documentElement.scrollWidth > innerWidth + 1 ? '있음' : '없음',
    '틀 높이 − 내용 높이(px)': frames.join(', ') || '-',
  };
}

(async () => {
  const urls = process.argv.slice(2);
  const browser = await chromium.launch();
  const rows = [];
  for (const url of urls) {
    for (const [name, width, height] of [['휴대폰', 390, 844], ['PC', 1280, 900]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(WAIT);
      const r = await page.evaluate(measure);
      const text = await page.evaluate(() => document.body.innerText);
      rows.push({ 주소: url, 폭: name, ...r,
        '「준비 중」류 문구': (text.match(PENDING) || []).length, '스크립트 오류': errors.length });
      await page.close();
    }
    // 스크립트를 끄고 읽히는 본문 글자 수 (검색·AI가 보는 양)
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'load' });
    const len = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, '').length;
    rows.filter(r => r.주소 === url).forEach(r => r['스크립트 없이 읽히는 글자'] = len);
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(rows, null, 1));
})();
