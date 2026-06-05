type Status = 'online' | 'busy' | 'offline' | 'error'
const colors: Record<Status, string> = {
  online:  'bg-brand-green',
  busy:    'bg-amber-400',
  offline: 'bg-gray-500',
  error:   'bg-red-400',
}
export function StatusDot({ status }: { status: Status }) {
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[status]}`} />
}
