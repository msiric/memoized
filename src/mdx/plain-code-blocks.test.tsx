import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { MDXClient } from 'next-mdx-remote-client'
import { serialize } from 'next-mdx-remote-client/serialize'
import { describe, expect, it } from 'vitest'
import { Code, Pre } from '@/components/Code'
import { rehypePlugins } from './rehype.mjs'

// The real compile step and the real components: a fence's text must reach the
// reader exactly as written, whether or not the fence names a language.
const SOURCE = [
  '120ms | <script>$RC("B:0", "S:0")</script>',
  'cross-origin (via <form> POST)',
  '<type>(<scope>): a < b && c &lt; d',
].join('\n')

async function page(lang: string) {
  const compiled = await serialize({
    source: `\`\`\`${lang}\n${SOURCE}\n\`\`\`\n`,
    options: { mdxOptions: { rehypePlugins: rehypePlugins as never } },
  })
  if ('error' in compiled) throw compiled.error
  return <MDXClient {...compiled} components={{ pre: Pre as never, code: Code }} />
}

describe('code fences print their source', () => {
  it.each(['', 'text', 'html', 'js'])('fence language "%s"', async (lang) => {
    const element = await page(lang)
    const { container } = render(element)
    expect(container.querySelector('pre code')?.textContent?.trimEnd()).toBe(SOURCE)
    expect(container.querySelectorAll('script, form')).toHaveLength(0)
    expect(renderToString(element)).not.toMatch(/<script|<form/)
  })

  it('still highlights a fence that names a language', async () => {
    const { container } = render(await page('js'))
    expect(container.querySelector('pre code span[style*="color"]')).not.toBeNull()
  })
})
