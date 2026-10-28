import { onMounted, ref } from 'vue'
import * as garageService from '@/services/garageService'

// Manages the logged-in user's saved cars, stored in the database (not in the browser).
export function useGarage() {
  const cars = ref([])
  const loading = ref(true)
  const error = ref(null)

  onMounted(async () => {
    try {
      cars.value = await garageService.fetchCars()
    } catch (err) {
      console.error(err)
      error.value = err
    } finally {
      loading.value = false
    }
  })

  async function addCar(car) {
    const saved = await garageService.addCar(car)
    cars.value.unshift(saved)
  }

  async function removeCar(id) {
    await garageService.removeCar(id)
    cars.value = cars.value.filter((car) => car.id !== id)
  }

  return { cars, loading, error, addCar, removeCar }
}
