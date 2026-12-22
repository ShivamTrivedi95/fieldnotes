import type { Lesson } from '../types'

export type ShareFormat = 'post' | 'thread' | 'article' | 'markdown'

export const SHARE_FORMATS: { id: ShareFormat; label: string; description: string }[] = [
  { id: 'post', label: 'Post', description: 'A short story for LinkedIn or a blog feed.' },
  { id: 'thread', label: 'Thread', description: 'Numbered posts, each one under 280 characters if it can be.' },
  { id: 'article', label: 'Article outline', description: 'Headings and notes to grow into a long read.' },
  { id: 'markdown', label: 'Markdown', description: 'The whole lesson, for your notes or a README.' },
]

const hashtags = (tags: string[]) => tags.map((t) => `#${t.replace(/[^\p{L}\p{N}]/gu, '')}`).join(' ')

function section(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join('\n\n')
}

export function buildShare(lesson: Lesson, format: ShareFormat): string {
  const { title, symptom, assumption, cause, fix, rule, code, tags } = lesson
  const t = title.trim() || 'Untitled lesson'

  switch (format) {
    case 'post':
      return section(
        symptom.trim() || t,
        assumption.trim() && `Why it looked right: ${assumption.trim()}`,
        cause.trim() && `What was really going on: ${cause.trim()}`,
        fix.trim() && `The fix: ${fix.trim()}`,
        rule.trim() && `The rule I keep now:\n${rule.trim()}`,
        tags.length > 0 && hashtags(tags),
      )

    case 'thread': {
      const posts = [
        symptom.trim() || t,
        assumption.trim() && `Why it looked right: ${assumption.trim()}`,
        cause.trim() && `The real cause: ${cause.trim()}`,
        fix.trim() && `The fix: ${fix.trim()}`,
        rule.trim() && `The rule: ${rule.trim()}`,
      ].filter((p): p is string => Boolean(p))
      return posts.map((p, i) => `${i + 1}/ ${p}`).join('\n\n')
    }

    case 'article':
      return section(
        `# ${t}`,
        `## What happened\n${symptom.trim() || '…'}`,
        `## Why it looked right\n${assumption.trim() || '…'}`,
        `## Where it actually broke\n${cause.trim() || '…'}\n\n[Diagram: the sequence of events that leads to the bug]`,
        `## The fix\n${fix.trim() || '…'}${code.trim() ? `\n\n\`\`\`\n${code.trim()}\n\`\`\`` : ''}`,
        `## When not to do this\n[Trade-offs and edge cases]`,
        `## The rule\n> ${rule.trim() || '…'}`,
      )

    case 'markdown':
      return section(
        `# ${t}`,
        tags.length > 0 && `Tags: ${tags.join(', ')}`,
        symptom.trim() && `**What happened.** ${symptom.trim()}`,
        assumption.trim() && `**Why it looked right.** ${assumption.trim()}`,
        cause.trim() && `**Root cause.** ${cause.trim()}`,
        fix.trim() && `**Fix.** ${fix.trim()}`,
        code.trim() && `\`\`\`\n${code.trim()}\n\`\`\``,
        rule.trim() && `> **Rule:** ${rule.trim()}`,
      )
  }
}

/** For threads: the length of each numbered post, so the dialog can flag long ones. */
export function threadPostLengths(text: string): number[] {
  return text.split(/\n\n(?=\d+\/ )/).map((p) => p.length)
}
