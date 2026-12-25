export const cleaningExtras = {
  oven: { title: 'Чистка духовки', price: 800, maximumQuantity: 1 },
  windows: {
    maximumPricedQuantity: 20,
    standard: { title: 'Стандартная оконная створка', pricePerSash: 500, maxArea: 1.5 },
    large: { title: 'Увеличенная оконная створка', pricePerSash: 800, minAreaExclusive: 1.5, maxArea: 3 },
    panoramic: { title: 'Панорамные окна', pricePerSash: null },
    nonstandard: { title: 'Нестандартные окна', pricePerSash: null },
  },
} as const
