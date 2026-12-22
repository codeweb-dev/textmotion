import { blurReveal } from "./effects/blur-reveal"
import { characterScramble } from "./effects/character-scramble"
import { chromaticGlitch } from "./effects/chromatic-glitch"
import { colorSweep } from "./effects/color-sweep"
import { comicGlitch } from "./effects/comic-glitch"
import { curtainReveal } from "./effects/curtain-reveal"
import { decoder } from "./effects/decoder"
import { digitalCorruption } from "./effects/digital-corruption"
import { domino } from "./effects/domino"
import { elasticReveal } from "./effects/elastic-reveal"
import { floatingLetters } from "./effects/floating-letters"
import { focusReveal } from "./effects/focus-reveal"
import { gradientFlow } from "./effects/gradient-flow"
import { inkBleed } from "./effects/ink-bleed"
import { inkReveal } from "./effects/ink-reveal"
import { jitter } from "./effects/jitter"
import { letterAssembly } from "./effects/letter-assembly"
import { letterFlip } from "./effects/letter-flip"
import { lineReveal } from "./effects/line-reveal"
import { liquidWarp } from "./effects/liquid-warp"
import { magneticText } from "./effects/magnetic-text"
import { maskReveal } from "./effects/mask-reveal"
import { pendulum } from "./effects/pendulum"
import { perspectiveRotate } from "./effects/perspective-rotate"
import { ripple } from "./effects/ripple"
import { rollingLetters } from "./effects/rolling-letters"
import { shimmer } from "./effects/shimmer"
import { signalInterference } from "./effects/signal-interference"
import { slotText } from "./effects/slot-text"
import { softReveal } from "./effects/soft-reveal"
import { splitReveal } from "./effects/split-reveal"
import { spotlight } from "./effects/spotlight"
import { stretch } from "./effects/stretch"
import { terminal } from "./effects/terminal"
import { textCompression } from "./effects/text-compression"
import { textScatter } from "./effects/text-scatter"
import { tracking } from "./effects/tracking"
import { typewriter } from "./effects/typewriter"
import { wave } from "./effects/wave"
import { wordMorph } from "./effects/word-morph"

import type { AnimationEffect } from "./types"

export const animationDefinitions: readonly AnimationEffect[] = [
  softReveal,
  blurReveal,
  maskReveal,
  curtainReveal,
  inkReveal,
  lineReveal,
  focusReveal,
  splitReveal,
  typewriter,
  characterScramble,
  terminal,
  rollingLetters,
  decoder,
  slotText,
  wave,
  elasticReveal,
  floatingLetters,
  magneticText,
  ripple,
  pendulum,
  domino,
  chromaticGlitch,
  digitalCorruption,
  liquidWarp,
  stretch,
  comicGlitch,
  signalInterference,
  jitter,
  wordMorph,
  letterFlip,
  perspectiveRotate,
  textScatter,
  letterAssembly,
  textCompression,
  gradientFlow,
  shimmer,
  tracking,
  spotlight,
  inkBleed,
  colorSweep,
]
