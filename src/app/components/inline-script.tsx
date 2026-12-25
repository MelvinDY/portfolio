/** Runs while the HTML is being parsed, before React loads. From the Next.js guide
    on preventing flash before hydration: the client type stops React warning about it. */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
