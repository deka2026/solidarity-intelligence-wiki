// 쓰는 법: node contrast.js '#6e8469' '#faf7ef'
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  .map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const [a, b] = process.argv.slice(2).map(lum).sort((x, y) => y - x);
const ratio = (a + 0.05) / (b + 0.05);
console.log(ratio.toFixed(2) + ':1', ratio >= 4.5 ? '통과' : '미달(4.5:1 이상이어야 함)');
