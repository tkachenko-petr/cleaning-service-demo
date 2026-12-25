export const siteNavigation = [
  { id: 'advantages', title: 'Преимущества' },
  { id: 'services', title: 'Услуги' },
  { id: 'calculator', title: 'Калькулятор' },
  { id: 'works', title: 'Наши работы' },
  { id: 'reviews', title: 'Отзывы' },
  { id: 'contacts', title: 'Контакты' },
] as const

export type PublicPage = 'home' | 'legal'

export function homeSectionHref(page: PublicPage, section: 'top' | typeof siteNavigation[number]['id']) {
  return (page === 'home' ? '#' : import.meta.env.BASE_URL + '#') + section
}

export function homeHref(page: PublicPage) {
  return page === 'home' ? '#top' : import.meta.env.BASE_URL
}
