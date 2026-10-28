import { useAsyncData } from '@/composables/useAsyncData'
import { createGarageCar, deleteGarageCar, fetchGarageCars } from '@/services/garageService'

// The logged-in user's saved cars, stored in the database (not in the browser),
// plus the two things a user can do with them: add and remove.
export function useGarage() {
  const { data: cars, loading, error } = useAsyncData(fetchGarageCars)

  async function addCar(car) {
    const saved = await createGarageCar(car)
    cars.value.unshift(saved)
  }

  async function removeCar(id) {
    await deleteGarageCar(id)
    cars.value = cars.value.filter((car) => car.id !== id)
  }

  return { cars, loading, error, addCar, removeCar }
}
