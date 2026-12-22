"use client"

import { type CSSProperties, useEffect, useId, useRef, useState } from "react"
import {
  Bold,
  CircleHelp,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react"
import { ResponsiveGrid, Section } from "@/components/layout"
import { Button, IconButton } from "@/components/ui/button"
import { fieldClass, Input, Label, SearchField } from "@/components/ui/fields"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/overlays"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
} from "@/components/ui/selection"
import { AnimationPreview, Badge, CodeBlock, ControlGroup } from "@/components/ui/specimens"

const initialText = "Words in motion."
const initialDuration = 240
const snippet = `<AnimationPreview>
  <p>Words in motion.</p>
</AnimationPreview>`

function useReviewSounds() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => () => audio.current?.pause(), [])

  function play(cue: "click" | "pop") {
    if (!enabled) return
    audio.current?.pause()
    const next = new Audio(`/sounds/${cue}.wav`)
    audio.current = next
    void next.play().catch(() => {
      if (audio.current === next) setEnabled(false)
    })
  }

  function setSound(pressed: boolean) {
    audio.current?.pause()
    audio.current = null
    setEnabled(pressed)
  }

  return { enabled, play, setSound }
}

export function InteractiveSpecimens() {
  const { enabled, play, setSound } = useReviewSounds()
  const [text, setText] = useState(initialText)
  const [duration, setDuration] = useState(initialDuration)
  const [take, setTake] = useState(0)
  const [emphasis, setEmphasis] = useState(false)
  const [query, setQuery] = useState("")
  const durationLabel = useId()
  const badges = ["Reveal", "Typing", "Motion"].filter((label) =>
    label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <TooltipProvider delayDuration={300}>
      <Section id="components" title="Components">
        <ResponsiveGrid>
          <ControlGroup legend="Buttons and toggles">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => play("click")}>Primary</Button>
              <Button variant="outline" onClick={() => play("click")}>
                Outline
              </Button>
              <Button disabled>Disabled</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Toggle
                aria-label="Bold preview text"
                pressed={emphasis}
                onPressedChange={(pressed) => {
                  setEmphasis(pressed)
                  play("click")
                }}
              >
                <Bold aria-hidden="true" />
                Bold
              </Toggle>
              <Toggle aria-label="Sound" pressed={enabled} onPressedChange={setSound}>
                {enabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
                Sound <span aria-hidden="true">{enabled ? "on" : "off"}</span>
              </Toggle>
            </div>
          </ControlGroup>

          <ControlGroup legend="Overlays">
            <div className="flex flex-wrap items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton aria-label="Keyboard help">
                    <CircleHelp aria-hidden="true" />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent>Use Tab to move between controls.</TooltipContent>
              </Tooltip>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" onClick={() => play("pop")}>
                    <SlidersHorizontal aria-hidden="true" />
                    Popover
                  </Button>
                </PopoverTrigger>
                <PopoverContent aria-label="Preview settings" className="grid gap-2">
                  <p>Adjust timing in the preview controls.</p>
                  <PopoverClose asChild>
                    <Button variant="ghost" className="justify-self-start">
                      Close
                    </Button>
                  </PopoverClose>
                </PopoverContent>
              </Popover>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={() => play("pop")}>
                    Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle className="pr-12">Preview dialog</DialogTitle>
                  <DialogDescription className="mt-2 text-secondary">
                    Press Escape or use either close control to return to the trigger.
                  </DialogDescription>
                  <DialogClose asChild>
                    <Button className="mt-5">Done</Button>
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </div>
            <p className="text-secondary">
              Try Tab, Enter, and Escape to review focus and dismissal.
            </p>
          </ControlGroup>

          <ControlGroup legend="Search and badges">
            <div className="grid gap-2">
              <Label htmlFor="specimen-search">Filter badges</Label>
              <SearchField
                id="specimen-search"
                placeholder="Search categories"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div role="status" className="flex min-h-7 flex-wrap items-start gap-2">
              {badges.length ? (
                badges.map((label) => <Badge key={label}>{label}</Badge>)
              ) : (
                <p className="text-secondary">No matching categories.</p>
              )}
            </div>
          </ControlGroup>

          <ControlGroup legend="Field states">
            <div className="grid gap-2">
              <Label htmlFor="specimen-invalid">Example of an invalid field</Label>
              <Input
                id="specimen-invalid"
                placeholder="Enter a name"
                aria-invalid="true"
                aria-describedby="specimen-error"
                readOnly
              />
              <p id="specimen-error" className="text-secondary">
                A name is required.
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="specimen-disabled">Disabled field</Label>
              <Input id="specimen-disabled" defaultValue="Unavailable" disabled />
            </div>
          </ControlGroup>
        </ResponsiveGrid>
      </Section>

      <Section id="preview" title="Preview and code">
        <Tabs defaultValue="preview" className="grid gap-4">
          <TabsList aria-label="View" className="justify-self-start">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <TabsContent value="preview" className="grid gap-4">
            <AnimationPreview role="region" aria-label="Text animation preview">
              <p
                key={take}
                className={`text-3xl leading-tight tracking-tight ${emphasis ? "font-semibold" : "font-medium"} ${take > 0 ? "specimen-motion" : ""}`}
                style={{ "--specimen-duration": `${duration}ms` } as CSSProperties}
              >
                {text || initialText}
              </p>
            </AnimationPreview>
            <ControlGroup legend="Playback controls">
              <ResponsiveGrid>
                <div className="grid content-start gap-2">
                  <Label htmlFor="specimen-text">Preview text</Label>
                  <textarea
                    id="specimen-text"
                    rows={2}
                    value={text}
                    className={`${fieldClass} resize-y py-2`}
                    onChange={(event) => setText(event.target.value)}
                  />
                </div>
                <div className="grid content-start gap-2">
                  <Label htmlFor="specimen-weight">Weight</Label>
                  <Select
                    value={emphasis ? "semibold" : "medium"}
                    onValueChange={(value) => {
                      setEmphasis(value === "semibold")
                      play("click")
                    }}
                  >
                    <SelectTrigger id="specimen-weight">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="semibold">Semibold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </ResponsiveGrid>
              <div className="grid gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span id={durationLabel} className="font-semibold">
                    Duration
                  </span>
                  <span className="specimen-label text-secondary" aria-hidden="true">
                    {duration} ms
                  </span>
                </div>
                <Slider
                  aria-labelledby={durationLabel}
                  valueText={(value) => `${value} milliseconds`}
                  min={120}
                  max={600}
                  step={20}
                  value={[duration]}
                  onValueChange={([value = initialDuration]) => setDuration(value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  onClick={() => {
                    setTake((value) => value + 1)
                    play("click")
                  }}
                >
                  <Play aria-hidden="true" />
                  Replay
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setTake(0)
                    setText(initialText)
                    setDuration(initialDuration)
                    setEmphasis(false)
                    play("click")
                  }}
                >
                  <RotateCcw aria-hidden="true" />
                  Reset
                </Button>
              </div>
            </ControlGroup>
          </TabsContent>
          <TabsContent value="code">
            <CodeBlock label="React example" code={snippet} />
          </TabsContent>
        </Tabs>
      </Section>
    </TooltipProvider>
  )
}
