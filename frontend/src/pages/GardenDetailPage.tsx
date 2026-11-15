import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPlant, deletePlant, getGarden, listPlants, updatePlant,
  type Plant, type PlantInput,
} from '../api/plants'
import PlantCard from '../components/PlantCard'
import PlantForm from '../components/PlantForm'

export default function GardenDetailPage() {
  const params = useParams()
  const gardenId = Number(params.gardenId)
  const validId = Number.isInteger(gardenId) && gardenId > 0

  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Plant | 'new' | null>(null)

  const gardenQuery = useQuery({
    queryKey: ['garden', gardenId],
    queryFn: () => getGarden(gardenId),
    enabled: validId,
    retry: false,
  })

  const plantsQuery = useQuery({
    queryKey: ['plants', gardenId],
    queryFn: () => listPlants(gardenId),
    enabled: validId && gardenQuery.isSuccess,
  })

  const save = useMutation({
    mutationFn: (input: PlantInput) =>
      editing !== null && editing !== 'new'
        ? updatePlant(editing.id, input)
        : createPlant(gardenId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plants', gardenId] })
      setEditing(null)
    },
  })

  const remove = useMutation({
    mutationFn: deletePlant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['plants', gardenId] }),
  })

  function open(target: Plant | 'new') {
    save.reset()
    setEditing(target)
  }

  function confirmDelete(plant: Plant) {
    if (window.confirm(`Delete "${plant.nickname}"?`)) remove.mutate(plant.id)
  }

  if (!validId || gardenQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="rounded-xl bg-white p-6 text-gray-700 shadow">
          Garden not found.{' '}
          <Link to="/" className="text-green-700 underline">Back to my gardens</Link>
        </p>
      </div>
    )
  }

  if (gardenQuery.isLoading) return <p className="p-6 text-gray-600">Loading…</p>
  const garden = gardenQuery.data!
  const plants = plantsQuery.data

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link to="/" className="text-sm text-green-700 underline">← My gardens</Link>

      <div className="mb-4 mt-2 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-900">{garden.name}</h1>
          <p className="text-sm text-gray-600">
            {garden.latitude !== null && garden.longitude !== null
              ? `Location: ${garden.latitude}, ${garden.longitude}`
              : 'No location set'}
          </p>
        </div>
        {editing === null && (
          <button onClick={() => open('new')}
            className="rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800">
            + New plant
          </button>
        )}
      </div>

      {editing !== null && (
        <div className="mb-6">
          <PlantForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? undefined : editing}
            busy={save.isPending}
            error={save.error?.message ?? null}
            onSubmit={(data) => save.mutate(data)}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {plantsQuery.isLoading && <p className="text-gray-600">Loading plants…</p>}
      {plantsQuery.error && (
        <p className="text-red-600">Could not load plants: {plantsQuery.error.message}</p>
      )}
      {remove.error && <p className="text-red-600">{remove.error.message}</p>}

      {plants?.length === 0 && editing === null && (
        <p className="rounded-xl bg-white p-6 text-gray-600 shadow">
          This garden has no plants yet. Add your first one.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {plants?.map((plant) => (
          <PlantCard
            key={plant.id}
            plant={plant}
            onEdit={() => open(plant)}
            onDelete={() => confirmDelete(plant)}
          />
        ))}
      </div>
    </div>
  )
}