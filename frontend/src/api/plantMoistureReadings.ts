
import { request } from './client'

export type PlantMoistureReading = {
  id: number
  plant_id: number
  moisture: number
  recorded_at: string
  created_at: string
}

export const listPlantMoistureReadings = (plantId: number) => {
  const params = new URLSearchParams({
    plant_id: String(plantId),
    limit: '1000',
  })

  return request<PlantMoistureReading[]>(
    `/plant-moisture-readings?${params}`,
  )
}
