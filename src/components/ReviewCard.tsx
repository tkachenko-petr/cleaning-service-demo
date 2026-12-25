import type { CustomerReview } from '../lib/customerReviews'
import { Card } from './Card'

const starPositions = [1, 2, 3, 4, 5] as const

function ReviewRating({ rating }: { rating: NonNullable<CustomerReview['rating']> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="flex gap-0.5 text-accent" aria-hidden="true">
        {starPositions.map((position) => (
          <svg key={position} className="size-4" viewBox="0 0 24 24" focusable="false" fill={position <= rating ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
            <path d="m12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9L12 3Z" />
          </svg>
        ))}
      </span>
      <p className="text-sm font-semibold tabular-nums text-heading">
        <span className="sr-only">Оценка </span>{rating} из 5
      </p>
    </div>
  )
}

export function ReviewCard({ review }: { review: CustomerReview }) {
  const { author, service, text, rating, source, isDemonstration } = review

  return (
    <Card className="flex h-full min-w-0 flex-col gap-4 wrap-anywhere">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent" aria-hidden="true">
          <svg className="size-5" viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
          </svg>
        </span>
        <div className="min-w-0">
          <h3 className="text-base leading-snug">{author}</h3>
          <p className="mt-1 text-sm">{service}</p>
        </div>
      </div>

      {rating !== undefined && <ReviewRating rating={rating} />}
      <blockquote>
        <p>«{text}»</p>
      </blockquote>

      {isDemonstration ? (
        <p className="mt-auto border-t border-card-border pt-3 text-sm font-medium">
          Демонстрационный отзыв
        </p>
      ) : source && (
        <a href={source.href} className="mt-auto w-fit text-sm font-semibold text-accent underline underline-offset-4 hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading">
          {source.label}
        </a>
      )}
    </Card>
  )
}
