import type { AnimationConfig } from "./config"

export type AnimationPreset = {
  id: string
  label: string
  config: Partial<AnimationConfig>
}

export const animationPresets: Readonly<Record<string, readonly AnimationPreset[]>> = {
  "soft-reveal": [
    { id: "subtle", label: "Subtle", config: { duration: 420, easing: "smooth", intensity: 0.6 } },
    {
      id: "exit",
      label: "Quiet exit",
      config: { phase: "exit", duration: 480, easing: "ease-in", direction: "reverse" },
    },
    {
      id: "by-word",
      label: "Word by word",
      config: { unit: "word", duration: 460, stagger: 55, easing: "ease-out" },
    },
  ],
  "blur-reveal": [
    {
      id: "editorial",
      label: "Editorial",
      config: { duration: 780, stagger: 160, easing: "smooth", intensity: 1.25 },
    },
    {
      id: "brisk",
      label: "Brisk",
      config: { duration: 380, stagger: 70, easing: "ease-out", intensity: 0.8 },
    },
    {
      id: "by-word",
      label: "Word by word",
      config: { unit: "word", duration: 480, stagger: 60, intensity: 1 },
    },
  ],
  "mask-reveal": [
    {
      id: "crisp",
      label: "Crisp wipe",
      config: { duration: 520, stagger: 90, easing: "ease-out" },
    },
    {
      id: "reverse",
      label: "Reverse",
      config: { direction: "reverse", duration: 640, stagger: 110, easing: "smooth" },
    },
    {
      id: "by-word",
      label: "Word by word",
      config: { unit: "word", duration: 460, stagger: 55, easing: "ease-out" },
    },
  ],
  "curtain-reveal": [
    {
      id: "stage",
      label: "Stage rise",
      config: { duration: 840, stagger: 150, easing: "smooth", intensity: 1.1 },
    },
    {
      id: "snappy",
      label: "Snappy",
      config: { duration: 420, stagger: 65, easing: "spring", intensity: 0.9 },
    },
  ],
  "ink-reveal": [
    { id: "gentle", label: "Gentle spread", config: { duration: 1050, easing: "smooth" } },
    {
      id: "reverse",
      label: "Reverse corner",
      config: { duration: 760, direction: "reverse", easing: "ease-in-out" },
    },
  ],
  "line-reveal": [
    {
      id: "measured",
      label: "Measured",
      config: { duration: 920, stagger: 180, easing: "smooth", intensity: 1.2 },
    },
    { id: "hairline", label: "Hairline", config: { duration: 620, stagger: 100, intensity: 0.25 } },
  ],
  "focus-reveal": [
    { id: "cinema", label: "Cinema", config: { duration: 1100, easing: "smooth", intensity: 1.2 } },
    {
      id: "quick",
      label: "Quick open",
      config: { duration: 500, easing: "ease-out", intensity: 0.8 },
    },
  ],
  "split-reveal": [
    {
      id: "balanced",
      label: "Balanced",
      config: { duration: 700, stagger: 80, easing: "smooth", intensity: 1.15 },
    },
    {
      id: "by-line",
      label: "Line split",
      config: { unit: "line", duration: 680, stagger: 120, intensity: 1 },
    },
  ],
  typewriter: [
    { id: "brisk", label: "Brisk typing", config: { duration: 80, stagger: 36 } },
    { id: "measured", label: "Measured", config: { duration: 120, stagger: 95 } },
    { id: "by-word", label: "Word cadence", config: { unit: "word", duration: 100, stagger: 140 } },
  ],
  "character-scramble": [
    { id: "quick", label: "Quick decode", config: { duration: 300, stagger: 18, intensity: 1 } },
    { id: "dense", label: "Dense symbols", config: { duration: 640, stagger: 40, intensity: 1.8 } },
  ],
  terminal: [
    { id: "shell", label: "Fast shell", config: { duration: 220, stagger: 95 } },
    { id: "by-line", label: "Line output", config: { unit: "line", duration: 360, stagger: 200 } },
  ],
  "rolling-letters": [
    {
      id: "crisp",
      label: "Crisp roll",
      config: { duration: 420, stagger: 24, easing: "spring", intensity: 1 },
    },
    {
      id: "by-word",
      label: "Word reel",
      config: { unit: "word", duration: 560, stagger: 85, easing: "smooth" },
    },
  ],
  decoder: [
    { id: "rapid", label: "Rapid", config: { duration: 420, stagger: 60 } },
    {
      id: "reverse",
      label: "Reverse scan",
      config: { duration: 760, stagger: 110, direction: "reverse" },
    },
  ],
  "slot-text": [
    {
      id: "quick",
      label: "Quick lock",
      config: { duration: 380, stagger: 20, easing: "ease-out", intensity: 0.9 },
    },
    {
      id: "spring",
      label: "Spring lock",
      config: { duration: 620, stagger: 40, easing: "spring", intensity: 1.25 },
    },
  ],
  wave: [
    {
      id: "gentle",
      label: "Gentle drift",
      config: { duration: 1600, stagger: 110, easing: "ease-in-out", intensity: 0.65, loop: true },
    },
    {
      id: "lively",
      label: "Lively",
      config: { duration: 820, stagger: 70, easing: "smooth", intensity: 1.5, loop: true },
    },
    {
      id: "single",
      label: "Single pass",
      config: { duration: 960, stagger: 90, loop: false, repeat: 1 },
    },
  ],
  "elastic-reveal": [
    { id: "subtle", label: "Subtle bounce", config: { duration: 560, intensity: 0.6 } },
    { id: "playful", label: "Playful", config: { duration: 920, intensity: 1.45 } },
    {
      id: "by-word",
      label: "Word bounce",
      config: { unit: "word", duration: 680, stagger: 65, intensity: 1 },
    },
  ],
  "floating-letters": [
    {
      id: "ambient",
      label: "Ambient",
      config: { duration: 1300, stagger: 24, easing: "ease-in-out", intensity: 0.8 },
    },
    {
      id: "buoyant",
      label: "Buoyant",
      config: { duration: 860, stagger: 22, easing: "elastic", intensity: 1.25 },
    },
  ],
  "magnetic-text": [
    {
      id: "pull",
      label: "Tight pull",
      config: { duration: 600, stagger: 45, easing: "spring", intensity: 1.2 },
    },
    {
      id: "calm",
      label: "Calm settle",
      config: { duration: 900, stagger: 80, easing: "smooth", intensity: 0.65 },
    },
  ],
  ripple: [
    {
      id: "soft",
      label: "Soft pulse",
      config: { duration: 760, stagger: 35, easing: "smooth", intensity: 0.7 },
    },
    {
      id: "loop",
      label: "Repeating pulse",
      config: { duration: 680, stagger: 28, easing: "ease-in-out", intensity: 1.2, loop: true },
    },
  ],
  pendulum: [
    {
      id: "gentle",
      label: "Gentle swing",
      config: { duration: 1200, easing: "ease-out", intensity: 0.6 },
    },
    {
      id: "dramatic",
      label: "Wide arc",
      config: { duration: 1050, easing: "elastic", intensity: 1.45 },
    },
  ],
  domino: [
    {
      id: "rapid",
      label: "Rapid chain",
      config: { duration: 320, stagger: 32, easing: "ease-out", intensity: 1 },
    },
    {
      id: "reverse",
      label: "Reverse fall",
      config: {
        duration: 480,
        stagger: 56,
        direction: "reverse",
        easing: "spring",
        intensity: 1.2,
      },
    },
  ],
  "chromatic-glitch": [
    { id: "micro", label: "Micro shift", config: { duration: 360, intensity: 0.55 } },
    { id: "heavy", label: "Heavy register", config: { duration: 700, intensity: 1.7 } },
  ],
  "digital-corruption": [
    { id: "brief", label: "Brief drop", config: { duration: 380, stagger: 30, intensity: 0.7 } },
    {
      id: "intense",
      label: "Heavy packets",
      config: { duration: 760, stagger: 65, intensity: 1.6 },
    },
  ],
  "liquid-warp": [
    {
      id: "fluid",
      label: "Fluid",
      config: { duration: 900, stagger: 28, easing: "smooth", intensity: 0.9 },
    },
    {
      id: "elastic",
      label: "Snap back",
      config: { duration: 660, stagger: 24, easing: "elastic", intensity: 1.3 },
    },
  ],
  stretch: [
    {
      id: "subtle",
      label: "Subtle pull",
      config: { duration: 540, easing: "smooth", intensity: 0.6 },
    },
    { id: "tall", label: "Tall snap", config: { duration: 780, easing: "spring", intensity: 1.5 } },
  ],
  "comic-glitch": [
    {
      id: "punchy",
      label: "Punchy",
      config: { duration: 420, easing: "ease-out", intensity: 1.1 },
    },
    {
      id: "offset",
      label: "Heavy offset",
      config: { duration: 740, direction: "reverse", intensity: 1.7 },
    },
  ],
  "signal-interference": [
    { id: "fine", label: "Fine scan", config: { duration: 620, easing: "linear", intensity: 0.7 } },
    {
      id: "loop",
      label: "Monitor loop",
      config: { duration: 1100, easing: "linear", intensity: 1.2, loop: true },
    },
  ],
  jitter: [
    { id: "tremor", label: "Micro tremor", config: { duration: 380, stagger: 28, intensity: 0.6 } },
    { id: "shake", label: "Strong shake", config: { duration: 660, stagger: 48, intensity: 1.65 } },
  ],
  "word-morph": [
    {
      id: "swift",
      label: "Swift swap",
      config: { duration: 520, easing: "ease-out", intensity: 0.8, fromText: "Start here." },
    },
    {
      id: "dissolve",
      label: "Soft dissolve",
      config: { duration: 1100, easing: "smooth", intensity: 1.4, fromText: "Dream it up." },
    },
  ],
  "letter-flip": [
    {
      id: "card",
      label: "Card flip",
      config: { duration: 540, stagger: 32, easing: "smooth", intensity: 1 },
    },
    {
      id: "by-word",
      label: "Word flip",
      config: { unit: "word", duration: 620, stagger: 90, easing: "spring" },
    },
  ],
  "perspective-rotate": [
    {
      id: "hinge",
      label: "Soft hinge",
      config: { duration: 840, easing: "smooth", intensity: 0.75 },
    },
    {
      id: "dramatic",
      label: "Deep turn",
      config: { duration: 1000, easing: "ease-out", intensity: 1.4 },
    },
  ],
  "text-scatter": [
    { id: "burst", label: "Wide burst", config: { duration: 880, stagger: 20, intensity: 1.5 } },
    {
      id: "gather",
      label: "Gentle gather",
      config: { duration: 620, stagger: 26, intensity: 0.65, direction: "reverse" },
    },
  ],
  "letter-assembly": [
    {
      id: "blueprint",
      label: "Blueprint",
      config: { duration: 760, stagger: 28, easing: "smooth", intensity: 1 },
    },
    {
      id: "brisk",
      label: "Brisk snap",
      config: { duration: 420, stagger: 16, easing: "spring", intensity: 0.85 },
    },
  ],
  "text-compression": [
    {
      id: "accordion",
      label: "Tight fold",
      config: { duration: 760, easing: "smooth", intensity: 1.35 },
    },
    {
      id: "by-word",
      label: "Word unfold",
      config: { unit: "word", duration: 560, stagger: 70, easing: "ease-out" },
    },
  ],
  "gradient-flow": [
    {
      id: "ambient",
      label: "Ambient loop",
      config: { duration: 2000, easing: "linear", intensity: 1, loop: true },
    },
    {
      id: "reverse",
      label: "Reverse sweep",
      config: { duration: 1100, direction: "reverse", easing: "ease-in-out", intensity: 1.25 },
    },
  ],
  shimmer: [
    {
      id: "glint",
      label: "Quiet glint",
      config: { duration: 680, easing: "smooth", intensity: 0.85 },
    },
    {
      id: "ambient",
      label: "Slow loop",
      config: { duration: 1600, easing: "linear", intensity: 1.15, loop: true },
    },
  ],
  tracking: [
    {
      id: "editorial",
      label: "Editorial",
      config: { duration: 1100, stagger: 20, easing: "smooth", intensity: 0.7 },
    },
    {
      id: "wide",
      label: "Wide breath",
      config: { duration: 860, stagger: 14, easing: "ease-out", intensity: 1.45 },
    },
  ],
  spotlight: [
    {
      id: "slow",
      label: "Slow scan",
      config: { duration: 1600, easing: "ease-in-out", intensity: 1, loop: true },
    },
    {
      id: "narrow",
      label: "Narrow beam",
      config: { duration: 920, easing: "smooth", intensity: 0.45 },
    },
  ],
  "ink-bleed": [
    {
      id: "soft",
      label: "Soft pool",
      config: { duration: 1000, easing: "smooth", intensity: 0.75 },
    },
    {
      id: "heavy",
      label: "Heavy ink",
      config: { duration: 1200, easing: "ease-out", intensity: 1.5 },
    },
  ],
  "color-sweep": [
    {
      id: "crisp",
      label: "Crisp pass",
      config: { duration: 640, easing: "ease-in-out", intensity: 1 },
    },
    {
      id: "reverse",
      label: "Reverse sweep",
      config: { duration: 980, direction: "reverse", easing: "smooth", intensity: 1.2 },
    },
  ],
}

export function getPresetsForEffect(id: string): readonly AnimationPreset[] {
  return animationPresets[id] ?? []
}
