import { describe, expect, it } from 'vitest'
import { customerReviews } from './customerReviews'

describe('данные отзывов', () => {
  it('использует уникальные непустые ID для карточек', () => {
    const ids = customerReviews.map(({ id }) => id)

    expect(ids.every((id) => id.trim().length > 0)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('маркирует учебные примеры и не связывает их с внешними источниками', () => {
    const examples = customerReviews.filter(({ isDemonstration }) => isDemonstration)

    expect(examples).toHaveLength(6)
    for (const [index, review] of examples.entries()) {
      expect(review.author).toBe(`Пример № ${index + 1}`)
      expect(review.source).toBeUndefined()
      expect(review.rating).toBeGreaterThanOrEqual(1)
      expect(review.rating).toBeLessThanOrEqual(5)
    }
  })
})
