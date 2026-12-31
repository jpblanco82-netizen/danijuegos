import type { PlatformSpec, SeesawSpec, SnowballRole, SnowballSpec } from "@/lib/levels";

export interface Vec2 {
  x: number;
  y: number;
}

export interface SnowballBody {
  index: number;
  role: SnowballRole;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  radius: number;
  mass: number;
  invMass: number;
  invInertia: number;
}

export interface PlatformBody {
  spec: PlatformSpec;
  x: number;
  y: number;
  hw: number;
  hh: number;
  angle: number;
  cos: number;
  sin: number;
  friction: number;
  restitution: number;
  isBouncy: boolean;
  bouncePulse: number;
}

export interface SeesawBody {
  x: number;
  y: number;
  hw: number;
  hh: number;
  angle: number;
  omega: number;
  invInertia: number;
  maxAngle: number;
}

export interface DrawnBody {
  id: string;
  /** "bridge": rampa/puente de hielo mágico fijo donde lo dibujó Dani; "boulder": bloque dinámico que cae y empuja */
  kind: "bridge" | "boulder";
  isStatic: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  mass: number;
  invMass: number;
  invInertia: number;
  localPoints: Vec2[];
  halfThick: number;
  radius: number;
  boundingRadius: number;
}

export interface SnowBond {
  a: number;
  b: number;
  restLength: number;
}

export interface WindZoneBody {
  x: number;
  y: number;
  w: number;
  h: number;
  fx: number;
  fy: number;
}

export interface PhysicsWorld {
  gravity: number;
  snowballs: SnowballBody[];
  platforms: PlatformBody[];
  seesaws: SeesawBody[];
  drawn: DrawnBody[];
  bonds: SnowBond[];
  windZones?: WindZoneBody[];
  enableSnowballMagnet?: boolean;
  onBouncyHit?: (snowball: SnowballBody, platform: PlatformBody) => void;
}

export const STROKE_THICKNESS = 14;
const STROKE_HALF_THICK = 6.5;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function cross(ax: number, ay: number, bx: number, by: number): number {
  return ax * by - ay * bx;
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): Vec2 {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return { x: ax, y: ay };
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  return { x: ax + abx * t, y: ay + aby * t };
}

function getDrawnWorldPoints(body: DrawnBody): Vec2[] {
  if (body.isStatic && body.angle === 0) {
    return body.localPoints.map((p) => ({
      x: body.x + p.x,
      y: body.y + p.y,
    }));
  }
  const cos = Math.cos(body.angle);
  const sin = Math.sin(body.angle);
  return body.localPoints.map((p) => ({
    x: body.x + p.x * cos - p.y * sin,
    y: body.y + p.x * sin + p.y * cos,
  }));
}

export function createPhysicsWorld(
  snowballSpecs: SnowballSpec[],
  platformSpecs: PlatformSpec[],
  seesawSpecs: SeesawSpec[] = []
): PhysicsWorld {
  const snowballs: SnowballBody[] = snowballSpecs.map((s, index) => {
    const mass = Math.PI * s.radius * s.radius * 0.0022;
    const inertia = 0.5 * mass * s.radius * s.radius;
    return {
      index,
      role: s.role,
      x: s.x,
      y: s.y,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      radius: s.radius,
      mass,
      invMass: 1 / mass,
      invInertia: 1 / inertia,
    };
  });

  const platforms: PlatformBody[] = platformSpecs.map((spec) => {
    const angle = spec.angle ?? 0;
    const isBouncy = spec.kind === "bouncy";
    const isIce = spec.kind === "ice";
    return {
      spec,
      x: spec.x,
      y: spec.y,
      hw: spec.w / 2,
      hh: spec.h / 2,
      angle,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      friction: isIce ? 0.01 : 0.75,
      restitution: isBouncy ? 0.95 : 0.14,
      isBouncy,
      bouncePulse: 0,
    };
  });

  const seesaws: SeesawBody[] = seesawSpecs.map((ss) => {
    const h = ss.h ?? 22;
    const mass = ss.w * h * 0.003;
    const inertia = (mass * (ss.w * ss.w + h * h)) / 12;
    return {
      x: ss.x,
      y: ss.y,
      hw: ss.w / 2,
      hh: h / 2,
      angle: 0,
      omega: 0,
      invInertia: 1 / inertia,
      maxAngle: 0.56,
    };
  });

  return {
    gravity: 840,
    snowballs,
    platforms,
    seesaws,
    drawn: [],
    bonds: [],
    enableSnowballMagnet: true,
  };
}

function resamplePolyline(points: Vec2[], spacing: number): Vec2[] {
  if (points.length <= 1) return points;
  const result: Vec2[] = [points[0]];
  let last = points[0];

  for (let i = 1; i < points.length; i++) {
    const pt = points[i];
    const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
    if (dist >= spacing) {
      const steps = Math.floor(dist / spacing);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        result.push({
          x: last.x + (pt.x - last.x) * t,
          y: last.y + (pt.y - last.y) * t,
        });
      }
      last = result[result.length - 1];
    }
  }

  const end = points[points.length - 1];
  if (Math.hypot(end.x - last.x, end.y - last.y) > 4) {
    result.push(end);
  }
  return result;
}

/** Suaviza el trazo de una mano infantil para que las rampas sean súper lisas y fáciles de rodar */
function smoothPolyline(points: Vec2[], passes = 2): Vec2[] {
  if (points.length <= 2) return points;
  let current = points;
  for (let pass = 0; pass < passes; pass++) {
    const next: Vec2[] = [current[0]];
    for (let i = 1; i < current.length - 1; i++) {
      next.push({
        x: (current[i - 1].x + current[i].x * 2 + current[i + 1].x) / 4,
        y: (current[i - 1].y + current[i].y * 2 + current[i + 1].y) / 4,
      });
    }
    next.push(current[current.length - 1]);
    current = next;
  }
  return current;
}

function pushOutsideSnowballs(points: Vec2[], snowballs: SnowballBody[]): Vec2[] {
  return points.map((pt) => {
    let x = pt.x;
    let y = pt.y;
    for (const sb of snowballs) {
      const dx = x - sb.x;
      const dy = y - sb.y;
      const minDist = sb.radius + STROKE_HALF_THICK + 4;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        const nx = dist > 0.01 ? dx / dist : 0;
        const ny = dist > 0.01 ? dy / dist : -1;
        x = sb.x + nx * minDist;
        y = sb.y + ny * minDist;
      }
    }
    return { x, y };
  });
}

function strokeSpan(points: Vec2[]): { span: number; cx: number; cy: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    span: Math.hypot(maxX - minX, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

/**
 * Si un extremo del puente dibujado cae cerca de la superficie superior de una plataforma,
 * lo encaja suavemente al ras del borde para que NUNCA forme un escalón que atasque la bola.
 */
function snapEndpointFlushWithPlatforms(
  pt: Vec2,
  platforms: PlatformBody[]
): Vec2 {
  for (const plat of platforms) {
    if (plat.isBouncy) continue;
    // Ignorar paredes verticales (más altas que anchas)
    if (plat.hh > plat.hw) continue;

    const dx = pt.x - plat.x;
    const dy = pt.y - plat.y;
    const lx = dx * plat.cos + dy * plat.sin;
    const ly = -dx * plat.sin + dy * plat.cos;

    // Margen generoso: si el extremo está cerca de la plataforma (incluso sobresaliendo 42px o 45px por arriba)
    const topY = -plat.hh;
    if (Math.abs(lx) <= plat.hw + 42 && ly >= topY - 45 && ly <= plat.hh + 22) {
      // Encajar el centro del trazo para que su borde superior quede 3px por debajo de la nieve
      const targetLy = topY + STROKE_HALF_THICK + 3;
      const clampedLx = clamp(lx, -plat.hw - 12, plat.hw + 12);
      const snappedX = plat.x + clampedLx * plat.cos - targetLy * plat.sin;
      const snappedY = plat.y + clampedLx * plat.sin + targetLy * plat.cos;
      return { x: snappedX, y: snappedY };
    }
  }
  return pt;
}

export function createDrawnBody(
  rawPoints: Vec2[],
  snowballs: SnowballBody[],
  platforms: PlatformBody[] = []
): DrawnBody | null {
  if (rawPoints.length === 0) return null;
  const safePoints = pushOutsideSnowballs(rawPoints, snowballs);
  const { span, cx, cy } = strokeSpan(safePoints);

  // Toque corto o circulito pequeño (< 68px de extensión) -> Bola de hielo pesada que CAE y empuja / inclina balancines
  if (span < 68) {
    const radius = Math.max(24, Math.min(32, 24 + span * 0.12));
    const mass = Math.PI * radius * radius * 0.0068;
    const inertia = 0.5 * mass * radius * radius;
    return {
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: "boulder",
      isStatic: false,
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      mass,
      invMass: 1 / mass,
      invInertia: 1 / inertia,
      localPoints: [{ x: 0, y: 0 }],
      halfThick: radius,
      radius,
      boundingRadius: radius,
    };
  }

  // Trazo largo -> Puente / Rampa de Hielo Mágico (se congela justo donde Dani lo dibuja: ¡cero frustración!)
  let sampled = smoothPolyline(resamplePolyline(safePoints, 16), 5);
  if (sampled.length < 2) return null;

  // Encajar los extremos del puente al ras de las plataformas y re-suavizar para evitar cualquier bache
  if (platforms.length > 0) {
    const startSnap = snapEndpointFlushWithPlatforms(sampled[0], platforms);
    const endSnap = snapEndpointFlushWithPlatforms(
      sampled[sampled.length - 1],
      platforms
    );
    const dStartX = startSnap.x - sampled[0].x;
    const dStartY = startSnap.y - sampled[0].y;
    const dEndX = endSnap.x - sampled[sampled.length - 1].x;
    const dEndY = endSnap.y - sampled[sampled.length - 1].y;

    const lastIdx = sampled.length - 1;
    sampled = sampled.map((pt, idx) => {
      const t = idx / lastIdx; // 0 en inicio -> 1 en final
      // Interpolación lineal suave a lo largo de todo el puente (cero pliegues ni baches)
      return {
        x: pt.x + dStartX * (1 - t) + dEndX * t,
        y: pt.y + dStartY * (1 - t) + dEndY * t,
      };
    });
    sampled = smoothPolyline(sampled, 3);
  }

  // Recalcular centro tras encajar extremos
  const finalSpan = strokeSpan(sampled);
  const finalCx = finalSpan.cx;
  const finalCy = finalSpan.cy;

  const localPoints = sampled.map((p) => ({ x: p.x - finalCx, y: p.y - finalCy }));
  let maxDist = STROKE_HALF_THICK;
  for (const p of localPoints) {
    maxDist = Math.max(maxDist, Math.hypot(p.x, p.y) + STROKE_HALF_THICK);
  }

  return {
    id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: "bridge",
    isStatic: true,
    x: finalCx,
    y: finalCy,
    vx: 0,
    vy: 0,
    angle: 0,
    omega: 0,
    mass: 0,
    invMass: 0,
    invInertia: 0,
    localPoints,
    halfThick: STROKE_HALF_THICK,
    radius: STROKE_HALF_THICK,
    boundingRadius: maxDist,
  };
}

/** Da un empujoncito juguetón a una bola cuando Dani la toca para ayudarla si se frena */
export function nudgeSnowballTowardPartner(
  world: PhysicsWorld,
  ballIndex: number
): boolean {
  const sb = world.snowballs[ballIndex];
  if (!sb) return false;

  // Buscar la bola más cercana que aún no esté pegada a ella
  let bestTarget: SnowballBody | null = null;
  let bestDist = Infinity;
  for (const other of world.snowballs) {
    if (other.index === sb.index) continue;
    const d = Math.hypot(other.x - sb.x, other.y - sb.y);
    if (d > sb.radius + other.radius + 14 && d < bestDist) {
      bestDist = d;
      bestTarget = other;
    }
  }

  const dirX = bestTarget ? (bestTarget.x >= sb.x ? 1 : -1) : 1;
  sb.vx = clamp(sb.vx + dirX * 220, -480, 480);
  sb.vy = Math.min(sb.vy, -135);
  return true;
}

/** Da un empujoncito juguetón a una bola hacia una meta concreta (p.ej. canasta, portería o nido) */
export function nudgeBallTowardTarget(
  world: PhysicsWorld,
  ballIndex: number,
  targetX: number,
  targetY: number
): boolean {
  const sb = world.snowballs[ballIndex];
  if (!sb) return false;
  const dirX = targetX >= sb.x ? 1 : -1;
  const extraUp = targetY < sb.y - 40 ? -185 : -140;
  sb.vx = clamp(sb.vx + dirX * 235, -500, 500);
  sb.vy = Math.min(sb.vy, extraUp);
  return true;
}

interface RigidRef {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  invMass: number;
  invInertia: number;
}

function resolveContact(
  a: RigidRef,
  b: RigidRef,
  cx: number,
  cy: number,
  nx: number,
  ny: number,
  pen: number,
  restitution: number,
  friction: number
): boolean {
  const totalInvMass = a.invMass + b.invMass;

  const slop = 0.2;
  if (pen > slop && totalInvMass > 0) {
    const corr = ((pen - slop) * 0.68) / totalInvMass;
    a.x -= nx * corr * a.invMass;
    a.y -= ny * corr * a.invMass;
    b.x += nx * corr * b.invMass;
    b.y += ny * corr * b.invMass;
  }

  const rAx = cx - a.x;
  const rAy = cy - a.y;
  const rBx = cx - b.x;
  const rBy = cy - b.y;

  const vAx = a.vx - a.omega * rAy;
  const vAy = a.vy + a.omega * rAx;
  const vBx = b.vx - b.omega * rBy;
  const vBy = b.vy + b.omega * rBx;

  const rvx = vBx - vAx;
  const rvy = vBy - vAy;
  const velAlongNormal = rvx * nx + rvy * ny;

  if (velAlongNormal > 0) return false;

  const rAxN = cross(rAx, rAy, nx, ny);
  const rBxN = cross(rBx, rBy, nx, ny);
  const invMassSum =
    totalInvMass + rAxN * rAxN * a.invInertia + rBxN * rBxN * b.invInertia;
  if (invMassSum < 1e-8) return false;

  const effRest = Math.abs(velAlongNormal) < 42 ? 0 : restitution;
  const j = (-(1 + effRest) * velAlongNormal) / invMassSum;

  const jx = nx * j;
  const jy = ny * j;

  a.vx -= jx * a.invMass;
  a.vy -= jy * a.invMass;
  a.omega -= cross(rAx, rAy, jx, jy) * a.invInertia;

  b.vx += jx * b.invMass;
  b.vy += jy * b.invMass;
  b.omega += cross(rBx, rBy, jx, jy) * b.invInertia;

  const tx = -ny;
  const ty = nx;
  const vAx2 = a.vx - a.omega * rAy;
  const vAy2 = a.vy + a.omega * rAx;
  const vBx2 = b.vx - b.omega * rBy;
  const vBy2 = b.vy + b.omega * rBx;
  const vt = (vBx2 - vAx2) * tx + (vBy2 - vAy2) * ty;

  const rAxT = cross(rAx, rAy, tx, ty);
  const rBxT = cross(rBx, rBy, tx, ty);
  const invMassT =
    totalInvMass + rAxT * rAxT * a.invInertia + rBxT * rBxT * b.invInertia;

  if (invMassT > 1e-8) {
    let jt = -vt / invMassT;
    const maxFriction = j * friction;
    jt = clamp(jt, -maxFriction, maxFriction);

    const ftx = tx * jt;
    const fty = ty * jt;

    a.vx -= ftx * a.invMass;
    a.vy -= fty * a.invMass;
    a.omega -= cross(rAx, rAy, ftx, fty) * a.invInertia;

    b.vx += ftx * b.invMass;
    b.vy += fty * b.invMass;
    b.omega += cross(rBx, rBy, ftx, fty) * b.invInertia;
  }

  return true;
}

const STATIC_REF: RigidRef = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  omega: 0,
  invMass: 0,
  invInertia: 0,
};

function circleVsOrientedBox(
  cx: number,
  cy: number,
  r: number,
  bx: number,
  by: number,
  hw: number,
  hh: number,
  cos: number,
  sin: number
): { contactX: number; contactY: number; nx: number; ny: number; pen: number } | null {
  const dx = cx - bx;
  const dy = cy - by;
  const lx = dx * cos + dy * sin;
  const ly = -dx * sin + dy * cos;

  const qx = clamp(lx, -hw, hw);
  const qy = clamp(ly, -hh, hh);

  const ox = lx - qx;
  const oy = ly - qy;
  const distSq = ox * ox + oy * oy;

  let lnx = 0;
  let lny = -1;
  let pen = 0;

  if (distSq > 1e-6) {
    if (distSq >= r * r) return null;
    const dist = Math.sqrt(distSq);
    lnx = ox / dist;
    lny = oy / dist;
    pen = r - dist;
  } else {
    const penX = hw - Math.abs(lx);
    const penY = hh - Math.abs(ly);
    if (penX < penY) {
      lnx = lx >= 0 ? 1 : -1;
      lny = 0;
      pen = penX + r;
    } else {
      lnx = 0;
      lny = ly >= 0 ? 1 : -1;
      pen = penY + r;
    }
  }

  const nx = lnx * cos - lny * sin;
  const ny = lnx * sin + lny * cos;
  const contactX = bx + qx * cos - qy * sin;
  const contactY = by + qx * sin + qy * cos;
  return { contactX, contactY, nx, ny, pen };
}

function makeSeesawRigidRef(ss: SeesawBody): RigidRef {
  return {
    x: ss.x,
    y: ss.y,
    vx: 0,
    vy: 0,
    angle: ss.angle,
    omega: ss.omega,
    invMass: 0,
    invInertia: ss.invInertia,
  };
}

function resolveCircleVsBoxBody(
  circle: RigidRef,
  radius: number,
  boxRef: RigidRef,
  hw: number,
  hh: number,
  cos: number,
  sin: number,
  restitution: number,
  friction: number
): boolean {
  const hit = circleVsOrientedBox(
    circle.x,
    circle.y,
    radius,
    boxRef.x,
    boxRef.y,
    hw,
    hh,
    cos,
    sin
  );
  if (!hit) return false;
  return resolveContact(
    boxRef,
    circle,
    hit.contactX,
    hit.contactY,
    hit.nx,
    hit.ny,
    hit.pen,
    restitution,
    friction
  );
}

function resolveCircleVsDrawn(
  circle: RigidRef,
  radius: number,
  drawn: DrawnBody,
  worldPts: Vec2[],
  restitution: number,
  friction: number
): void {
  const dxCenter = circle.x - drawn.x;
  const dyCenter = circle.y - drawn.y;
  const maxR = radius + drawn.boundingRadius + 6;
  if (dxCenter * dxCenter + dyCenter * dyCenter > maxR * maxR) return;

  if (drawn.kind === "boulder") {
    const distSq = dxCenter * dxCenter + dyCenter * dyCenter;
    const minDist = radius + drawn.radius;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const nx = dxCenter / dist;
      const ny = dyCenter / dist;
      resolveContact(
        drawn,
        circle,
        drawn.x + nx * drawn.radius,
        drawn.y + ny * drawn.radius,
        nx,
        ny,
        minDist - dist,
        restitution,
        friction
      );
    }
    return;
  }

  for (let i = 1; i < worldPts.length; i++) {
    const a = worldPts[i - 1];
    const b = worldPts[i];
    const q = closestPointOnSegment(circle.x, circle.y, a.x, a.y, b.x, b.y);
    const dx = circle.x - q.x;
    const dy = circle.y - q.y;
    const minDist = radius + drawn.halfThick;
    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      let nx = dx / dist;
      let ny = dy / dist;

      // Bisel totalmente libre de frenado en los extremos de un puente: si la bola viene rodando,
      // sube suavemente encima del puente sin ningún empuje hacia atrás.
      const isNearStartTip = i <= 2 && Math.hypot(q.x - worldPts[0].x, q.y - worldPts[0].y) < 22;
      const isNearEndTip =
        i >= worldPts.length - 2 &&
        Math.hypot(
          q.x - worldPts[worldPts.length - 1].x,
          q.y - worldPts[worldPts.length - 1].y
        ) < 22;
      if (
        drawn.kind === "bridge" &&
        (isNearStartTip || isNearEndTip) &&
        circle.y < q.y + radius * 0.55 &&
        ny < 0.25
      ) {
        nx = 0;
        ny = -1;
      }

      resolveContact(
        drawn,
        circle,
        q.x,
        q.y,
        nx,
        ny,
        minDist - dist,
        restitution,
        friction
      );

      // Deslizamiento suave por hielo cuesta abajo en puentes dibujados
      if (drawn.kind === "bridge" && ny < -0.45) {
        const segDx = b.x - a.x;
        const segDy = b.y - a.y;
        const segLen = Math.hypot(segDx, segDy);
        if (segLen > 1) {
          const sign = segDy >= 0 ? 1 : -1;
          const downTx = (segDx / segLen) * sign;
          const downTy = (segDy / segLen) * sign;
          const slopeFactor = Math.max(0.12, Math.abs(downTy));
          circle.vx += downTx * slopeFactor * 20;
          circle.vy += downTy * slopeFactor * 7;
        }
      }
    }
  }
}

export function stepPhysicsWorld(world: PhysicsWorld, dtTotal: number): void {
  const SUBSTEPS = 6;
  const dt = Math.min(0.032, dtTotal) / SUBSTEPS;

  for (let step = 0; step < SUBSTEPS; step++) {
    // 1. Imán mágico suave cuando dos bolas están muy cerquita (solo cuando está activado, p.ej. Muñeco de Nieve)
    if (world.enableSnowballMagnet !== false) {
      for (let i = 0; i < world.snowballs.length; i++) {
        for (let j = i + 1; j < world.snowballs.length; j++) {
          const a = world.snowballs[i];
          const b = world.snowballs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const touchDist = a.radius + b.radius + 8;
          const magnetRange = touchDist + 135;
          if (dist > touchDist && dist < magnetRange) {
            const factor = 1 - (dist - touchDist) / 135;
            const pull = 190 * factor * dt;
            const nx = dx / dist;
            const ny = dy / dist;
            a.vx += nx * pull;
            a.vy += ny * pull * 0.45;
            b.vx -= nx * pull;
            b.vy -= ny * pull * 0.45;
          }
        }
      }
    }

    // 1b. Corrientes de viento / impulsores mágicos (usados en Tobogán Mágico)
    if (world.windZones && world.windZones.length > 0) {
      for (const wz of world.windZones) {
        const minX = wz.x - wz.w / 2;
        const maxX = wz.x + wz.w / 2;
        const minY = wz.y - wz.h / 2;
        const maxY = wz.y + wz.h / 2;
        for (const sb of world.snowballs) {
          if (sb.x >= minX && sb.x <= maxX && sb.y >= minY && sb.y <= maxY) {
            sb.vx += wz.fx * dt;
            sb.vy += wz.fy * dt;
          }
        }
      }
    }

    // 2. Integrar gravedad y movimiento
    for (const sb of world.snowballs) {
      sb.vy += world.gravity * dt;
      sb.vx *= 0.999;
      sb.vy *= 0.999;
      sb.omega *= 0.992;
      sb.vx = clamp(sb.vx, -900, 900);
      sb.vy = clamp(sb.vy, -900, 900);
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.angle += sb.omega * dt;
    }

    for (const d of world.drawn) {
      if (d.isStatic) continue;
      d.vy += world.gravity * dt;
      d.vx *= 0.997;
      d.vy *= 0.997;
      d.omega *= 0.988;
      d.vx = clamp(d.vx, -900, 900);
      d.vy = clamp(d.vy, -900, 900);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.angle += d.omega * dt;
    }

    for (const ss of world.seesaws) {
      ss.omega *= 0.988;
      ss.omega = clamp(ss.omega, -6.5, 6.5);
      ss.angle += ss.omega * dt;
      if (ss.angle > ss.maxAngle) {
        ss.angle = ss.maxAngle;
        if (ss.omega > 0) ss.omega *= -0.25;
      } else if (ss.angle < -ss.maxAngle) {
        ss.angle = -ss.maxAngle;
        if (ss.omega < 0) ss.omega *= -0.25;
      }
    }

    const drawnPts = world.drawn.map((d) => getDrawnWorldPoints(d));

    // 3. Bolas de nieve contra plataformas estáticas
    for (const sb of world.snowballs) {
      for (const plat of world.platforms) {
        const hit = circleVsOrientedBox(
          sb.x,
          sb.y,
          sb.radius,
          plat.x,
          plat.y,
          plat.hw,
          plat.hh,
          plat.cos,
          plat.sin
        );
        if (hit) {
          STATIC_REF.x = plat.x;
          STATIC_REF.y = plat.y;
          const resolved = resolveContact(
            STATIC_REF,
            sb,
            hit.contactX,
            hit.contactY,
            hit.nx,
            hit.ny,
            hit.pen,
            plat.restitution,
            0.015
          );
          if (plat.isBouncy && resolved && plat.bouncePulse < 0.65) {
            const nx = Math.sin(plat.angle);
            const ny = -Math.cos(plat.angle);
            sb.vx = clamp(sb.vx * 0.72 + nx * 460, -640, 640);
            sb.vy = clamp(Math.min(sb.vy, 0) * 0.25 + ny * 640, -740, -440);
            plat.bouncePulse = 1;
            world.onBouncyHit?.(sb, plat);
          }
        }
      }
    }

    // 4. Bolas de nieve contra balancines
    for (const ss of world.seesaws) {
      const cos = Math.cos(ss.angle);
      const sin = Math.sin(ss.angle);
      const ssRef = makeSeesawRigidRef(ss);
      for (const sb of world.snowballs) {
        resolveCircleVsBoxBody(sb, sb.radius, ssRef, ss.hw, ss.hh, cos, sin, 0.14, 0.025);
      }
      ss.omega = ssRef.omega;
    }

    // 5. Bolas de hielo dinámicas (boulders) contra plataformas, balancines y puentes
    for (let i = 0; i < world.drawn.length; i++) {
      const d = world.drawn[i];
      if (d.isStatic) continue;

      for (const plat of world.platforms) {
        STATIC_REF.x = plat.x;
        STATIC_REF.y = plat.y;
        resolveCircleVsBoxBody(
          d,
          d.radius,
          STATIC_REF,
          plat.hw,
          plat.hh,
          plat.cos,
          plat.sin,
          plat.isBouncy ? 0.75 : 0.2,
          0.35
        );
      }

      for (const ss of world.seesaws) {
        const cos = Math.cos(ss.angle);
        const sin = Math.sin(ss.angle);
        const ssRef = makeSeesawRigidRef(ss);
        resolveCircleVsBoxBody(d, d.radius, ssRef, ss.hw, ss.hh, cos, sin, 0.15, 0.55);
        ss.omega = ssRef.omega;
      }

      for (let j = 0; j < world.drawn.length; j++) {
        if (i === j) continue;
        const other = world.drawn[j];
        if (!other.isStatic && j < i) continue;
        resolveCircleVsDrawn(d, d.radius, other, drawnPts[j], 0.18, 0.35);
      }
    }

    // 6. Bolas de nieve contra puentes de hielo y bolas de empuje (súper resbaladizo para rodar fácil)
    for (const sb of world.snowballs) {
      for (let i = 0; i < world.drawn.length; i++) {
        const d = world.drawn[i];
        resolveCircleVsDrawn(
          sb,
          sb.radius,
          d,
          drawnPts[i],
          d.kind === "boulder" ? 0.45 : 0.12,
          0.012
        );
      }
    }

    // 7. Bolas de nieve entre sí
    for (let i = 0; i < world.snowballs.length; i++) {
      for (let j = i + 1; j < world.snowballs.length; j++) {
        const a = world.snowballs[i];
        const b = world.snowballs[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          resolveContact(
            a,
            b,
            a.x + nx * a.radius,
            a.y + ny * a.radius,
            nx,
            ny,
            minDist - dist,
            0.18,
            0.2
          );
        }
      }
    }

    // 8. Enlaces magnéticos de nieve entre bolas ya unidas
    for (const bond of world.bonds) {
      const a = world.snowballs[bond.a];
      const b = world.snowballs[bond.b];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1e-4) {
        const diff = (dist - bond.restLength) / dist;
        const totalInv = a.invMass + b.invMass;
        const stiffness = 0.45;
        const corrX = dx * diff * stiffness;
        const corrY = dy * diff * stiffness;
        a.x += corrX * (a.invMass / totalInv);
        a.y += corrY * (a.invMass / totalInv);
        b.x -= corrX * (b.invMass / totalInv);
        b.y -= corrY * (b.invMass / totalInv);

        const rvx = (b.vx - a.vx) * 0.14;
        const rvy = (b.vy - a.vy) * 0.14;
        a.vx += rvx * (a.invMass / totalInv);
        a.vy += rvy * (a.invMass / totalInv);
        b.vx -= rvx * (b.invMass / totalInv);
        b.vy -= rvy * (b.invMass / totalInv);
      }
    }
  }
}
