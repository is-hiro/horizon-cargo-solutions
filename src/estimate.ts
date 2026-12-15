export const modes = {
  road: {
    name: 'Road Transport',
    base: 80,
    rate: 0.12,
    kmDay: 650,
    handling: 0,
  },
  sea: { name: 'Sea Freight', base: 230, rate: 0.018, kmDay: 650, handling: 4 },
  air: { name: 'Air Freight', base: 150, rate: 0.42, kmDay: 9000, handling: 1 },
  rail: {
    name: 'Rail Logistics',
    base: 180,
    rate: 0.045,
    kmDay: 820,
    handling: 2,
  },
}
export type Mode = keyof typeof modes

// Approximate distances for supported demo lanes, in kilometres.
export const cities = [
  'Singapore',
  'Rotterdam',
  'Hamburg',
  'Shanghai',
  'Antwerp',
  'Los Angeles',
]
const distances = [
  [0, 15300, 15700, 4100, 15400, 14400],
  [15300, 0, 500, 19800, 110, 15200],
  [15700, 500, 0, 20300, 560, 15700],
  [4100, 19800, 20300, 0, 19900, 10500],
  [15400, 110, 560, 19900, 0, 15100],
  [14400, 15200, 15700, 10500, 15100, 0],
]

export type Preset = {
  title: string
  from: number
  to: number
  mode: Mode
  kg: number
}
export const presets: Preset[] = [
  { title: 'Retail distribution', from: 1, to: 4, mode: 'road', kg: 1200 },
  { title: 'Industrial equipment', from: 0, to: 1, mode: 'sea', kg: 6500 },
  { title: 'Urgent spare parts', from: 3, to: 2, mode: 'air', kg: 85 },
  { title: 'Automotive supply', from: 2, to: 1, mode: 'rail', kg: 4200 },
]

export function estimate({ from, to, mode, kg }: Omit<Preset, 'title'>) {
  const distance = distances[from]?.[to]
  if (!distance) return { error: 'Choose two different cities.' }
  if (!Number.isFinite(kg) || kg < 1 || kg > 20000)
    return { error: 'Enter a weight between 1 and 20,000 kg.' }
  if (distance > 1000 && (mode === 'road' || mode === 'rail'))
    return {
      error:
        'Choose air or sea for this route. Road and rail estimates cover Rotterdam, Hamburg and Antwerp.',
    }
  if (!Object.hasOwn(modes, mode))
    return { error: 'Choose a transport service.' }
  const { base, rate, kmDay, handling } = modes[mode]
  const km = mode === 'air' ? distance * 0.67 : distance
  const price = Math.ceil((base + (rate * km * kg) / 1000) / 5) * 5
  const days = handling + Math.ceil(km / kmDay)
  return {
    price: '$' + price.toLocaleString('en-US'),
    time: days + '–' + (days + Math.ceil(days / 5)) + ' days',
  }
}
