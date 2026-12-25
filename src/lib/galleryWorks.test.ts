import { describe, expect, it } from 'vitest'
import { galleryWorks } from './galleryWorks'

describe('данные галереи работ', () => {
  it('использует уникальные идентификаторы работ для списка и переключения пары', () => {
    const ids = galleryWorks.map(({ id }) => id)

    expect(ids.every((id) => id.trim())).toBe(true)
    expect(new Set(ids).size).toBe(galleryWorks.length)
  })

  it('задаёт два отличающихся описания и отдельные файлы для каждой пары и размера', () => {
    for (const { before, after } of galleryWorks) {
      expect(before.alt.trim()).not.toBe('')
      expect(after.alt.trim()).not.toBe('')
      expect(before.alt).not.toBe(after.alt)
      expect(new Set([before.thumbnail, before.full, after.thumbnail, after.full]).size).toBe(4)
    }
  })
})
