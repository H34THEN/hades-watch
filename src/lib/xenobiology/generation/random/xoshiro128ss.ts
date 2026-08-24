/** Portable xoshiro128** PRNG — UInt32 state, deterministic across TS/Kotlin. */

export type XoshiroState = [number, number, number, number];

const UINT32 = 0xffff_ffff;

export function rotl(x: number, k: number): number {
  return (((x << k) | (x >>> (32 - k))) >>> 0) & UINT32;
}

export function nextUint32(state: XoshiroState): number {
  const result = (Math.imul(rotl((Math.imul(state[1], 5) >>> 0) & UINT32, 7), 9) >>> 0) & UINT32;
  const t = (state[1] << 17) >>> 0;

  state[2] ^= state[0];
  state[3] ^= state[1];
  state[1] ^= state[2];
  state[0] ^= state[3];
  state[2] ^= t;
  state[3] = rotl(state[3], 45);

  return result;
}

export function createXoshiro128ss(state: XoshiroState): { state: XoshiroState; next: () => number } {
  const s: XoshiroState = [state[0] >>> 0, state[1] >>> 0, state[2] >>> 0, state[3] >>> 0];
  if (s[0] === 0 && s[1] === 0 && s[2] === 0 && s[3] === 0) {
    s[0] = 0x9e37_79b9;
    s[1] = 0x243f_6a88;
    s[2] = 0xb7e1_5162;
    s[3] = 0xeaee_ff0a;
  }
  return {
    state: s,
    next: () => nextUint32(s),
  };
}
