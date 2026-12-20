// The 3D renderer. Draws engine state; owns no game rules.
import { Environment, Lightformer, Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { useXR, XR } from "@react-three/xr";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, type Group, type PerspectiveCamera } from "three";
import { cam, setMode, updateCamera } from "../controls/camera";
import { Controls } from "../controls/Controls";
import { node, SECTOR_IDS } from "../engine/nav";
import { missionForSector } from "../engine/missions";
import { runtime, useGame } from "../engine/store";
import { tick } from "../engine/tick";
import { xrStore } from "../xr/xr";
import { GROUND_Y, Structures } from "./Structures";
import { Terrain } from "./Terrain";
import { Units } from "./Units";

const SKY = "#070c14";
// In a headset or AR the whole operation sits on a tabletop in front of the player.
const XR_SCALE = 0.012;

/** The one per-frame stepper: simulation first, then the camera. */
function Stepper({ inXR, onReady }: { inXR: boolean; onReady: () => void }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const mode = useGame((s) => s.cameraMode);
  const frames = useRef(0);
  useEffect(() => {
    const id = useGame.getState().selectedUnit;
    setMode(mode, mode === "immersive" && id ? runtime.units[id].pos : null);
  }, [mode]);
  useFrame((_, delta) => {
    tick(delta);
    if (!inXR) updateCamera(Math.min(delta, 0.05), camera);
    if (frames.current < 4 && ++frames.current === 4) onReady();
  });
  return null;
}

function ExitSign() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const g = c.getContext("2d");
    if (g) {
      g.fillStyle = "#0b1118";
      g.fillRect(0, 0, 256, 96);
      g.strokeStyle = "#7fe3f0";
      g.lineWidth = 6;
      g.strokeRect(3, 3, 250, 90);
      g.fillStyle = "#ffffff";
      g.font = "bold 40px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("EXIT", 128, 50);
    }
    return new CanvasTexture(c);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 1.55, -0.9]} onClick={() => void xrStore.getState().session?.end()}>
      <planeGeometry args={[0.32, 0.12]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function World({ high, onReady }: { high: boolean; onReady: () => void }) {
  const session = useXR((s) => s.session);
  const xrMode = useXR((s) => s.mode);
  const inXR = !!session;
  const root = useRef<Group>(null);

  const order = (e: ThreeEvent<MouseEvent>, snapTo?: (typeof SECTOR_IDS)[number]) => {
    e.stopPropagation();
    const g = useGame.getState();
    const local = root.current ? root.current.worldToLocal(e.point.clone()) : e.point;
    if (!g.selectedUnit) return g.notify("Select a unit first.");
    if (snapTo && g.deploy(g.selectedUnit, missionForSector(snapTo).id)) return;
    g.moveUnit(g.selectedUnit, snapTo ? node(snapTo) : { x: local.x, z: local.z });
  };

  return (
    <>
      {xrMode !== "immersive-ar" && <color attach="background" args={[SKY]} />}
      {!inXR && <fog attach="fog" args={[SKY, 150, 330]} />}
      <Environment resolution={64} frames={1} environmentIntensity={0.55}>
        <color attach="background" args={["#05080d"]} />
        <Lightformer form="rect" intensity={2.2} color="#9fc4ff" position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[30, 30, 1]} />
        <Lightformer form="rect" intensity={3} color="#4fd8e8" position={[-14, 3, 8]} rotation={[0, Math.PI / 2, 0]} scale={[14, 6, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#f2b441" position={[14, 2, -8]} rotation={[0, -Math.PI / 2, 0]} scale={[12, 5, 1]} />
      </Environment>
      <Stepper inXR={inXR} onReady={onReady} />
      <Controls enabled={!inXR} />
      {!inXR && <Stars radius={180} depth={40} count={high ? 1600 : 500} factor={5} saturation={0} fade speed={0.4} />}

      <group ref={root} scale={inXR ? XR_SCALE : 1} position={inXR ? [0, 0.95, -0.9] : [0, 0, 0]}>
        <directionalLight
          position={[34, 58, 22]} intensity={2.4} color="#c4dcff" castShadow={high}
          shadow-mapSize={[2048, 2048]} shadow-normalBias={0.06} shadow-bias={-0.0004}
          shadow-camera-left={-58} shadow-camera-right={58} shadow-camera-top={58} shadow-camera-bottom={-58}
          shadow-camera-near={10} shadow-camera-far={150}
        />
        <Terrain shadows={high} />
        <Structures labels={!inXR} />
        <Units labels={!inXR} interactive={inXR} />
        {!inXR && high && <Sparkles count={70} scale={[90, 14, 90]} position={[0, 9, 0]} size={5} speed={0.25} opacity={0.5} color="#8fdcec" />}
        {inXR && (
          <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y + 0.02, 0]} onClick={(e) => order(e)}>
              <circleGeometry args={[48, 32]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            {SECTOR_IDS.map((id) => (
              <mesh key={id} position={[node(id).x, 3, node(id).z]} onClick={(e) => order(e, id)}>
                <sphereGeometry args={[4.5, 8, 8]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            ))}
          </>
        )}
      </group>
      {inXR && <ExitSign />}

      {high && !inXR && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.55} radius={0.7} />
          <Vignette darkness={0.55} offset={0.25} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}

export default function Scene({ quality, onReady, onFail }: { quality: "high" | "low"; onReady: () => void; onFail: () => void }) {
  const high = quality === "high";
  return (
    <Canvas
      shadows={high}
      dpr={high ? [1, 1.75] : 1}
      camera={{ fov: cam.cur.fov, near: 1, far: 360, position: [50, 80, 70] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onFail();
        });
      }}
      className="!absolute inset-0"
      aria-label="Operation: Deep Signal tactical map"
      role="application"
    >
      <XR store={xrStore}>
        <World high={high} onReady={onReady} />
      </XR>
    </Canvas>
  );
}
