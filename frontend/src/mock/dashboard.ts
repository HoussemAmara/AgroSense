export type Status = 'ok' | 'dry' | 'wet' | 'watch' | 'none'
export type Range = '24h' | '7d' | '30d'

export type MockPlant = {
  id: number
  name: string
  species: string
  garden: string
  min: number // target range, in %
  max: number
  predicted: number | null // fictional prediction at +3 h
  silentHours: number // hours since the last measurement
  series: (number | null)[] // 720 hourly values, oldest first
}

const HOURS = 720

function rng(seed: number) {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Fake readings: the soil dries slowly, then gets watered.
function makeSeries(seed: number, lo: number, hi: number, rate: number, current: number, silent: number) {
  const r = rng(seed)
  let v = hi - (hi - lo) * r()
  const raw: number[] = []
  for (let i = 0; i < HOURS; i++) {
    v -= rate * (0.7 + 0.6 * r())
    if (v < lo) v = hi - (hi - lo) * 0.2 * r()
    raw.push(v + (r() - 0.5) * 1.2)
  }
  const offset = current - raw[HOURS - 1]
  const out: (number | null)[] = raw.map(
    (x) => Math.round(Math.max(3, Math.min(97, x + offset)) * 10) / 10,
  )
  for (let i = 0; i < silent; i++) out[HOURS - 1 - i] = null
  return out
}

type Config = [string, string, string, number, number, number, number | null, number, number, number, number, number]
const configs: Config[] = [
  // name, species, garden, min, max, current, predicted, silent, seed, lo, hi, rate
  ['Lavande', 'Lavandula angustifolia', 'Balcon', 20, 40, 31, 28, 0, 11, 22, 45, 0.55],
  ['Basilic', 'Ocimum basilicum', 'Balcon', 40, 60, 33, 29, 0, 23, 30, 62, 0.7],
  ['Romarin', 'Salvia rosmarinus', 'Balcon', 20, 40, 27, null, 5, 37, 20, 42, 0.5],
  ['Menthe', 'Mentha spicata', 'Terrasse', 60, 80, 66, 58, 0, 41, 55, 82, 0.8],
  ['Tomate', 'Solanum lycopersicum', 'Terrasse', 60, 80, 71, 67, 0, 53, 58, 82, 0.6],
  ['Fraisier', 'Fragaria × ananassa', 'Terrasse', 60, 80, 86, 84, 0, 67, 70, 90, 0.4],
]

export const plants: MockPlant[] = configs.map((c, i) => ({
  id: i + 1,
  name: c[0],
  species: c[1],
  garden: c[2],
  min: c[3],
  max: c[4],
  predicted: c[6],
  silentHours: c[7],
  series: makeSeries(c[8], c[9], c[10], c[11], c[5], c[7]),
}))

export const gardenNames = Array.from(new Set(plants.map((p) => p.garden)))

export function currentValue(p: MockPlant): number {
  for (let i = HOURS - 1; i >= 0; i--) {
    const v = p.series[i]
    if (v !== null) return v
  }
  return 0
}

export function statusOf(p: MockPlant): Status {
  const cur = currentValue(p)
  if (p.silentHours >= 3) return 'none'
  if (cur < p.min) return 'dry'
  if (cur > p.max) return 'wet'
  if (p.predicted !== null && p.predicted < p.min) return 'watch'
  return 'ok'
}

export const STATUS: Record<Status, { label: string; text: string; hex: string; advice: string }> = {
  ok: { label: '✓ Normal', text: 'text-emerald-700', hex: '#2E7D4F', advice: 'Aucune action nécessaire.' },
  dry: { label: '▼ Trop sec', text: 'text-red-700', hex: '#B4432B', advice: 'Arrosage conseillé aujourd’hui.' },
  wet: { label: '▲ Trop humide', text: 'text-sky-700', hex: '#2B78B0', advice: 'Laissez le sol sécher avant d’arroser.' },
  watch: { label: '◔ À surveiller', text: 'text-amber-700', hex: '#B7791F', advice: 'Un arrosage pourrait être nécessaire en fin de journée.' },
  none: { label: '○ Sans données', text: 'text-gray-500', hex: '#6F7A74', advice: 'Vérifiez l’alimentation et la connexion du capteur.' },
}

export function alertText(p: MockPlant): string {
  const cur = currentValue(p)
  switch (statusOf(p)) {
    case 'dry': return `Humidité du sol à ${cur} %, sous la cible de ${p.min} %.`
    case 'wet': return `Humidité du sol à ${cur} %, au-dessus de la cible de ${p.max} %.`
    case 'watch': return `Prévision : ${p.predicted} % dans 3 h, sous la cible de ${p.min} %.`
    default: return `Aucune mesure depuis ${p.silentHours} h.`
  }
}

export function viewOf(p: MockPlant, range: Range) {
  if (range === '24h') {
    return { values: p.series.slice(HOURS - 24), showPrediction: true, tick: 6,
      label: (i: number) => (i === 23 ? 'maint.' : `−${23 - i} h`),
      age: (i: number) => `il y a ${23 - i} h` }
  }
  if (range === '7d') {
    return { values: p.series.slice(HOURS - 168), showPrediction: true, tick: 24,
      label: (i: number) => (i === 167 ? 'maint.' : `−${Math.round((167 - i) / 24)} j`),
      age: (i: number) => { const h = 167 - i; return h < 48 ? `il y a ${h} h` : `il y a ${Math.round(h / 24)} j` } }
  }
  const values: (number | null)[] = []
  for (let d = 0; d < 30; d++) {
    const day = p.series.slice(d * 24, d * 24 + 24).filter((x): x is number => x !== null)
    values.push(day.length ? Math.round((day.reduce((a, b) => a + b, 0) / day.length) * 10) / 10 : null)
  }
  return { values, showPrediction: false, tick: 5,
    label: (i: number) => (i === 29 ? 'auj.' : `−${29 - i} j`),
    age: (i: number) => `il y a ${29 - i} j (moyenne)` }
}