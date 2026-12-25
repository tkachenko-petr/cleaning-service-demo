import { customerReviews } from '../lib/customerReviews'
import { ReviewCard } from './ReviewCard'

export function Reviews() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      tabIndex={-1}
      className="border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12"
    >
      <h2 id="reviews-heading" className="text-balance">Отзывы клиентов</h2>
      {customerReviews.some(({ isDemonstration }) => isDemonstration) && (
        <p className="mt-4 max-w-prose rounded-xl bg-accent-soft px-4 py-2.5 text-heading">
          <strong>Учебная демонстрация.</strong> Представленные отзывы вымышлены и используются для показа интерфейса.
        </p>
      )}

      <ul role="list" className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {customerReviews.map((review) => (
          <li key={review.id} className="min-w-0">
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
    </section>
  )
}
