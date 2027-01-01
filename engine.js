/* AlbumGlow · browser port of the V2 artwork and animation pipeline.
 * RGB triples use 0..1 channels. Each palette entry is [rgb, share].
 */
(() => {
  'use strict';

  const N = 50;
  const tau = Math.PI * 2;
  const sum = values => values.reduce((a, b) => a + b, 0);
  const mix = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const distance = (a, b) => Math.abs((a - b + 540) % 360 - 180);

  // Match the desktop preview's ties-to-even byte rounding.
  function round(x) {
    const n = Math.floor(x);
    return x - n === .5 ? n + n % 2 : Math.round(x);
  }

  function hex(rgb) {
    return '#' + rgb.map(x => Math.max(0, Math.min(255, round(x * 255)))
      .toString(16).padStart(2, '0')).join('');
  }

  function percentages(palette) {
    const shares = palette.map(([, weight]) => weight * 100);
    const parts = shares.map(Math.floor);
    const order = parts.map((x, i) => i)
      .sort((a, b) => (shares[b] - parts[b]) - (shares[a] - parts[a]));
    const left = 100 - sum(parts);
    for (let i = 0; i < left; i++) parts[order[i]]++;
    return parts;
  }

  function hsv([r, g, b]) {
    const v = Math.max(r, g, b), d = v - Math.min(r, g, b);
    if (d === 0) return [0, 0, v];
    const h = v === r ? (g - b) / d : v === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    return [(60 * h + 360) % 360, d / v, v];
  }

  function rgb(h, s, v) {
    const i = Math.floor(h / 60), f = h / 60 - i;
    const p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    return [[v,t,p], [q,v,p], [p,v,t], [p,q,v], [t,p,v], [v,p,q]][i % 6];
  }

  function lab(color) {
    const [r, g, b] = color.map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    const l = Math.cbrt(.41222147 * r + .53633254 * g + .05144599 * b);
    const m = Math.cbrt(.2119035 * r + .68069955 * g + .10739696 * b);
    const s = Math.cbrt(.08830246 * r + .28171884 * g + .6299787 * b);
    return [
      .21045426 * l + .79361779 * m - .00407205 * s,
      1.9779985 * l - 2.4285922 * m + .4505937 * s,
      .025904 * l + .78277177 * m - .80867577 * s
    ];
  }

  function difference(a, b) {
    return .37 * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  }

  // Preserve small saturated accents by measuring hue before quantization.
  function findAccents(samples, count) {
    const bins = Array.from({length: 360}, () => [0, 0, 0, 0]);
    let total = 0;
    for (const {color, n} of samples) {
      const [h, s, v] = hsv(color);
      if (v < .115 || s < .32) continue;
      const cell = bins[round(h) % 360];
      cell[0] += n;
      cell[1] += n * Math.cos(h * tau / 360);
      cell[2] += n * Math.sin(h * tau / 360);
      cell[3] += n * s;
      total += n;
    }
    if (total < count / 96) return [];
    const groups = [];
    while (groups.length < 4) {
      let peak = -1, best = 0;
      for (let h = 0; h < 360; h++) {
        if (!bins[h][0]) continue;
        let local = 0;
        for (let k = -12; k <= 12; k++) local += bins[(h + k + 360) % 360][0];
        if (local > best) { best = local; peak = h; }
      }
      if (peak < 0) break;
      let n = 0, x = 0, y = 0, sat = 0;
      for (let k = -26; k <= 26; k++) {
        const cell = bins[(peak + k + 360) % 360];
        n += cell[0]; x += cell[1]; y += cell[2]; sat += cell[3];
        cell.fill(0);
      }
      const h = (Math.atan2(y, x) * 360 / tau + 360) % 360;
      if (n >= .04 * total && groups.every(([g]) => distance(h, g) >= 33)) {
        groups.push([h, Math.min(1, sat / n * 1.07)]);
      }
    }
    return groups;
  }

  function average(samples) {
    let n = 0, r = 0, g = 0, b = 0;
    for (const sample of samples) {
      n += sample.n;
      r += sample.n * sample.color[0];
      g += sample.n * sample.color[1];
      b += sample.n * sample.color[2];
    }
    const color = [r / n, g / n, b / n];
    return {n, color, point: lab(color)};
  }

  // Browser median cut. Split the most populous box on its widest weighted
  // channel. Quantization can differ slightly from the desktop Pillow path.
  function quantize(samples) {
    if (!samples.length) return [];
    const boxes = [samples];
    while (boxes.length < 64) {
      let chosen = -1, count = 0;
      for (const [i, box] of boxes.entries()) {
        if (box.length < 2) continue;
        const n = box.reduce((a, sample) => a + sample.n, 0);
        if (n > count) { count = n; chosen = i; }
      }
      if (chosen < 0) break;
      const box = boxes[chosen], lo = [1,1,1], hi = [0,0,0];
      for (const {color} of box) {
        for (let k = 0; k < 3; k++) {
          lo[k] = Math.min(lo[k], color[k]);
          hi[k] = Math.max(hi[k], color[k]);
        }
      }
      const spans = [30,59,11].map((w, k) => w * (hi[k] - lo[k]));
      const axis = spans.indexOf(Math.max(...spans));
      box.sort((a, b) => a.color[axis] - b.color[axis]);
      let mid = 0, accumulated = 0;
      while (accumulated < count / 2 && mid < box.length - 1) accumulated += box[mid++].n;
      boxes[chosen] = box.slice(0, mid);
      boxes.push(box.slice(mid));
    }
    return boxes.map(average);
  }

  const bySize = (a, b) => b.n - a.n || b.color[0] - a.color[0] ||
    b.color[1] - a.color[1] || b.color[2] - a.color[2];

  function clusters(samples) {
    const pixels = quantize(samples).filter(({color}) =>
      Math.max(...color) >= .10 || Math.max(...color) - Math.min(...color) >= .065
    ).sort(bySize);
    if (!pixels.length) return [{n: 1, color: [.12, .12, .12]}];
    const total = sum(pixels.map(p => p.n));
    let centers = [pixels[0].point];
    while (centers.length < 4) {
      let best = null, high = 0;
      for (const {n, point} of pixels) {
        const d = Math.min(...centers.map(c => difference(c, point)));
        const score = d * Math.min(.14, n / total) ** .47;
        if (score > high) { best = point; high = score; }
      }
      if (high < .00195) break;
      centers.push(best);
    }
    let means;
    for (let i = 0; i < 9; i++) {
      const groups = centers.map(() => []);
      for (const sample of pixels) {
        const d = centers.map(c => difference(c, sample.point));
        groups[d.indexOf(Math.min(...d))].push(sample);
      }
      means = groups.filter(g => g.length).map(average).sort(bySize);
      if (means.length === centers.length && means.every((m, j) =>
        difference(m.point, centers[j]) < 1e-24)) break;
      centers = means.map(m => m.point);
    }
    const chosen = [];
    for (const group of means) {
      if (group.n < .027 * total) continue;
      const [h, s] = hsv(group.color);
      const other = chosen.findIndex(({point, color}) => {
        const [k, sat] = hsv(color);
        const bothGold = s > .48 && sat > .48 && h >= 26 && h <= 68 && k >= 26 && k <= 68;
        return difference(point, group.point) < .006 || (bothGold && distance(h, k) < 16);
      });
      if (other < 0) chosen.push(group);
      else chosen[other] = average([chosen[other], group]);
    }
    return chosen.sort(bySize);
  }

  function tune(colors, accents) {
    const swatches = colors.map(hsv);
    const order = colors.map((_, i) => i).sort((a, b) => swatches[b][1] - swatches[a][1]);
    const result = [];
    for (const i of order) {
      const [h, s, v] = swatches[i];
      accents.sort((a, b) => distance(h, a[0]) - distance(h, b[0]));
      const vivid = accents.length && s >= .29 && distance(h, accents[0][0]) <= 25;
      const saturation = vivid ? accents.shift()[1] : Math.min(1, 1.07 * s);
      const lift = .06 + (vivid ? .74 : .08) * smooth((s - .22) / .50);
      result[i] = rgb(h, .95 * saturation, v + (1 - v) * lift);
    }
    return result;
  }

  function spread(colors, weights) {
    if (colors.length === 2) {
      const lead = Math.min(weights[0], .62);
      return [lead, 1 - lead];
    }
    const swatches = colors.map(hsv);
    let gold = -1;
    if (swatches[0][1] > .43 && swatches[1][1] > .43) {
      gold = swatches.findIndex(([h, s], i) =>
        i >= 2 && h >= 32 && h <= 67 && s > .42 && weights[i] < .28);
      if (gold >= 0 && weights[gold] > .12) {
        const scale = .88 / (1 - weights[gold]);
        weights = weights.map((w, i) => i === gold ? .12 : w * scale);
      }
    }
    if (weights[0] > .54) {
      const scores = weights.slice(1).map((w, i) => Math.sqrt(w) * (.43 + swatches[i + 1][1]));
      const floor = weights.length === 3 ? .115 : .085;
      const free = .46 - floor * scores.length;
      weights = [.54, ...scores.map(x => floor + free * x / sum(scores))];
    }
    if (gold >= 0 && weights[gold] > .12) {
      weights[1] += weights[gold] - .12;
      weights[gold] = .12;
    }
    return weights;
  }

  function extract(data, width, height) {
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
        width < 1 || height < 1 || width * height > 16_000_000 ||
        data.length !== width * height * 4) throw new RangeError('Invalid RGBA thumbnail');
    const counts = new Map();
    const stride = Math.ceil(Math.sqrt(width * height / 65536));
    let count = 0;
    for (let y = 0; y < height; y += stride) {
      for (let x = 0; x < width; x += stride) {
        const i = 4 * (y * width + x);
        if (data[i + 3] < 128) continue;
        const key = data[i] * 65536 + data[i + 1] * 256 + data[i + 2];
        counts.set(key, (counts.get(key) || 0) + 1);
        count++;
      }
    }
    const samples = Array.from(counts, ([key, n]) => ({
      n, color: [(key >> 16) / 255, ((key >> 8) & 255) / 255, (key & 255) / 255]
    }));
    const accents = findAccents(samples, count);
    const chosen = clusters(samples);
    const total = sum(chosen.map(p => p.n));
    const colors = tune(chosen.map(({color}) => {
      const v = Math.max(...color), lift = .19 * Math.max(0, 1 - v / .48);
      return color.map(x => x * (v + lift) / v);
    }), accents);
    if (colors.length === 1) {
      return [[colors[0], .62], [colors[0].map(x => .70 * x), .38]];
    }
    const shares = spread(colors, chosen.map(p => p.n / total));
    return [1, 0, 2, 3].slice(0, colors.length).map(i => [colors[i], shares[i]]);
  }

  function styled(palette, look = 'balanced') {
    if (look === 'classic' || palette.length < 3 || palette.length > 4) return palette;
    const ids = palette.map((_, i) => i);
    const swatches = palette.map(([c]) => hsv(c));
    if (swatches.filter(([, s]) => s >= .42).length < 3) return palette;
    const gap = (i, j) => distance(swatches[i][0], swatches[j][0]);
    const weights = palette.map(([, w]) => w);

    // Keep the dark sibling in the picture but give its brighter counterpart
    // and the strongest distant accent room to move.
    if (ids.length === 4) {
      const dark = weights.indexOf(Math.max(...weights));
      const siblings = ids.filter(i => i !== dark && gap(dark, i) <= 26 &&
        Math.min(swatches[dark][1], swatches[i][1]) >= .45 &&
        swatches[i][2] - swatches[dark][2] >= .22);
      if (siblings.length && weights[dark] > .22) {
        const sibling = siblings.sort((a, b) => weights[b] - weights[a])[0];
        const others = ids.filter(i => i !== dark && i !== sibling &&
          gap(i, sibling) >= 45 && swatches[i][1] >= .42);
        if (others.length) {
          const accent = others.sort((a, b) => weights[b] - weights[a] ||
            gap(b, sibling) - gap(a, sibling))[0];
          const extra = weights[dark] - Math.max(.18, .45 * weights[dark]);
          weights[dark] -= extra;
          weights[sibling] += extra * .6;
          weights[accent] += extra * .4;
        }
      }
    }
    const points = palette.map(([c]) => lab(c));
    const edge = ids.map(i => ids.map(j =>
      Math.hypot(...points[i].map((x, k) => x - points[j][k])) +
      .55 * (gap(i, j) / 180) ** 2 * Math.min(swatches[i][1], swatches[j][1])
    ));
    let best = ids, shortest = Infinity, leastMovement = Infinity;
    function visit(order, length, movement) {
      if (order.length === ids.length) {
        const score = Math.round(length * 1e9);
        if (score < shortest || (score === shortest && movement < leastMovement)) {
          best = order;
          shortest = score;
          leastMovement = movement;
        }
        return;
      }
      for (const i of ids) {
        if (order.includes(i)) continue;
        const previous = order[order.length - 1];
        visit([...order, i], length + (order.length ? edge[previous][i] : 0),
          movement + Math.abs(i - order.length));
      }
    }
    visit([], 0, 0);
    return best.map(i => [palette[i][0], weights[i]]);
  }

  const zones = Array.from({length: N}, (_, i) => i);
  const waves = [
    [2.3, .43, 27.1, 1.2, .4],
    [3.4, .50, 41.7, .4, 4.1],
    [4.7, .72, 34.2, 2.2, 1.7],
    [5.6, .54, 24.9, .1, 5.3],
    [6.4, .45, 49.2, .8, 2.6],
    [7.8, .40, 29.8, 2.8, 2.7],
    [8.6, .22, 22.1, 1.7, 3.7],
    [10.2, .19, 37.5, .9, .1]
  ].map(([f, a, period, p, phase]) => ({
    period, phase, shape: zones.map(i => a * Math.cos(tau * f * (i + .5) / N + p))
  }));

  function field(t) {
    const raw = new Float64Array(N);
    for (const {period, phase, shape} of waves) {
      const k = Math.sin(tau * t / period + phase);
      for (let i = 0; i < N; i++) raw[i] += k * shape[i];
    }
    return zones.map(i => {
      const from = Math.max(0, i - 4), to = Math.min(N, i + 5);
      let mean = 0, power = 0;
      for (let j = from; j < to; j++) mean += raw[j];
      mean /= to - from;
      for (let j = from; j < to; j++) power += (raw[j] - mean) ** 2;
      return (raw[i] - .88 * mean) / Math.sqrt(.14 + power / (to - from));
    });
  }

  // Bisect each cumulative threshold. The edge pixels count fractionally,
  // so the palette shares are preserved even while the bands change shape.
  function below(values, quota, width) {
    let left = Math.min(...values) - width, right = Math.max(...values) + width;
    const mask = new Float64Array(N);
    for (let step = 0; step < 22; step++) {
      const center = (left + right) * .5;
      let amount = 0;
      for (let i = 0; i < N; i++) {
        mask[i] = smooth(.5 + (center - values[i]) / (2 * width));
        amount += mask[i];
      }
      if (amount < quota) left = center;
      else right = center;
    }
    return mask;
  }

  function render(palette, t, blend) {
    const values = field(t);
    const width = blend * Math.max(.55, Math.sqrt(sum(values.map(x => x * x)) / N));
    const out = zones.map(() => palette[palette.length - 1][0].slice());
    let quota = 0;
    for (let j = 0; j < palette.length - 1; j++) {
      const [a, weight] = palette[j], b = palette[j + 1][0];
      quota += weight * N;
      const mask = below(values, quota, width);
      for (let i = 0; i < N; i++) {
        for (let k = 0; k < 3; k++) out[i][k] += mask[i] * (a[k] - b[k]);
      }
    }
    return out.map((color, i) => mix(color,
      mix(out[Math.max(0, i - 1)], out[Math.min(i + 1, N - 1)], .5), .11));
  }

  function samePalette(a, b) {
    return a === b || (a && a.length === b.length && a.every(([color, weight], i) =>
      weight === b[i][1] && color.every((x, j) => x === b[i][0][j])));
  }

  class Animator {
    constructor(speed = 1, blend = .235, {morphRate = 1, smoothing = .62} = {}) {
      this.morphRate = morphRate;
      this.smoothing = smoothing;
      this.speed = speed;
      this.blend = blend;
      this.clock = 0;
      this.age = 0;
      this.palette = this.old = this.last = null;
    }

    tick(palette, dt) {
      if (!samePalette(this.palette, palette)) {
        this.palette = palette;
        this.old = this.last;
        this.age = 0;
      } else if (dt <= 0 && this.last) return this.last;
      dt = Math.max(0, Math.min(dt, .65));
      this.clock += this.speed * dt;
      this.age += dt;
      let next = render(palette, this.clock * this.morphRate, this.blend);
      if (this.old && this.age < 1.05) {
        const u = smooth(this.age / 1.05);
        next = next.map((color, i) => mix(this.old[i], color, u));
      } else this.old = null;
      if (this.last) {
        const f = 1 - Math.exp(-dt / (this.age < 1.5 ? .13 : this.smoothing));
        next = next.map((color, i) => mix(this.last[i], color, f));
      }
      this.last = next;
      return next;
    }
  }

  globalThis.Glow = Object.freeze({extract, styled, hex, percentages, Animator});
})();
