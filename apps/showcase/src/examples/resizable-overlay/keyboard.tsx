import { useId, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ResizableOverlay, type ResizableOverlayHandle } from '@swanlab/ui'
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@botiverse/raft-ui'

const LIMITS = { minWidth: 240, minHeight: 160, maxWidth: 520, maxHeight: 360, snapGrid: 20 }

/**
 * The no-drag way to resize (WCAG 2.2 Dragging Movements): a visible button opens one field
 * per dimension. Confirm applies the overlay's own snap and bounds, exactly like a finished
 * drag; cancel keeps the size; focus returns to the button that opened the dialog.
 */
export default function ResizableOverlayKeyboard() {
  const overlay = useRef<ResizableOverlayHandle>(null)
  const widthInput = useRef<HTMLInputElement>(null)
  const [size, setSize] = useState({ width: 320, height: 220 })
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ width: '320', height: '220' })
  const formId = useId()
  const widthId = useId()
  const heightId = useId()

  const width = Number(draft.width)
  const height = Number(draft.height)
  const widthValid = draft.width.trim() !== '' && Number.isFinite(width)
  const heightValid = draft.height.trim() !== '' && Number.isFinite(height)

  const change = (key: 'width' | 'height') => (event: ChangeEvent<HTMLInputElement>) =>
    setDraft(current => ({ ...current, [key]: event.target.value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!widthValid || !heightValid) return
    const next = overlay.current?.resize(width, height)
    if (next) setSize(next)
    setOpen(false)
  }

  return (
    <div className="w-full max-w-[560px] p-2">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="font-mono text-mono-meta text-foreground-muted" aria-live="polite">
          当前 {size.width} × {size.height}
        </span>
        <Dialog
          open={open}
          onOpenChange={(next) => {
            // Every opening starts from the size the card has now.
            if (next) {
              const current = overlay.current?.getSize() ?? size
              setDraft({ width: String(current.width), height: String(current.height) })
            }
            setOpen(next)
          }}
        >
          <DialogTrigger render={<Button variant="outline" size="md" />}>设置尺寸…</DialogTrigger>
          <DialogContent initialFocus={widthInput}>
            <DialogHeader>
              <DialogTitle>设置卡片尺寸</DialogTitle>
              <DialogClose />
            </DialogHeader>
            <DialogBody>
              {/* noValidate: a value off the grid (337) is something the overlay snaps, not an error. */}
              <form id={formId} noValidate onSubmit={submit} className="grid gap-5">
                <p className="m-0 text-sm/5 text-foreground/60">
                  按 20px 网格吸附，范围 240×160 到 520×360；方向键每次调整 20。
                </p>
                <Field>
                  <FieldLabel htmlFor={widthId}>宽度</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={widthId}
                      ref={widthInput}
                      type="number"
                      inputMode="numeric"
                      step={LIMITS.snapGrid}
                      min={LIMITS.minWidth}
                      max={LIMITS.maxWidth}
                      value={draft.width}
                      onChange={change('width')}
                      data-invalid={!widthValid}
                    />
                    <InputGroupAddon align="inline-end">px</InputGroupAddon>
                  </InputGroup>
                </Field>
                <Field>
                  <FieldLabel htmlFor={heightId}>高度</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={heightId}
                      type="number"
                      inputMode="numeric"
                      step={LIMITS.snapGrid}
                      min={LIMITS.minHeight}
                      max={LIMITS.maxHeight}
                      value={draft.height}
                      onChange={change('height')}
                      data-invalid={!heightValid}
                    />
                    <InputGroupAddon align="inline-end">px</InputGroupAddon>
                  </InputGroup>
                </Field>
              </form>
            </DialogBody>
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" size="lg" />}>取消</DialogClose>
              <Button type="submit" form={formId} variant="primary" size="lg" disabled={!widthValid || !heightValid}>
                应用
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ResizableOverlay
        ref={overlay}
        width={320}
        height={220}
        {...LIMITS}
        onResize={(width, height) => setSize({ width, height })}
      >
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-container border border-dashed border-line-seam bg-layer-card">
          <span className="font-mono text-[20px] text-foreground">{size.width} × {size.height}</span>
          <span className="px-4 text-center text-caption text-foreground-muted">拖右下角，或点「设置尺寸…」用键盘输入</span>
        </div>
      </ResizableOverlay>
    </div>
  )
}
