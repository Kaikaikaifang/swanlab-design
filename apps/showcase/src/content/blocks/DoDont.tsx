import { Check, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** A do & don't pair: the wrong choice is the common misuse, the right one its fix. */
export function DoDont({ do: yes, dont: no }: { do: string; dont: string }) {
  return (
    <div className="my-6 grid gap-px overflow-hidden rounded-container border border-line-hairline bg-line-hairline md:grid-cols-2">
      <figure className="bg-layer-canvas p-4">
        <figcaption className="mb-2 flex items-center gap-2 text-callout font-semibold text-status-running-text">
          <Check className="size-4" aria-hidden /> Do
        </figcaption>
        <div className="prose-swanlab text-[15px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{yes}</ReactMarkdown>
        </div>
      </figure>
      <figure className="bg-layer-canvas p-4">
        <figcaption className="mb-2 flex items-center gap-2 text-callout font-semibold text-status-crashed-text">
          <X className="size-4" aria-hidden /> Don't
        </figcaption>
        <div className="prose-swanlab text-[15px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{no}</ReactMarkdown>
        </div>
      </figure>
    </div>
  )
}
