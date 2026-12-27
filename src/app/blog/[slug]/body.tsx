import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import s from '../blog.module.css'

/** Strips the leading H1, shown above the text, and the sign-off. */
export const processContent = (raw: string) => raw.replace(/^\s*#\s+.+\n\n?/, '').replace(/\n+[—-]\s*Melvin\s*$/, '').trimEnd()

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
type Node = { value?: string; children?: unknown[] }
/** The words in a heading, whatever is bold or code inside it, so its id matches the contents list. */
const words = (n: Node): string => n.value ?? (n.children ?? []).map(c => words(c as Node)).join('')

/** Section headings for the contents list. Lines inside code blocks do not count. */
export const headings = (raw: string) => [...raw.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^##\s+(.+)$/gm)].map(m => { const text = m[1].replace(/[*_`]/g, '').trim(); return { id: slug(text), text } })

export default function Body({ content }: { content: string }) {
  return (
    <div className={s.body}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        h1: () => null,
        h2: ({ node, children }) => <h2 id={node ? slug(words(node as Node)) : undefined}>{children}</h2>,
        a: ({ href, children }) => <a href={href} {...(href?.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>{children}</a>,
        table: ({ children }) => <div className={s.sheet} tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
        pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
      }}>{content}</ReactMarkdown>
    </div>
  )
}
