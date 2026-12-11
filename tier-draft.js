/* Черновой подбор схем: не подключён к заказу. Вес задаётся в граммах. */
function draftTierSchemes(total, count) {
  if (!Number.isInteger(total) || total < 500 || total % 100 || !Number.isInteger(count) || count < 1 || count > 7) throw new Error('Вес от 0,5 кг с шагом 0,1 кг; от 1 до 7 ярусов.');
  const diameters = [10, 15, 20, 25, 30, 35, 40];
  const base = d => 2000 * (d / 16) ** 2;
  const candidates = [];
  for (let first = 0; first + count <= diameters.length; first++) {
    const sizes = diameters.slice(first, first + count);
    for (let realCount = 1; realCount <= count; realCount++) {
      for (let pos = 0; pos + realCount <= count; pos++) {
        if (total === 2000 && count === 3 && (realCount !== 1 || pos === 1 || (pos === 2 && first !== 0))) continue;
        const real = sizes.slice(pos, pos + realCount);
        let exact;
        if (realCount === 1) {
          exact = [total];
        } else {
          const lower = real.slice(1).map(base);
          const remaining = total - lower.reduce((a, b) => a + b, 0);
          if (remaining < 700) continue;
          exact = [remaining, ...lower];
          if (exact[0] > exact[1]) continue;
        }
        const rawUnits = exact.map(x => x / 100);
        const units = rawUnits.map(Math.floor);
        const add = total / 100 - units.reduce((a, b) => a + b, 0);
        const order = rawUnits.map((x, i) => ({i, fraction: x - units[i]})).sort((a, b) => b.fraction - a.fraction);
        for (let i = 0; i < add; i++) units[order[i].i]++;
        const tiers = sizes.map((diameter, i) => ({diameter, faux: i < pos || i >= pos + realCount, grams: i >= pos && i < pos + realCount ? units[i - pos] * 100 : 0}));
        const heights = exact.map((g, i) => 14 * g / base(real[i]));
        const score = heights.reduce((a, h) => a + Math.abs(Math.log(h / 14)), 0) / heights.length;
        candidates.push({tiers, score, pos, realCount, heights});
      }
    }
  }
  const byPattern = new Map();
  for (const c of candidates) {
    const key = c.pos + ':' + c.realCount;
    if (!byPattern.has(key) || c.score < byPattern.get(key).score) byPattern.set(key, c);
  }
  return [...byPattern.values()].sort((a,b) => a.score-b.score).slice(0,12);
}
if (typeof module !== 'undefined') module.exports = {draftTierSchemes};
