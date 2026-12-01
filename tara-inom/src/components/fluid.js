// A small stable-fluids solver (Jos Stam, 1999) for the latte surface: milk is a density carried by a velocity field.
// Pouring adds milk and pushes it outward; moving while pouring drags the surface, so pulls and hearts form as they do in a cup.
export function createFluid(size = 128) {
  const N = size, S = (N + 2) * (N + 2), IX = (i, j) => i + (N + 2) * j;
  let u = new Float32Array(S), v = new Float32Array(S), u0 = new Float32Array(S), v0 = new Float32Array(S), d = new Float32Array(S), d0 = new Float32Array(S);
  const R = N * .47, C = (N + 1) / 2; // the cup wall, in cells
  const inside = new Uint8Array(S); for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) inside[IX(i, j)] = (i - C) ** 2 + (j - C) ** 2 < R * R ? 1 : 0;
  const bnd = (b, x) => {
    for (let i = 1; i <= N; i++) { x[IX(0, i)] = b === 1 ? -x[IX(1, i)] : x[IX(1, i)]; x[IX(N + 1, i)] = b === 1 ? -x[IX(N, i)] : x[IX(N, i)]; x[IX(i, 0)] = b === 2 ? -x[IX(i, 1)] : x[IX(i, 1)]; x[IX(i, N + 1)] = b === 2 ? -x[IX(i, N)] : x[IX(i, N)]; }
    if (b) for (let k = 0; k < S; k++) if (!inside[k]) x[k] = 0; // velocity stops at the cup wall
  };
  const lin = (b, x, x0, a, c) => { for (let it = 0; it < 14; it++) { for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) { const k = IX(i, j); x[k] = (x0[k] + a * (x[k - 1] + x[k + 1] + x[k - N - 2] + x[k + N + 2])) / c; } bnd(b, x); } };
  const diffuse = (b, x, x0, diff, dt) => { const a = dt * diff * N * N; lin(b, x, x0, a, 1 + 4 * a); };
  const advect = (b, dd, dd0, uu, vv, dt) => {
    const dt0 = dt * N;
    for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) {
      const k = IX(i, j); let x = i - dt0 * uu[k], y = j - dt0 * vv[k];
      x = Math.max(.5, Math.min(N + .5, x)); y = Math.max(.5, Math.min(N + .5, y));
      const i0 = x | 0, j0 = y | 0, s1 = x - i0, t1 = y - j0, s0 = 1 - s1, t0 = 1 - t1;
      dd[k] = s0 * (t0 * dd0[IX(i0, j0)] + t1 * dd0[IX(i0, j0 + 1)]) + s1 * (t0 * dd0[IX(i0 + 1, j0)] + t1 * dd0[IX(i0 + 1, j0 + 1)]);
    }
    bnd(b, dd);
  };
  const project = (uu, vv, p, div) => {
    const h = 1 / N;
    for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) { const k = IX(i, j); div[k] = -.5 * h * (uu[k + 1] - uu[k - 1] + vv[k + N + 2] - vv[k - N - 2]); p[k] = 0; }
    bnd(0, div); bnd(0, p); lin(0, p, div, 1, 4);
    for (let j = 1; j <= N; j++) for (let i = 1; i <= N; i++) { const k = IX(i, j); uu[k] -= .5 * (p[k + 1] - p[k - 1]) / h; vv[k] -= .5 * (p[k + N + 2] - p[k - N - 2]) / h; }
    bnd(1, uu); bnd(2, vv);
  };
  const api = {
    N,
    /** add milk at (x,y) in 0–1 coordinates; vx,vy push the surface (in cells per step); spread pushes outward */
    pour(x, y, radius, amount, vx = 0, vy = 0, spread = 0) {
      const ci = x * N + .5, cj = y * N + .5, r = radius * N;
      for (let j = Math.max(1, cj - r - 1 | 0); j <= Math.min(N, cj + r + 1); j++) for (let i = Math.max(1, ci - r - 1 | 0); i <= Math.min(N, ci + r + 1); i++) {
        const dx = i - ci, dy = j - cj, q = Math.hypot(dx, dy); if (q > r) continue; const k = IX(i, j); if (!inside[k]) continue;
        const f = 1 - q / r; d0[k] += amount * f; u0[k] += (vx + spread * dx / (q + 1)) * f; v0[k] += (vy + spread * dy / (q + 1)) * f;
      }
    },
    step(dt = .1) {
      for (let k = 0; k < S; k++) { u[k] += dt * u0[k] * 5; v[k] += dt * v0[k] * 5; d[k] = Math.min(1.6, d[k] + d0[k]); }
      u0.fill(0); v0.fill(0); d0.fill(0);
      // velocity: viscous surface (a little diffusion), mass-conserving
      [u0, u] = [u, u0]; diffuse(1, u, u0, .00002, dt); [v0, v] = [v, v0]; diffuse(2, v, v0, .00002, dt); project(u, v, u0, v0);
      [u0, u] = [u, u0]; [v0, v] = [v, v0]; advect(1, u, u0, u0, v0, dt); advect(2, v, v0, u0, v0, dt); project(u, v, u0, v0);
      for (let k = 0; k < S; k++) { u[k] *= .93; v[k] *= .93; } // the surface settles
      [d0, d] = [d, d0]; advect(0, d, d0, u, v, dt); d0.fill(0); u0.fill(0); v0.fill(0);
    },
    density: () => d, inside: k => inside[k], IX,
    reset() { [u, v, u0, v0, d, d0].forEach(a => a.fill(0)); },
    moving() { let m = 0; for (let k = 0; k < S; k += 7) m = Math.max(m, Math.abs(u[k]) + Math.abs(v[k])); return m > .002; },
  };
  return api;
}
