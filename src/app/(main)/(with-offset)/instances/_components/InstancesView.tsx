"use client";

import {
  ComponentRef,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Box } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { visuallyHidden } from "@mui/utils";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Body,
  Box as CannonBox,
  ContactMaterial,
  ConvexPolyhedron,
  Cylinder,
  GSSolver,
  Material,
  Plane as CannonPlane,
  Quaternion,
  Sphere,
  Vec3,
  World,
} from "cannon-es";
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  FrontSide,
  Group,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  Plane,
  Raycaster,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLProgramParametersWithUniforms,
} from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import VerticalTitles from "@/app/(main)/_components/vertical-titles";
import { Instance } from "@/app/(main)/(with-offset)/instances/data";
import { viewTurnSeconds } from "@/lib/design-tokens";
import { useAfterPageTransition } from "@/lib/page-transition";

type Triplet = [number, number, number];

type Shape = {
  size: Triplet;
  body: ReactNode;
  absent?: boolean;
};

type Shader = WebGLProgramParametersWithUniforms;

const SHADOW_MAP = 4096;

const POINTED = 1.06;
const PRESSED = 0.94;

/** 昼は 0、夜は 1。素材を作り直すと画面が止まるので、値だけを変える */
const night = { value: 0 };

const cutShadow = (shader: Shader) => {
  shader.uniforms.uNight = night;
  shader.fragmentShader = `uniform float uNight;\n${shader.fragmentShader}`.replace(
    /}\s*$/,
    `float a = gl_FragColor.a;
    float w = clamp(fwidth(a), 0.001, 0.5);
    gl_FragColor = vec4(vec3(uNight), smoothstep(0.5 - w, 0.5 + w, a));
    }`,
  );
};

const cutInk = (shader: Shader) => {
  shader.uniforms.uNight = night;
  shader.fragmentShader = `uniform float uNight;\n${shader.fragmentShader}`.replace(
    /}\s*$/,
    `float l = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float w = clamp(fwidth(l), 0.001, 0.05);
    float paper = smoothstep(0.62 - w, 0.62 + w, l);
    float ink = 1.0 - paper;
    gl_FragColor = vec4(vec3(ink * uNight), ink);
    }`,
  );
};

function Ink({ flat = false, round = false }: { flat?: boolean; round?: boolean }) {
  return (
    <meshStandardMaterial
      color="#ffffff"
      roughness={0.9}
      flatShading={flat}
      shadowSide={round ? FrontSide : null}
      onBeforeCompile={cutInk}
    />
  );
}

function Hull({ points }: { points: Triplet[] }) {
  const geometry = useMemo(
    () => new ConvexGeometry(points.map((point) => new Vector3(...point))),
    [points],
  );
  return (
    <mesh castShadow receiveShadow geometry={geometry}>
      <Ink flat />
    </mesh>
  );
}

const around = (count: number, turn: number, at: (angle: number) => Triplet) =>
  Array.from({ length: count }, (_, i) => at((i / count) * turn));

const slantedCylinder: Triplet[] = [
  ...around(32, Math.PI * 2, (t) => [0.15 * Math.cos(t), -0.2, 0.15 * Math.sin(t)]),
  ...around(32, Math.PI * 2, (t) => [
    0.15 * Math.cos(t),
    0.16 + 0.12 * Math.cos(t),
    0.15 * Math.sin(t),
  ]),
];

const halfCone: Triplet[] = [
  [0, 0.36, -0.08],
  ...around(
    25,
    (Math.PI * 25) / 24,
    (t): Triplet => [0.26 * Math.cos(t), -0.12, 0.26 * Math.sin(t) - 0.08],
  ),
];

const dropTip: Triplet[] = [
  [0, 0.21, 0],
  ...around(32, Math.PI * 2, (t) => [0.106 * Math.cos(t), -0.044, 0.106 * Math.sin(t)]),
];

const onSphere = (radius: number, points: Triplet[]) =>
  points.map((p): Triplet => {
    const scale = radius / Math.hypot(...p);
    return [p[0] * scale, p[1] * scale, p[2] * scale];
  });
const signs = [-1, 1];
const PHI = (1 + Math.sqrt(5)) / 2;
const cyclic = (a: number, b: number) =>
  signs.flatMap((i) =>
    signs.flatMap((k): Triplet[] => [
      [0, i * a, k * b],
      [i * a, k * b, 0],
      [k * b, 0, i * a],
    ]),
  );

const tetrahedron = onSphere(0.29, [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
]);
const icosahedron = onSphere(0.22, cyclic(1, PHI));

const cube = signs.flatMap((x) => signs.flatMap((y) => signs.map((z): Triplet => [x, y, z])));

const upward = onSphere(0.27, tetrahedron);
const downward = upward.map(([x, y, z]): Triplet => [-x, -y, -z]);

const rhombicDodecahedron = [
  ...cube,
  ...signs.flatMap((i): Triplet[] => [
    [i * 2, 0, 0],
    [0, i * 2, 0],
    [0, 0, i * 2],
  ]),
].map(([x, y, z]): Triplet => [x * 0.125, y * 0.125, z * 0.125]);

const antiprism: Triplet[] = [-1, 1].flatMap((side) =>
  around(4, Math.PI * 2, (t) => {
    const angle = t + (side > 0 ? Math.PI / 4 : 0);
    return [0.2 * Math.cos(angle), side * 0.17, 0.2 * Math.sin(angle)];
  }),
);

const spikes: Triplet[][] = (() => {
  const scale = 0.088;
  const corners: Triplet[] = [...cube, ...cyclic(1 / PHI, PHI)];
  const dot = (a: Triplet, b: Triplet) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return onSphere(1, cyclic(PHI, 1)).map((out) => {
    const reach = Math.max(...corners.map((corner) => dot(corner, out)));
    const face = corners.filter((corner) => dot(corner, out) > reach - 1e-6);
    const tip = out.map((v) => v * reach * Math.sqrt(5)) as Triplet;
    return [...face, tip].map((p) => p.map((v) => v * scale) as Triplet);
  });
})();

const shapes: Record<string, Shape> = {
  human: {
    size: [0.34, 0.34, 0.34],
    body: (
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <Ink />
      </mesh>
    ),
  },
  "tokyo-shandy-rendezvous": {
    size: [0.27, 0.36, 0.27],
    body: <Hull points={slantedCylinder} />,
  },
  "kangaeru-okayama": {
    size: [0.26, 0.3, 0.2],
    body: <Hull points={halfCone} />,
  },
  paternality: {
    size: [0.27, 0.27, 0.27],
    body: <Hull points={tetrahedron} />,
  },
  "tiny-hype-girl": {
    size: [0.16, 0.16, 0.16],
    body: (
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.08, 48, 32]} />
        <Ink round />
      </mesh>
    ),
  },
  "udume-no-hanashi": {
    size: [0.24, 0.42, 0.24],
    body: (
      <>
        <mesh castShadow receiveShadow position={[0, -0.09, 0]}>
          <sphereGeometry args={[0.12, 48, 32]} />
          <Ink round />
        </mesh>
        <Hull points={dropTip} />
      </>
    ),
  },
  "hai-yorokonde": {
    size: [0.24, 0.32, 0.12],
    body: (
      <>
        {[
          { x: -0.07, length: 0.16 },
          { x: 0.05, length: 0.48 },
        ].map(({ x, length }) => (
          <mesh key={x} castShadow receiveShadow position={[x, length / 2 - 0.22, 0]}>
            <cylinderGeometry args={[0.06, 0.06, length, 48]} />
            <Ink round />
          </mesh>
        ))}
      </>
    ),
  },
  "harmonic-entropy": {
    size: [0.32, 0.22, 0.22],
    body: (
      <>
        {[-0.07, 0.07].map((x) => (
          <mesh key={x} castShadow receiveShadow position={[x, 0, 0]}>
            <sphereGeometry args={[0.12, 48, 32]} />
            <Ink round />
          </mesh>
        ))}
      </>
    ),
  },
  utonality: {
    size: [0.3, 0.3, 0.3],
    body: (
      <>
        <Hull points={upward} />
        <Hull points={downward} />
      </>
    ),
  },
  "lower-entropy": {
    size: [0.32, 0.32, 0.32],
    body: (
      <>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh
            key={i}
            castShadow
            receiveShadow
            position={[i & 1 ? 0.095 : -0.095, i & 2 ? 0.095 : -0.095, i & 4 ? 0.095 : -0.095]}
          >
            <boxGeometry args={[0.13, 0.13, 0.13]} />
            <Ink />
          </mesh>
        ))}
      </>
    ),
  },
  "rakbil-tex": {
    size: [0.38, 0.38, 0.38],
    body: <Hull points={rhombicDodecahedron} />,
  },
  grand: {
    size: [0.34, 0.34, 0.34],
    body: <Hull points={antiprism} />,
  },
  "or-sushi": {
    size: [0.3, 0.3, 0.3],
    body: <Hull points={icosahedron} />,
  },
  "what-8k-sees": {
    size: [0.48, 0.305, 0.06],
    body: (
      <>
        {[-0.1325, 0.1325].map((y) => (
          <mesh key={y} castShadow receiveShadow position={[0, y, 0]}>
            <boxGeometry args={[0.48, 0.04, 0.06]} />
            <Ink />
          </mesh>
        ))}
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} castShadow receiveShadow position={[x, 0, 0]}>
            <boxGeometry args={[0.04, 0.225, 0.06]} />
            <Ink />
          </mesh>
        ))}
      </>
    ),
  },
  "neo-nenga": {
    size: [0.3, 0.3, 0.3],
    body: (
      <>
        {spikes.map((points, i) => (
          <Hull key={i} points={points} />
        ))}
      </>
    ),
  },
  "non-existent-discipline": {
    size: [0.5, 0.12, 0.5],
    absent: true,
    body: (
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.19, 0.055, 32, 64]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} shadowSide={FrontSide} />
      </mesh>
    ),
  },
};

const LIFT = 0.3;
const MAX_THROW = 7;
const THROWN_WEIGHT = 2.5;

const setMass = (body: Body, mass: number) => {
  body.mass = mass;
  body.updateMassProperties();
};

type Thrown = {
  body: Body;
  group: Group;
  hold: { x?: number; y: number; z?: number } | null;
  mass: number;
  wait: number;
  lively: number;
  scale: number;
  supports: { body: Body; at: Vec3 }[];
};
type Things = Map<string, Thrown>;

type Floor = { world: World; things: Things };

const SINK = 0.007;
const LOWERED = 0.1;

const EVERYTHING = 1;
const ABSENT = 2;

const THING = new Material("thing");
/** 見えない壁に摩擦があると、離した立体が宙で引っかかって止まる */
const WALL = new Material("wall");

function createFloor(): Floor {
  const world = new World({ gravity: new Vec3(0, -9.81, 0), allowSleep: true });
  world.defaultContactMaterial.friction = 0.6;
  world.defaultContactMaterial.restitution = 0.1;
  world.defaultContactMaterial.contactEquationRelaxation = 5;
  (world.solver as GSSolver).iterations = 30;
  world.addContactMaterial(
    new ContactMaterial(THING, WALL, {
      friction: 0,
      restitution: 0.1,
      contactEquationRelaxation: 5,
    }),
  );
  const things: Things = new Map();

  world.addEventListener("postStep", () => {
    // 持っている間から触れていた相手には collide が起きないので、接触の一覧から見る
    const touching = new Set(world.contacts.flatMap(({ bi, bj }) => [bi, bj]));
    things.forEach((thing) => {
      const { body, hold, supports } = thing;
      if (!hold && touching.has(body)) unlock(body);
      const lively = thing.lively > 0;
      thing.lively = Math.max(0, thing.lively - world.dt);
      body.linearDamping = lively ? 0.02 : 0.4;
      body.angularDamping = lively ? 0.1 : 0.8;
      if (body.sleepState === Body.SLEEPING) {
        if (supports.some((s) => s.body.position.distanceTo(s.at) > 0.003)) {
          unlock(body);
          body.wakeUp();
        }
        return;
      }
      if (
        hold ||
        lively ||
        body.velocity.lengthSquared() + body.angularVelocity.lengthSquared() > 0.5
      )
        return;
      const calm = Math.exp(-CALM * world.dt);
      body.velocity.scale(calm, body.velocity);
      body.angularVelocity.scale(calm, body.angularVelocity);
    });
  });
  return { world, things };
}

const CALM = 5;

const INTERVAL = 0.18;

const SETTLE_STEP = 1 / 120;
const SETTLE_LIMIT = 10;

const between = (min: number, max: number) => min + Math.random() * (max - min);

const spotFor = (absent: boolean, portrait: boolean): [x: number, z: number] => {
  if (absent) return portrait ? [between(-0.4, 0.2), 1.2] : [between(-0.9, 0.2), 1.2];
  const angle = between(0, Math.PI * 2);
  const radius = 0.25 * Math.sqrt(Math.random());
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
};

function convexFrom(geometry: BufferGeometry) {
  const points = geometry.getAttribute("position");
  const vertices: Vector3[] = [];
  const indexOf = (point: Vector3) => {
    const found = vertices.findIndex((v) => v.distanceToSquared(point) < 1e-8);
    return found >= 0 ? found : vertices.push(point) - 1;
  };
  const faces: { normal: Vector3; corners: Set<number> }[] = [];
  for (let i = 0; i < points.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(points, i + k));
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    let face = faces.find((f) => f.normal.dot(normal) > 0.9999);
    if (!face) faces.push((face = { normal, corners: new Set() }));
    for (const corner of [a, b, c]) face.corners.add(indexOf(corner));
  }
  const middle = vertices
    .reduce((sum, v) => sum.add(v), new Vector3())
    .divideScalar(vertices.length);
  const shape = new ConvexPolyhedron({
    vertices: vertices.map(({ x, y, z }) => new Vec3(x - middle.x, y - middle.y, z - middle.z)),
    faces: faces.map(({ normal, corners }) => {
      const ring = Array.from(corners);
      const center = ring
        .reduce((sum, i) => sum.add(vertices[i]), new Vector3())
        .divideScalar(ring.length);
      const u = vertices[ring[0]].clone().sub(center).normalize();
      const v = normal.clone().cross(u);
      const angle = (i: number) => {
        const d = vertices[i].clone().sub(center);
        return Math.atan2(d.dot(v), d.dot(u));
      };
      return ring.sort((i, k) => angle(i) - angle(k));
    }),
  });
  return { shape, middle: new Vec3(middle.x, middle.y, middle.z) };
}

function addColliders(body: Body, group: Group) {
  group.children.forEach((child) => {
    if (!(child instanceof Mesh)) return;
    const { geometry, position, quaternion } = child;
    const at = new Vec3(position.x, position.y, position.z);
    const turn = new Quaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w);
    if (geometry instanceof BoxGeometry) {
      const { width, height, depth } = geometry.parameters;
      body.addShape(new CannonBox(new Vec3(width / 2, height / 2, depth / 2)), at, turn);
    } else if (geometry instanceof SphereGeometry) {
      body.addShape(new Sphere(geometry.parameters.radius), at, turn);
    } else if (geometry instanceof CylinderGeometry) {
      const { radiusTop, radiusBottom, height, radialSegments } = geometry.parameters;
      const segments = Math.min(radialSegments, 24);
      body.addShape(new Cylinder(radiusTop, radiusBottom, height, segments), at, turn);
    } else if (geometry instanceof TorusGeometry) {
      const { radius, tube } = geometry.parameters;
      body.addShape(new Cylinder(radius + tube, radius + tube, tube * 2, 24), at);
    } else if (geometry instanceof ConvexGeometry) {
      const { shape, middle } = convexFrom(geometry);
      body.addShape(shape, at.vadd(turn.vmult(middle)), turn);
    }
  });
}

const lock = (body: Body) => {
  body.linearFactor.set(0, 1, 0);
  body.angularFactor.set(0, 0, 0);
  body.velocity.set(0, body.velocity.y, 0);
  body.angularVelocity.set(0, 0, 0);
};
const unlock = (body: Body) => {
  body.linearFactor.set(1, 1, 1);
  body.angularFactor.set(1, 1, 1);
};

const FALLING = 0.5;

/** 宙にいる間に持ち直しても上がり続けないよう、今の高さではなく真下で支えているものから測る */
const groundBelow = (body: Body, { things }: Floor) => {
  body.updateAABB();
  const { lowerBound: low, upperBound: high } = body.aabb;
  if (body.sleepState === Body.SLEEPING) return low.y;
  const tops = Array.from(things.values())
    .filter(({ body: other, group, hold }) => {
      if (other === body || hold || !group.visible) return false;
      if (other.position.y > body.position.y || Math.abs(other.velocity.y) > FALLING) return false;
      other.updateAABB();
      const { lowerBound: l, upperBound: h } = other.aabb;
      return l.x < high.x && h.x > low.x && l.z < high.z && h.z > low.z;
    })
    .map(({ body: other }) => other.aabb.upperBound.y);
  return Math.min(low.y, Math.max(0, ...tops));
};

const liftedHeight = (body: Body, floor: Floor) => {
  const ground = groundBelow(body, floor);
  return body.position.y - body.aabb.lowerBound.y + Math.max(ground + LIFT, 0.55);
};

const boundsFor = (portrait: boolean) =>
  portrait ? { x: [-0.6, 0.6], z: [-1.4, 1.9] } : { x: [-1.5, 1.5], z: [-1.3, 1.6] };

const usePortrait = () => useThree(({ size }) => size.width < size.height);

function Motion({ floor }: { floor: Floor }) {
  const portrait = usePortrait();
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)"));

  useEffect(() => {
    const { x, z } = boundsFor(portrait);
    const planes: [Triplet, Triplet][] = [
      [
        [0, 0, 0],
        [-Math.PI / 2, 0, 0],
      ],
      [
        [x[0] - 0.3, 0, 0],
        [0, Math.PI / 2, 0],
      ],
      [
        [x[1] + 0.3, 0, 0],
        [0, -Math.PI / 2, 0],
      ],
      [
        [0, 0, z[0] - 0.3],
        [0, 0, 0],
      ],
      [
        [0, 0, z[1] + 0.3],
        [0, Math.PI, 0],
      ],
    ];
    const bodies = planes.map(([at, turn], i) => {
      const body = new Body({
        type: Body.STATIC,
        shape: new CannonPlane(),
        material: i === 0 ? undefined : WALL,
        collisionFilterGroup: EVERYTHING | ABSENT,
        collisionFilterMask: EVERYTHING | ABSENT,
      });
      body.position.set(...at);
      body.quaternion.setFromEuler(...turn);
      floor.world.addBody(body);
      return body;
    });
    return () => bodies.forEach((body) => floor.world.removeBody(body));
  }, [floor, portrait]);

  useFrame(({ invalidate }, delta) => {
    const { world, things } = floor;
    const isMoving = () =>
      world.bodies.some((b) => b.type !== Body.STATIC && b.sleepState !== Body.SLEEPING);
    const isWaiting = () => Array.from(things.values()).some(({ group }) => !group.visible);
    const drop = (time: number) =>
      things.forEach((thing) => {
        if (thing.group.visible) return;
        thing.wait -= time;
        if (thing.wait > 0) return;
        thing.group.visible = true;
        world.addBody(thing.body);
      });
    if (reducedMotion.matches && isWaiting()) {
      for (let t = 0; t < SETTLE_LIMIT && (isWaiting() || isMoving()); t += SETTLE_STEP) {
        drop(SETTLE_STEP);
        world.step(SETTLE_STEP);
      }
      things.forEach(({ body, hold }) => {
        if (hold || body.sleepState === Body.SLEEPING) return;
        body.sleep();
        body.dispatchEvent(Body.sleepEvent);
      });
    }
    const time = Math.min(delta, 1 / 20);
    drop(time);
    things.forEach(({ group, scale }) => {
      if (group.scale.x === scale) return;
      const next = MathUtils.damp(group.scale.x, scale, 18, time);
      group.scale.setScalar(Math.abs(next - scale) < 0.001 ? scale : next);
      invalidate();
    });
    if (isMoving() || isWaiting()) invalidate();
    if (time === 0 || (!isMoving() && !reducedMotion.matches)) return;
    const steps = Math.max(1, Math.round(time * 120));
    for (let i = 0; i < steps; i++) {
      things.forEach(({ body, hold }) => {
        if (!hold) return;
        const { position: p, velocity: v } = body;
        v.set(
          hold.x === undefined ? 0 : (hold.x - p.x) * 25,
          (hold.y - p.y) * 7,
          hold.z === undefined ? 0 : (hold.z - p.z) * 25,
        );
        body.angularVelocity.set(0, hold.x === undefined && !reducedMotion.matches ? 0.6 : 0, 0);
      });
      world.step(time / steps);
    }
    things.forEach(({ body, group }) => {
      const { position: p, quaternion: q } = body;
      group.position.set(p.x, p.y - SINK, p.z);
      group.quaternion.set(q.x, q.y, q.z, q.w);
    });
  });
  return null;
}

type ThingProps = {
  id: string;
  shape: Shape;
  order: number;
  floor: Floor;
  held: boolean;
  onPress: () => void;
  onGrab: () => void;
  onRelease: () => void;
};

function Thing({ id, shape, order, floor, held, onPress, onGrab, onRelease }: ThingProps) {
  const { size, absent = false } = shape;
  const portrait = usePortrait();
  const ref = useRef<Group>(null);
  const get = useThree((state) => state.get);

  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    const [x, z] = spotFor(absent, portrait);
    const [width, height, depth] = size;
    const mass = MathUtils.clamp(width * height * depth * 20, 0.25, 0.9);
    const body = new Body({
      mass,
      material: THING,
      position: new Vec3(x, 1.9, z),
      sleepSpeedLimit: 0.35,
      sleepTimeLimit: 0.25,
      collisionFilterGroup: absent ? ABSENT : EVERYTHING,
      collisionFilterMask: EVERYTHING,
    });
    body.quaternion.setFromEuler(between(-0.9, 0.9), between(0, Math.PI * 2), between(-0.9, 0.9));
    addColliders(body, group);
    body.addEventListener("collide", ({ body: other }: { body: Body }) => {
      const thing = floor.things.get(id);
      if (!thing || other.type === Body.STATIC) return;
      const hitter = Array.from(floor.things.values()).find((t) => t.body === other);
      if (hitter && hitter.lively > thing.lively) thing.lively = hitter.lively;
    });
    body.addEventListener("sleep", () => {
      const thing = floor.things.get(id);
      if (!thing) return;
      if (body.mass !== mass) setMass(body, mass);
      thing.supports = floor.world.contacts
        .filter(({ bi, bj }) => bi === body || bj === body)
        .map(({ bi, bj }) => (bi === body ? bj : bi))
        .filter((other) => other.type !== Body.STATIC)
        .map((other) => ({ body: other, at: other.position.clone() }));
    });
    group.visible = false;
    group.position.set(0, 100, 0);
    floor.things.set(id, {
      body,
      group,
      hold: null,
      mass,
      wait: 0.2 + order * INTERVAL,
      lively: 0,
      scale: 1,
      supports: [],
    });
    return () => {
      floor.world.removeBody(body);
      floor.things.delete(id);
    };
  }, [floor, id, portrait, order, size, absent]);

  useEffect(() => {
    const thing = floor.things.get(id);
    if (!thing) return;
    if (held && !thing.hold) {
      thing.wait = 0;
      lock(thing.body);
      thing.body.angularFactor.set(0, 1, 0);
      thing.body.allowSleep = false;
      thing.body.wakeUp();
      thing.hold = { y: liftedHeight(thing.body, floor) };
    } else if (!held && thing.hold) {
      thing.hold = null;
      thing.body.allowSleep = true;
      lock(thing.body);
    }
    get().invalidate();
  }, [floor, id, held, portrait, get]);

  const touch = useRef({ over: false, state: "free" as "free" | "pressed" | "grabbed" });
  const respond = useCallback(
    (change: Partial<typeof touch.current>) => {
      Object.assign(touch.current, change);
      const { over, state } = touch.current;
      const thing = floor.things.get(id);
      if (thing)
        thing.scale = state === "pressed" ? PRESSED : over || state === "grabbed" ? POINTED : 1;
      if (state !== "free") document.body.style.cursor = "grabbing";
      else document.body.style.cursor = over ? (held ? "pointer" : "grab") : "";
      get().invalidate();
    },
    [floor, id, held, get],
  );
  useEffect(() => {
    if (touch.current.over) respond({});
  }, [respond]);

  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const thing = floor.things.get(id);
    const controls = get().controls as unknown as { enableRotate: boolean } | null;
    if (!thing || !controls || stop.current || !e.nativeEvent.isPrimary) return;
    controls.enableRotate = false;
    const { body } = thing;
    let grabbed = false;
    respond({ state: "pressed" });

    const { pointerId, clientX, clientY } = e.nativeEvent;
    const plane = new Plane(new Vector3(0, 1, 0), -e.point.y);
    const offset = new Vector3(body.position.x, 0, body.position.z).sub(e.point);
    const rect = get().gl.domElement.getBoundingClientRect();
    const ray = new Raycaster();
    const hit = new Vector3();
    const bounds = boundsFor(portrait);

    const move = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      if (!grabbed) {
        if (Math.hypot(m.clientX - clientX, m.clientY - clientY) < 5) return;
        grabbed = true;
        respond({ state: "grabbed" });
        const lifted = liftedHeight(body, floor);
        unlock(body);
        body.allowSleep = false;
        body.wakeUp();
        thing.hold = { y: thing.hold?.y ?? Math.min(body.position.y + 0.1, lifted) };
        onGrab();
        get().invalidate();
      }
      ray.setFromCamera(
        new Vector2(
          ((m.clientX - rect.left) / rect.width) * 2 - 1,
          1 - ((m.clientY - rect.top) / rect.height) * 2,
        ),
        get().camera,
      );
      if (!ray.ray.intersectPlane(plane, hit)) return;
      hit.add(offset);
      if (!thing.hold) return;
      thing.hold.x = MathUtils.clamp(hit.x, bounds.x[0], bounds.x[1]);
      thing.hold.z = MathUtils.clamp(hit.z, bounds.z[0], bounds.z[1]);
    };
    const end = (thrown: boolean) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("pointerdown", second, true);
      controls.enableRotate = true;
      stop.current = null;
      respond({ state: "free" });
      if (!grabbed) return;
      thing.hold = null;
      body.allowSleep = true;
      const { velocity: v } = body;
      const speed = Math.hypot(v.x, v.z);
      if (thrown && speed > 0.5) {
        thing.lively = 1.5;
        setMass(body, thing.mass * THROWN_WEIGHT);
        const gain = Math.min(2, MAX_THROW / speed);
        v.set(v.x * gain, Math.min(speed * 0.35, 0.8), v.z * gain);
        body.angularVelocity.set(v.z * 1.6, 0, -v.x * 1.6);
      } else {
        lock(body);
      }
      onRelease();
    };
    const up = (u: PointerEvent) => u.pointerId === pointerId && end(true);
    const cancel = (u: PointerEvent) => u.pointerId === pointerId && end(false);
    const second = (d: PointerEvent) => d.pointerId !== pointerId && end(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("pointerdown", second, true);
    stop.current = () => end(false);
  };

  const hover = (over: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    respond({ over });
  };
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <group
      ref={ref}
      onPointerDown={onPointerDown}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 5) onPress();
      }}
      onPointerOver={hover(true)}
      onPointerOut={hover(false)}
    >
      {shape.body}
    </group>
  );
}

function View() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);
  const element = useThree(({ events, gl }) => (events.connected ?? gl.domElement) as HTMLElement);
  const width = useThree(({ size }) => size.width);
  const height = useThree(({ size }) => size.height);
  const portrait = usePortrait();
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null);
  const home = 5.4 * Math.max(1, (0.62 * height) / width);
  const near = 1.8;
  const far = home * 1.5;
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)"));
  const turning = useRef({ paused: false, speed: 0 });

  useFrame(({ invalidate }, delta) => {
    const controls = ref.current;
    if (!controls || reducedMotion.matches) return;
    invalidate();
    const turn = turning.current;
    if (turn.paused || !controls.enableRotate) {
      turn.speed = 0;
      return;
    }
    const time = Math.min(delta, 1 / 20);
    turn.speed = MathUtils.damp(turn.speed, (Math.PI * 2) / viewTurnSeconds, 1, time);
    camera.position
      .sub(controls.target)
      .applyAxisAngle(camera.up, turn.speed * time)
      .add(controls.target);
  }, -2);

  useEffect(() => {
    camera.position.set(-1, 1.8, 5).setLength(home);
    ref.current?.target.set(0, 0, 0);
    ref.current?.update();
  }, [camera, home]);

  useLayoutEffect(() => {
    camera.setViewOffset(width, height, 0, -height * LOWERED, width, height);
    invalidate();
  }, [camera, width, height, invalidate]);

  const keepInside = useCallback(() => {
    const controls = ref.current;
    if (!controls) return;
    const { x, z } = boundsFor(portrait);
    const inside = controls.target.clone();
    inside.x = MathUtils.clamp(inside.x, x[0] * 0.6, x[1] * 0.6);
    inside.z = MathUtils.clamp(inside.z, z[0] * 0.6, z[1] * 0.6);
    inside.y = 0;
    camera.position.add(inside.clone().sub(controls.target));
    controls.target.copy(inside);
  }, [camera, portrait]);

  useEffect(() => {
    const zoom = (factor: number) => {
      const controls = ref.current;
      if (!controls) return;
      const from = camera.position.clone().sub(controls.target);
      from.setLength(MathUtils.clamp(from.length() * factor, near, far));
      camera.position.copy(controls.target).add(from);
      controls.update();
    };
    const onWheel = (e: WheelEvent) => {
      const controls = ref.current;
      if (!controls) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const unit = e.deltaMode === 1 ? 16 : 1;
      if (e.ctrlKey) {
        zoom(Math.exp(MathUtils.clamp(e.deltaY * unit, -50, 50) * 0.01));
        return;
      }
      const perPixel = (camera.position.distanceTo(controls.target) * 0.536) / height;
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const back = new Vector3().crossVectors(right, new Vector3(0, 1, 0));
      const by = right
        .multiplyScalar(e.deltaX * unit * perPixel)
        .addScaledVector(back, e.deltaY * unit * perPixel * 1.5);
      camera.position.add(by);
      controls.target.add(by);
      keepInside();
      controls.update();
    };
    let last = 1;
    const onGesture = (e: Event) => {
      e.preventDefault();
      if (navigator.maxTouchPoints > 0) return;
      const { scale } = e as Event & { scale: number };
      if (e.type === "gesturechange") zoom(last / scale);
      last = scale;
    };
    element.addEventListener("wheel", onWheel, { passive: false, capture: true });
    element.addEventListener("gesturestart", onGesture);
    element.addEventListener("gesturechange", onGesture);
    return () => {
      element.removeEventListener("wheel", onWheel, { capture: true });
      element.removeEventListener("gesturestart", onGesture);
      element.removeEventListener("gesturechange", onGesture);
    };
  }, [camera, element, far, height, keepInside]);

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      screenSpacePanning={false}
      minDistance={near}
      maxDistance={far}
      maxPolarAngle={1.36}
      onChange={keepInside}
      onStart={() => {
        turning.current.paused = true;
        ref.current?.domElement?.style.setProperty("cursor", "grabbing");
      }}
      onEnd={() => {
        turning.current.paused = false;
        ref.current?.domElement?.style.removeProperty("cursor");
      }}
    />
  );
}

function Lamp() {
  const ref = useRef<SpotLight>(null);
  useFrame(({ camera, controls }) => {
    const target = (controls as unknown as { target?: Vector3 } | null)?.target;
    const angle = Math.atan2(
      camera.position.x - (target?.x ?? 0),
      camera.position.z - (target?.z ?? 0),
    );
    ref.current?.position.set(Math.sin(angle + 0.98) * 21, 15, Math.cos(angle + 0.98) * 21);
  });
  return (
    <spotLight
      ref={ref}
      key={SHADOW_MAP}
      angle={0.16}
      castShadow
      decay={0}
      intensity={2 * Math.PI}
      penumbra={1}
      position={[15, 15, 15]}
      shadow-normalBias={0.005}
      shadow-mapSize-width={SHADOW_MAP}
      shadow-mapSize-height={SHADOW_MAP}
    />
  );
}

function Ground({ dark }: { dark: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [dark, invalidate]);
  return (
    <mesh receiveShadow rotation-x={-Math.PI / 2}>
      <planeGeometry args={[30, 30]} />
      <shadowMaterial opacity={1} toneMapped={false} onBeforeCompile={cutShadow} />
    </mesh>
  );
}

export type InstancesViewProps = {
  instances: Instance[];
};

export default function InstancesView({ instances }: InstancesViewProps) {
  const { mode } = useColorScheme();
  const dark = mode === "dark";
  const [heldId, setHeldId] = useState<string | null>(null);
  const [floor] = useState(createFloor);
  const held = instances.find(({ id }) => id === heldId);
  const settled = useAfterPageTransition();

  useLayoutEffect(() => {
    night.value = dark ? 1 : 0;
  }, [dark]);

  return (
    <>
      <Box
        aria-hidden
        position={"fixed"}
        zIndex={0}
        top={0}
        left={0}
        width={"100vw"}
        height={"100dvh"}
      >
        {settled && (
          <Canvas
            frameloop="demand"
            camera={{ fov: 30, position: [-1, 1.8, 5] }}
            shadows
            gl={{ alpha: true }}
            onPointerMissed={() => setHeldId(null)}
          >
            <ambientLight intensity={0.5} />
            <Lamp />
            <Ground dark={dark} />
            <Motion floor={floor} />
            {instances.map(({ id, url }, order) =>
              shapes[id] ? (
                <Thing
                  key={id}
                  id={id}
                  order={order}
                  floor={floor}
                  onGrab={() => setHeldId(id)}
                  onRelease={() => setHeldId(null)}
                  shape={shapes[id]}
                  held={id === heldId}
                  onPress={() =>
                    id === heldId
                      ? window.open(url, "_blank", "noopener,noreferrer")
                      : setHeldId(id)
                  }
                />
              ) : null,
            )}
            <View />
          </Canvas>
        )}
      </Box>

      <Box component="ul" sx={visuallyHidden}>
        {instances.map(({ id, title, role, year, url }) => (
          <li key={id}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onFocus={() => setHeldId(id)}
              onBlur={() => setHeldId(null)}
            >
              {[title, role, year].filter(Boolean).join(" ")}
            </a>
          </li>
        ))}
      </Box>

      <Box
        aria-hidden
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 3, sm: 4 },
          position: "relative",
          zIndex: 1,
          color: "#fff",
          mixBlendMode: "difference",
          pointerEvents: "none",
          "& a": { pointerEvents: "auto" },
        }}
      >
        {held && (
          <VerticalTitles
            items={[{ title: held.title, role: held.role, year: held.year, href: held.url }]}
            tabIndex={-1}
          />
        )}
      </Box>
    </>
  );
}
