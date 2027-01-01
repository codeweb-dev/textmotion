"use client"

import { useState } from "react"
import { TextMotion, useTextMotion } from "@textmotion/react/effects/wave"
import CopiedExample from "./copied/blur-reveal/Example"
import "@textmotion/react/styles.css"

export const message = "Cafe\u0301 👩🏽‍💻\nمرحبا 🇵🇭"

export default function App() {
  const [status, setStatus] = useState("ready")
  const ref = useTextMotion()
  return (
    <main>
      <div id="package" data-status={status}>
        <TextMotion
          ref={ref}
          text={message}
          config={{ duration: 900, loop: false }}
          onStatus={setStatus}
        />
        <button type="button" onClick={() => ref.current?.replay()}>
          Play package
        </button>
        <button type="button" onClick={() => ref.current?.pause()}>
          Pause package
        </button>
        <button type="button" onClick={() => ref.current?.resume()}>
          Resume package
        </button>
        <button type="button" onClick={() => ref.current?.reset()}>
          Reset package
        </button>
      </div>
      <div id="copied">
        <CopiedExample />
      </div>
    </main>
  )
}
