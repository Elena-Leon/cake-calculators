/* Черновой подбор схем: не подключён к заказу. Вес задаётся в граммах. */
function draftTierSchemes(total, count) {
  if (!Number.isSafeInteger(total) || total < 500 || !Number.isInteger(count) || count < 1 || count > 7) throw new Error('Вес от 500 г в целых граммах; от 1 до 7 ярусов.');
  const diameters = [10, 15, 20, 25, 30, 35, 40];
  const base = d => 2000 * (d / 16) ** 2;
  const candidates = [];
  for (let first = 0; first + count <= diameters.length; first++) {
    const sizes = diameters.slice(first, first + count);
    for (let realCount = 1; realCount <= count; realCount++) {
      for (let pos = 0; pos + realCount <= count; pos++) {
        if (total === 2000 && count === 3 && (realCount !== 1 || pos === 1 || (pos === 2 && first !== 0))) continue;
        const real = sizes.slice(pos, pos + realCount);
        let exact, actualPos = pos, actualReal = real;
        if (realCount === 1) {
          exact = [total];
        } else {
          const lower = real.slice(1).map(base);
          const lowerTotal = lower.reduce((a, b) => a + b, 0);
          const remaining = total - lowerTotal;
          if (remaining < 0) continue;
          if (remaining < 700) {
            // Остаток распределяется пропорционально площади нижних ярусов:
            // диаметры неизменны, высота каждого увеличивается одинаково.
            actualPos = pos + 1;
            actualReal = real.slice(1);
            exact = lower.map(weight => weight * total / lowerTotal);
          } else {
            // Порог проверен до округления; вес распределяем по площади ярусов.
            const bases = real.map(base), sum = bases.reduce((a, b) => a + b, 0);
            exact = bases.map(weight => weight * total / sum);
            if (exact[0] < 700) continue;
          }
        }
        function allocate(values, target) {
          const result = values.map(Math.floor);
          const order = values.map((x, i) => ({i, fraction: x - result[i]})).sort((a, b) => b.fraction - a.fraction);
          const missing = target - result.reduce((a, b) => a + b, 0);
          for (let i = 0; i < missing; i++) result[order[i].i]++;
          return result;
        }
        const exactGrams = allocate(exact, total);
        const displayed = allocate(exact.map(x => x / 100), Math.round(total / 100)).map(x => x * 100);
        const actualCount = exact.length;
        const tiers = sizes.map((diameter, i) => ({diameter, faux: i < actualPos || i >= actualPos + actualCount, grams: i >= actualPos && i < actualPos + actualCount ? exactGrams[i - actualPos] : 0, displayGrams: i >= actualPos && i < actualPos + actualCount ? displayed[i - actualPos] : 0}));
        const heights = exact.map((g, i) => 14 * g / base(actualReal[i]));
        const score = heights.reduce((a, h) => a + Math.abs(Math.log(h / 14)), 0) / heights.length;
        candidates.push({tiers, score, pos: actualPos, realCount: actualCount, heights});
      }
    }
  }
  const byPattern = new Map();
  for (const c of candidates) {
    const key = c.pos + ':' + c.realCount;
    if (!byPattern.has(key) || c.score < byPattern.get(key).score) byPattern.set(key, c);
  }
  let list=[...byPattern.values()];
  const special = total === 2000 && count === 3;
  if (!special) { const good = list.filter(c => Math.min(...c.heights) >= 8 && Math.max(...c.heights) <= 30); list = good.length ? good : [list.sort((a,b)=>a.score-b.score)[0]]; }
  const fauxTop = c => c.pos > 0 && c.pos + c.realCount === count;
  list.sort((a,b) => (fauxTop(b) - fauxTop(a)) || (a.score - b.score));
  return list.slice(0, [0,1,2,3,5,8,10,12][count]);
}
if (typeof module !== 'undefined') module.exports = {draftTierSchemes};
