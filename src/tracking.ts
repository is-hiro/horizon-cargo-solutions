export const shipments = [
  {
    id: 'HZ784391',
    cargo: 'Electronics',
    dates: ['Mar 10', 'Mar 11', 'Mar 15', 'Mar 25'],
    stage: 2,
  },
  {
    id: 'HZ784325',
    cargo: 'Textiles',
    dates: ['Feb 24', 'Feb 25', 'Mar 02', 'Mar 12'],
    stage: 3,
  },
]
export function lookup(value: string) {
  const id = value.trim().toUpperCase().replace(/^#/, '')
  return shipments.find((item) => item.id === id)
}
