"use client";
import useSim from "./useSim";
export default function HeroArm() {
  const { box } = useSim(() => import("@/lib/sim/arm").then((m) => m.createArm), { hero: true });
  return <div className="hero-arm" ref={box} aria-hidden="true" />;
}
