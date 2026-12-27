import { t, translatable } from '@/shared/composables/useLanguage'
// Malaysia's 13 states and 3 federal territories, grouped by region (A to Z inside each).
export const MALAYSIAN_STATE_OPTIONS = [
  {
    get group() {
      return t('Central')
    },
    options: [translatable('Kuala Lumpur'), translatable('Putrajaya'), translatable('Selangor')],
  },
  {
    get group() {
      return t('Northern')
    },
    options: [
      translatable('Kedah'),
      translatable('Penang'),
      translatable('Perak'),
      translatable('Perlis'),
    ],
  },
  {
    get group() {
      return t('Southern')
    },
    options: [translatable('Johor'), translatable('Melaka'), translatable('Negeri Sembilan')],
  },
  {
    get group() {
      return t('East Coast')
    },
    options: [translatable('Kelantan'), translatable('Pahang'), translatable('Terengganu')],
  },
  {
    get group() {
      return t('East Malaysia (Borneo)')
    },
    options: [translatable('Labuan'), translatable('Sabah'), translatable('Sarawak')],
  },
]
