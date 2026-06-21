"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  Preload,
  useAnimations,
  OrbitControls,
} from "@react-three/drei";
import { Suspense, useRef, useEffect, useState, useMemo } from "react";
import * as THREE from "three";

type PoseTarget = {
  pos: [number, number, number];
  rot: [number, number, number];
};

function getTarget(
  tabState: string,
  isIdleDance: boolean
): PoseTarget {
  if (isIdleDance) {
    return {
      pos: [22, -10, 0],
      rot: [0, -Math.PI / 8, 0],
    };
  }

  switch (tabState) {
    case "projects":
      return {
        pos: [30, 8, 0],
        rot: [0.1, -Math.PI / 2.4, 0],
      };

    case "experience":
      return {
        pos: [34, -18, 0],
        rot: [-0.1, -Math.PI / 3, 0],
      };

    case "skills":
      return {
        pos: [28, -4, 0],
        rot: [0.15, -Math.PI / 2, 0],
      };

    case "contact":
      return {
        pos: [22, -12, 0],
        rot: [0, -Math.PI / 4, 0],
      };

    default:
      return {
        pos: [24, -8, 0],
        rot: [0, -Math.PI / 6, 0],
      };
  }
}

function Model({
  tabState,
  onLoaded,
}: {
  tabState: string;
  onLoaded: () => void;
}) {
  const { scene, animations } = useGLTF("/models/spidey.glb");

  const ref = useRef<THREE.Group>(null);

  const webLine = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(6), 3)
    );

    const mat = new THREE.LineBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.95,
    });

    return new THREE.Line(geo, mat);
  }, []);

  const webLineRef = useRef<THREE.Line>(webLine);

  const { actions, names } = useAnimations(
    animations,
    scene
  );

  const [isIdleDance, setIsIdleDance] = useState(false);

  useEffect(() => {
    if (!scene) return;

    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());

    scene.position.x -= center.x;
    scene.position.y -= center.y;
    scene.position.z -= center.z;

    onLoaded();
  }, [scene, onLoaded]);

  useEffect(() => {
    if (!actions || names.length === 0) return;

    let timeoutId1: NodeJS.Timeout;
    let timeoutId2: NodeJS.Timeout;
    let timeoutId3: NodeJS.Timeout;

    const playAction = (
      partialName: string,
      duration = 0.3,
      loop: THREE.AnimationActionLoopStyles =
        THREE.LoopRepeat
    ) => {
      const match = names.find((n) =>
        n.toLowerCase().includes(
          partialName.toLowerCase()
        )
      );

      if (match && actions[match]) {
        actions[match]
          .reset()
          .setLoop(
            loop,
            loop === THREE.LoopOnce ? 1 : Infinity
          )
          .fadeIn(duration)
          .play();

        if (loop === THREE.LoopOnce) {
          actions[match].clampWhenFinished = true;
        }

        return match;
      }

      return null;
    };

    const stopAll = () => {
      Object.values(actions).forEach((a) =>
        a?.fadeOut(0.25)
      );
    };

    const resetAFKTimer = () => {
      setIsIdleDance(false);

      clearTimeout(timeoutId1);

      timeoutId1 = setTimeout(() => {
        setIsIdleDance(true);
      }, 30000);
    };

    window.addEventListener(
      "mousemove",
      resetAFKTimer
    );

    window.addEventListener(
      "click",
      resetAFKTimer
    );

    resetAFKTimer();

    stopAll();

    if (isIdleDance) {
      playAction("Hip Hop");
    } else {
      if (tabState === "home") {
        playAction("Ninja");
      } else if (tabState === "experience") {
        playAction("Low Crawl");
      } else {
        playAction(
          "Start Swinging",
          0.1,
          THREE.LoopOnce
        );

        timeoutId2 = setTimeout(() => {
          stopAll();

          const randomSwing =
            Math.random() > 0.5
              ? "Swinging_14"
              : "Swinging (1)";

          playAction(randomSwing, 0.15);

          timeoutId3 = setTimeout(() => {
            stopAll();

            playAction(
              "Swing Into Wall",
              0.1,
              THREE.LoopOnce
            );

            timeoutId1 = setTimeout(() => {
              stopAll();

              const landTracks = [
                "Land_15",
                "Land (5)",
                "Land (4)",
                "Land (3)",
                "Land (2)",
                "Land (1)",
              ];

              const randomLand =
                landTracks[
                Math.floor(
                  Math.random() *
                  landTracks.length
                )
                ];

              playAction(randomLand, 0.25);
            }, 750);
          }, 600);
        }, 350);
      }
    }

    return () => {
      clearTimeout(timeoutId1);
      clearTimeout(timeoutId2);
      clearTimeout(timeoutId3);

      window.removeEventListener(
        "mousemove",
        resetAFKTimer
      );

      window.removeEventListener(
        "click",
        resetAFKTimer
      );

      stopAll();
    };
  }, [
    tabState,
    isIdleDance,
    actions,
    names,
  ]);

  useFrame(() => {
    if (!ref.current) return;

    const t = getTarget(
      tabState,
      isIdleDance
    );

    ref.current.position.lerp(
      new THREE.Vector3(...t.pos),
      0.08
    );

    const targetQuat =
      new THREE.Quaternion().setFromEuler(
        new THREE.Euler(...t.rot)
      );

    ref.current.quaternion.slerp(
      targetQuat,
      0.08
    );

    if (
      webLineRef.current &&
      webLineRef.current.geometry
    ) {
      const isSwinging = Object.keys(
        actions
      ).some(
        (key) =>
          (key
            .toLowerCase()
            .includes("swing") ||
            key
              .toLowerCase()
              .includes("start")) &&
          actions[key]?.isRunning()
      );

      if (isSwinging) {
        webLineRef.current.visible = true;

        const posAttr =
          webLineRef.current.geometry
            .attributes.position
            .array as Float32Array;

        posAttr[0] = ref.current.position.x;
        posAttr[1] =
          ref.current.position.y + 15;
        posAttr[2] = ref.current.position.z;

        posAttr[3] = 60;
        posAttr[4] = 120;
        posAttr[5] = -20;

        webLineRef.current.geometry.attributes.position.needsUpdate =
          true;
      } else {
        webLineRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      <primitive
        object={webLine}
        ref={webLineRef}
      />

      <group ref={ref}>
        <primitive
          object={scene}
          scale={12}
          position={[0, 0, 0]}
        />
      </group>
    </group>
  );
}

export default function SpideyScene({
  activeTab,
}: {
  activeTab: string;
}) {
  const [siteLoaded, setSiteLoaded] =
    useState(false);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-20">
      {!siteLoaded && (
        <div className="absolute inset-0 bg-[#020604] z-50 flex flex-col items-center justify-center font-mono pointer-events-auto">
          <div className="text-emerald-400 text-xs tracking-widest animate-pulse mb-3 uppercase">
            COMPILING MARVEL_CORE_ASSETS //
            INITIALIZING WEB_TRAILS
          </div>

          <div className="w-56 h-[3px] bg-stone-900 overflow-hidden relative rounded-full">
            <div
              className="absolute inset-0 bg-emerald-500 w-1/2 animate-[loading_1.6s_infinite_ease-in-out]"
              style={{
                animationName:
                  "loadingAnimation",
              }}
            />
          </div>

          <style>{`
            @keyframes loadingAnimation {
              0% {
                left: -50%;
                width: 25%;
              }
              50% {
                left: 20%;
                width: 55%;
              }
              100% {
                left: 100%;
                width: 20%;
              }
            }
          `}</style>
        </div>
      )}

      <Canvas
        frameloop="always"
        camera={{
          position: [0, 8, 60],
          fov: 45,
        }}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        <OrbitControls />

        <ambientLight intensity={2} />

        <directionalLight
          position={[20, 20, 10]}
          intensity={3}
        />

        <pointLight
          position={[-10, 10, 5]}
          intensity={2}
          color="#10b981"
        />

        <Suspense fallback={null}>
          <Model
            tabState={activeTab}
            onLoaded={() =>
              setSiteLoaded(true)
            }
          />

          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}