import { useAsyncData } from '@/shared/composables/useAsyncData'
import { createGarageCar, fetchGarageCars } from '@backend/garage/garageCarService'

// The logged-in user's saved cars, stored in the database (not in the browser),
// and adding a new one. (Each car's own page handles editing and removing it.)
export function useGarage() {
  const { data: cars, loading, error } = useAsyncData(fetchGarageCars)

  async function addCar(car) {
    const saved = await createGarageCar(car)
    cars.value.unshift(saved)
  }

  return { cars, loading, error, addCar }
}
