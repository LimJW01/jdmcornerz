import { ref } from 'vue'

const STORAGE_KEY = 'jdmcornerz.garage'

// Declared outside the function so every page shares the same garage list.
const cars = ref(loadCars())

function loadCars() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

function saveCars() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cars.value))
}

// A "composable" is a reusable function holding some logic and data.
// This one manages the user's saved cars (stored in their own browser for now).
export function useGarage() {
  function addCar({ name, note }) {
    cars.value.push({ id: Date.now(), name, note })
    saveCars()
  }

  function removeCar(id) {
    cars.value = cars.value.filter((car) => car.id !== id)
    saveCars()
  }

  return { cars, addCar, removeCar }
}
