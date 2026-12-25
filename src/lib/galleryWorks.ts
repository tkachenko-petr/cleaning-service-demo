import kitchenBeforeThumbnail from '../assets/gallery/kitchen-before-400.webp'
import kitchenBeforeFull from '../assets/gallery/kitchen-before-1024.webp'
import kitchenAfterThumbnail from '../assets/gallery/kitchen-after-400.webp'
import kitchenAfterFull from '../assets/gallery/kitchen-after-1024.webp'
import bathroomBeforeThumbnail from '../assets/gallery/bathroom-before-400.webp'
import bathroomBeforeFull from '../assets/gallery/bathroom-before-1024.webp'
import bathroomAfterThumbnail from '../assets/gallery/bathroom-after-400.webp'
import bathroomAfterFull from '../assets/gallery/bathroom-after-1024.webp'
import livingRoomBeforeThumbnail from '../assets/gallery/living-room-before-400.webp'
import livingRoomBeforeFull from '../assets/gallery/living-room-before-1024.webp'
import livingRoomAfterThumbnail from '../assets/gallery/living-room-after-400.webp'
import livingRoomAfterFull from '../assets/gallery/living-room-after-1024.webp'
import renovationBeforeThumbnail from '../assets/gallery/renovation-before-400.webp'
import renovationBeforeFull from '../assets/gallery/renovation-before-1024.webp'
import renovationAfterThumbnail from '../assets/gallery/renovation-after-400.webp'
import renovationAfterFull from '../assets/gallery/renovation-after-1024.webp'
import windowsBeforeThumbnail from '../assets/gallery/windows-before-400.webp'
import windowsBeforeFull from '../assets/gallery/windows-before-1024.webp'
import windowsAfterThumbnail from '../assets/gallery/windows-after-400.webp'
import windowsAfterFull from '../assets/gallery/windows-after-1024.webp'
import roomBeforeThumbnail from '../assets/gallery/room-before-400.webp'
import roomBeforeFull from '../assets/gallery/room-before-1024.webp'
import roomAfterThumbnail from '../assets/gallery/room-after-400.webp'
import roomAfterFull from '../assets/gallery/room-after-1024.webp'

export type GalleryImage = {
  thumbnail: string
  full: string
  alt: string
}

export type GalleryWork = {
  id: string
  title: string
  before: GalleryImage
  after: GalleryImage
  isDemonstration: boolean
}

export const galleryWorks: readonly GalleryWork[] = [
  {
    id: 'kitchen',
    title: 'Генеральная уборка кухни',
    isDemonstration: true,
    before: {
      thumbnail: kitchenBeforeThumbnail,
      full: kitchenBeforeFull,
      alt: 'На плите и светлом фартуке видны следы готовки, на деревянной столешнице лежат кухонные принадлежности.',
    },
    after: {
      thumbnail: kitchenAfterThumbnail,
      full: kitchenAfterFull,
      alt: 'Та же плита и фартук очищены, деревянная столешница свободна.',
    },
  },
  {
    id: 'bathroom',
    title: 'Уборка ванной комнаты',
    isDemonstration: true,
    before: {
      thumbnail: bathroomBeforeThumbnail,
      full: bathroomBeforeFull,
      alt: 'На бирюзовой плитке заметны мыльные разводы, у белой раковины стоит флакон.',
    },
    after: {
      thumbnail: bathroomAfterThumbnail,
      full: bathroomAfterFull,
      alt: 'Разводы с бирюзовой плитки убраны, край раковины свободен.',
    },
  },
  {
    id: 'living-room',
    title: 'Поддерживающая уборка гостиной',
    isDemonstration: true,
    before: {
      thumbnail: livingRoomBeforeThumbnail,
      full: livingRoomBeforeFull,
      alt: 'На журнальном столике лежит раскрытый журнал, плед свисает с голубого дивана.',
    },
    after: {
      thumbnail: livingRoomAfterThumbnail,
      full: livingRoomAfterFull,
      alt: 'Журнальный столик освобождён, плед на том же диване сложен.',
    },
  },
  {
    id: 'renovation',
    title: 'Уборка после ремонта',
    isDemonstration: true,
    before: {
      thumbnail: renovationBeforeThumbnail,
      full: renovationBeforeFull,
      alt: 'В пустой комнате на деревянном полу и вдоль плинтуса видны строительная пыль и обрезки.',
    },
    after: {
      thumbnail: renovationAfterThumbnail,
      full: renovationAfterFull,
      alt: 'Деревянный пол и плинтус в той же комнате очищены от пыли и мусора.',
    },
  },
  {
    id: 'windows',
    title: 'Мытьё окон',
    isDemonstration: true,
    before: {
      thumbnail: windowsBeforeThumbnail,
      full: windowsBeforeFull,
      alt: 'На стекле двустворчатого окна видны разводы, на белом подоконнике — пыль.',
    },
    after: {
      thumbnail: windowsAfterThumbnail,
      full: windowsAfterFull,
      alt: 'На стекле нет разводов, а деревья и дома за окном видны чётче.',
    },
  },
  {
    id: 'room',
    title: 'Генеральная уборка комнаты',
    isDemonstration: true,
    before: {
      thumbnail: roomBeforeThumbnail,
      full: roomBeforeFull,
      alt: 'На синем покрывале лежат одежда и книга, на деревянном комоде стоят мелкие предметы.',
    },
    after: {
      thumbnail: roomAfterThumbnail,
      full: roomAfterFull,
      alt: 'Вещи убраны с расправленного покрывала, на деревянном комоде осталась только лампа.',
    },
  },
]
