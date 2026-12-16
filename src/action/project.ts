// Action view (PLAN 4.X): a tiny pure perspective camera. World metres: x down-current (right), y up, z across.
export type Vec3 = readonly [number, number, number];
/** [screen x, screen y, scale in px per metre at that depth] */
export type Projected = [number, number, number];

export interface CameraOpts {
  w: number;
  h: number;
  yaw: number; // rad, orbit about the vertical axis
  pitch: number; // rad, camera above the target looking down
  target: Vec3;
  dist: number; // camera distance from the target (m)
  fov: number; // vertical field of view (rad)
}

/** Projector for one frame: orbit about `target`, then a pinhole projection onto a w × h canvas. */
export function makeCamera(o: CameraOpts): (p: Vec3) => Projected {
  const cy = Math.cos(o.yaw);
  const sy = Math.sin(o.yaw);
  const cp = Math.cos(o.pitch);
  const sp = Math.sin(o.pitch);
  const f = o.h / 2 / Math.tan(o.fov / 2);
  const [tx, ty, tz] = o.target;
  const cx = o.w / 2;
  const cyy = o.h / 2;
  return (p) => {
    const x = p[0] - tx;
    const y = p[1] - ty;
    const z = p[2] - tz;
    const x1 = cy * x - sy * z; // yaw
    const z1 = sy * x + cy * z;
    const y2 = cp * y + sp * z1; // pitch
    const z2 = Math.max(0.05, -sp * y + cp * z1 + o.dist);
    const s = f / z2;
    return [cx + x1 * s, cyy - y2 * s, s];
  };
}

/** Distance at which a halfW × halfH box centred on the target fills the view (vertical fov, aspect = w / h). */
export function fitDistance(halfW: number, halfH: number, fov: number, aspect: number): number {
  const t = Math.tan(fov / 2);
  return Math.max(halfH / t, halfW / (t * Math.max(0.05, aspect)));
}
