import { describe, expect, it } from 'vitest'
import { findPrivateWords, redact, segment } from '../src/lib/redact'

describe('private words', () => {
  it('blacks out every appearance, whatever the case', () => {
    expect(redact('Acme, ACME and acme.', ['Acme'])).toBe('████, ████ and ████.')
  })

  it('takes the longest match, so no part of a longer name is left behind', () => {
    for (const words of [['Acme', 'Acme Cloud'], ['Acme Cloud', 'Acme']]) expect(redact('Acme Cloud and Acme', words)).toBe('██████████ and ████')
  })

  it('finds names inside addresses, links and identifiers', () => {
    expect(redact('sam@acme.com', ['Acme'])).toBe('sam@████.com')
    expect(redact('https://acme.dev/x', ['Acme'])).toBe('https://████.dev/x')
    expect(redact('acme_id, (Acme) Acme’s', ['Acme'])).toBe('████_id, (████) ████’s')
  })

  it('matches whole words in any script', () => {
    expect(redact('Acmeville', ['Acme'])).toBe('Acmeville')
    expect(redact('Zoë met Zoëlle', ['Zoë'])).toBe('███ met Zoëlle')
    expect(redact('Шива и Шивам', ['Шива'])).toBe('████ и Шивам')
    expect(redact('شركة أكمي', ['أكمي'])).toBe('شركة ████')
  })

  it('treats symbols in a private word as plain text', () => {
    expect(redact('Uses C++ and a.b, not axb', ['C++', 'a.b'])).toBe('Uses ███ and ███, not axb')
    expect(redact('(x|y) z', ['(x|y)'])).toBe('█████ z')
  })

  it('ignores empty words instead of blacking out everything', () => {
    expect(redact('Nothing private', ['', '   '])).toBe('Nothing private')
    expect(redact('Acme', ['  Acme  '])).toBe('████')
  })

  it('counts each word once, with how often it appears', () => {
    expect(findPrivateWords('Acme acme Bolt', ['Acme', 'Bolt', 'Nope'])).toEqual([{ word: 'Acme', count: 2 }, { word: 'Bolt', count: 1 }])
  })

  it('shows the same words in the preview that it removes from the copy', () => {
    const text = 'Acme lost data.\nAcme Cloud did not.'
    const words = ['Acme', 'Acme Cloud']
    const parts = segment(text, words)
    expect(parts.map((p) => p.text).join('')).toBe(text)
    expect(parts.map((p) => (p.privateWord ? '█'.repeat(p.text.length) : p.text)).join('')).toBe(redact(text, words))
    expect(findPrivateWords(redact(text, words), words)).toEqual([])
  })

  // The documented limit. If this ever changes, change the README too.
  it('does not catch misspellings or names joined to other words', () => {
    expect(redact('AcmeCorp and Acmee', ['Acme'])).toBe('AcmeCorp and Acmee')
  })
})
