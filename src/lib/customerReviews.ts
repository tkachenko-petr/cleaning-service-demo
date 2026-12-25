import type { cleaningServices } from './cleaningServices'

type ReviewService = (typeof cleaningServices)[number]['title'] | 'Мытьё окон'

export type CustomerReview = {
  id: string
  author: string
  service: ReviewService
  text: string
  rating?: 1 | 2 | 3 | 4 | 5
} & (
  | { isDemonstration: true; source?: never }
  | { isDemonstration: false; source?: { label: string; href: `https://${string}` } }
)

export const customerReviews: readonly CustomerReview[] = [
  {
    id: 'demo-1',
    author: 'Пример № 1',
    service: 'Генеральная уборка',
    text: 'Особенно понравилась кухня после уборки. На фартуке больше не было следов готовки, а столешница снова выглядела аккуратно.',
    rating: 5,
    isDemonstration: true,
  },
  {
    id: 'demo-2',
    author: 'Пример № 2',
    service: 'Поддерживающая уборка',
    text: 'Дома стало свежо. Понравилось, что на полках убрали пыль, а вещи остались на привычных местах.',
    rating: 5,
    isDemonstration: true,
  },
  {
    id: 'demo-3',
    author: 'Пример № 3',
    service: 'Уборка после ремонта',
    text: 'После ремонта больше всего беспокоила мелкая пыль. После уборки пол и подоконники были чистыми, и можно было заносить вещи.',
    rating: 5,
    isDemonstration: true,
  },
  {
    id: 'demo-4',
    author: 'Пример № 4',
    service: 'Мытьё окон',
    text: 'На стёклах больше нет разводов. В следующий раз заранее попрошу уделить больше внимания оконным рамам.',
    rating: 4,
    isDemonstration: true,
  },
  {
    id: 'demo-5',
    author: 'Пример № 5',
    service: 'Генеральная уборка',
    text: 'Заметнее всего результат в ванной. Раковина и плитка выглядят чистыми, а на зеркале не осталось следов капель.',
    rating: 5,
    isDemonstration: true,
  },
  {
    id: 'demo-6',
    author: 'Пример № 6',
    service: 'Поддерживающая уборка',
    text: 'После уборки в прихожей стало опрятнее. Понравилось, что протёрли пол под обувницей и убрали пыль с открытых полок.',
    rating: 4,
    isDemonstration: true,
  },
]
