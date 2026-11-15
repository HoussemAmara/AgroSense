import { request } from './client'
import type { Garden } from './gardens'

export type Species = {
  id: number
  common_name: string
  scientific_name: string | null
  watering_category: string | null
  sunlight: string[] | null
  image_url: string | null
  moisture_min_pct: number | null
  moisture_max_pct: number | null
  moisture_source: string
}

export type Plant = {
  id: number
  garden_id: number
  nickname: string
  planted_on: string | null
  notes: string | null
  species: Species | null
  moisture_min_override: number | null
  moisture_max_override: number | null
  target_moisture_min: number | null
  target_moisture_max: number | null
  created_at: string
}

export type PlantInput = {
  nickname: string
  species_id: number | null
  planted_on: string | null
  notes: string | null
  moisture_min_override: number | null
  moisture_max_override: number | null
}

export const getGarden = (id: number) => request<Garden>(`/gardens/${id}`)

export const listPlants = (gardenId: number) =>
  request<Plant[]>(`/gardens/${gardenId}/plants`)

export const createPlant = (gardenId: number, data: PlantInput) =>
  request<Plant>(`/gardens/${gardenId}/plants`, {
    method: 'POST',
    body: JSON.stringify(data),
  })

export const updatePlant = (id: number, data: PlantInput) =>
  request<Plant>(`/plants/${id}`, { method: 'PATCH', body: JSON.stringify(data) })

export const deletePlant = (id: number) =>
  request<void>(`/plants/${id}`, { method: 'DELETE' })

export const listSpecies = (q = '', limit = 50) => {
  const params = new URLSearchParams({ limit: String(limit) })
  if (q.trim()) params.set('q', q.trim())
  return request<Species[]>(`/species?${params}`)
}