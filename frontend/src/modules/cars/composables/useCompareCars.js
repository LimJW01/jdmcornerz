import { showToast } from '@/shared/composables/useToast'
import { storedRef } from '@/shared/utils/storedRef'

// The cars someone ticked "Compare" on, remembered on this device (no account needed).
//   const { comparedIds, isCompared, toggleCompared } = useCompareCars()

export const MAX_COMPARED_CARS = 4

const comparedIds = storedRef('compared-cars', [])

export function useCompareCars() {
  const isCompared = (id) => comparedIds.value.includes(id)

  function toggleCompared(id) {
    if (isCompared(id)) {
      comparedIds.value = comparedIds.value.filter((comparedId) => comparedId !== id)
    } else if (comparedIds.value.length < MAX_COMPARED_CARS) {
      comparedIds.value = [...comparedIds.value, id]
    } else {
      showToast(`You can compare up to ${MAX_COMPARED_CARS} cars. Untick one first.`, 'error')
    }
  }

  return { comparedIds, isCompared, toggleCompared }
}
