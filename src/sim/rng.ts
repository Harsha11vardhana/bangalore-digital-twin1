/**
 * Deterministic pseudo-random utilities.
 *
 * The simulation engine never uses Math.random(). Every "random-looking"
 * value is derived from a hash of (seed, key, time-bucket) so that the same
 * simulated minute always produces the exact same state — scrubbing the
 * timeline backwards and forwards is fully reproducible, and so is reloading
 * the page.
 */

/** 32-bit string hash (djb2 variant), stable across runs/platforms. */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

/** mulberry32 PRNG — fast, deterministic, good enough distribution for UI noise. */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a deterministic pseudo-random float in [0, 1) for the given key
 * and integer bucket (e.g. a coarse time bucket). Same inputs -> same output,
 * always — this is the core primitive every simulation rule is built on.
 */
export function seededValue(key: string, bucket: number, salt = 0): number {
  const h = hashString(`${key}:${bucket}:${salt}`);
  const rand = mulberry32(h);
  return rand();
}

/** Deterministic float in [min, max) for a key/bucket pair. */
export function seededRange(key: string, bucket: number, min: number, max: number, salt = 0): number {
  return min + seededValue(key, bucket, salt) * (max - min);
}

/** Smooth deterministic noise: blends two adjacent coarse buckets so values
 * don't jump discontinuously when the timeline is scrubbed continuously. */
export function smoothNoise(key: string, minutes: number, bucketSizeMinutes: number, salt = 0): number {
  const bucket = Math.floor(minutes / bucketSizeMinutes);
  const frac = (minutes % bucketSizeMinutes) / bucketSizeMinutes;
  const a = seededValue(key, bucket, salt);
  const b = seededValue(key, bucket + 1, salt);
  // smoothstep interpolation
  const t = frac * frac * (3 - 2 * frac);
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}
