import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import changelog from '../../../../../design/showcase/changelog.md?raw'

/** The latest entries of the hand-kept changelog (design/showcase/changelog.md). */
export function ChangelogBlock({ count = 5 }: { count?: number }) {
  const entries = changelog.split('\n').filter(line => line.startsWith('- ')).slice(0, count)
  return (
    <ul className="flex flex-col divide-y divide-line-hairline">
      {entries.map((entry, index) => (
        <li key={index} className="py-2 text-body text-foreground">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ExternalLink }}>{entry.slice(2)}</ReactMarkdown>
        </li>
      ))}
    </ul>
  )
}

function ExternalLink({ href, children }: { href?: string; children?: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-foreground-link hover:underline">
      {children}
    </a>
  )
}
