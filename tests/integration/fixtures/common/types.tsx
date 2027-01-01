import { normalizeBezier, segmentText, type AnimationId } from "@textmotion/core"
import { TextMotion } from "@textmotion/react"
import { TextMotion as Morph, type Config } from "@textmotion/react/effects/word-morph"
import { TextMotion as Wave } from "@textmotion/react/effects/wave"
import { TextMotion as Copied } from "./copied/blur-reveal/blur-reveal.mjs"

const effect: AnimationId = "word-morph"
const config: Config = {
  fromText: "Before",
  duration: 550,
  customBezier: normalizeBezier([0, 1, 1, 0]),
}

void (<TextMotion effect={effect} text="After" config={config} />)
void (<Morph text="After" config={config} />)
void (<Wave text="Wave" config={{ unit: "word", stagger: 70 }} />)
void (<Copied text="Copied" config={{ unit: "line" }} />)
void (<Wave text="Completion" config={{/* wave options */}} />)
void (<Morph text="Completion" config={{/* morph options */}} />)
void segmentText("Unicode 👩🏽‍💻", "character")

// @ts-expect-error Wave has no starting-text prop.
void (<Wave text="Wave" config={{ fromText: "Before" }} />)
// @ts-expect-error Dynamic selection narrows the supported configuration.
void (<TextMotion effect="ink-reveal" text="Ink" config={{ unit: "character" }} />)
// @ts-expect-error Copied files retain effect-specific types.
void (<Copied text="Copied" config={{ phase: "exit" }} />)
// @ts-expect-error Effect IDs form a closed set.
void (<TextMotion effect="missing" text="Missing" />)
