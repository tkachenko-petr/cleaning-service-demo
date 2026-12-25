type CleaningService = {
  id: string
  title: string
  description: string
  pricePerSquareMeter: number
  minimumPrice: number
}

export const cleaningServices = [
  {
    id: 'maintenance',
    title: 'Поддерживающая уборка',
    description: 'Регулярная уборка для поддержания порядка в квартире.',
    pricePerSquareMeter: 110,
    minimumPrice: 3500,
  },
  {
    id: 'general',
    title: 'Генеральная уборка',
    description: 'Уборка для более тщательного ухода за квартирой.',
    pricePerSquareMeter: 220,
    minimumPrice: 6000,
  },
  {
    id: 'post-renovation',
    title: 'Уборка после ремонта',
    description: 'Уборка квартиры после завершения ремонтных работ.',
    pricePerSquareMeter: 260,
    minimumPrice: 7500,
  },
] as const satisfies readonly CleaningService[]
