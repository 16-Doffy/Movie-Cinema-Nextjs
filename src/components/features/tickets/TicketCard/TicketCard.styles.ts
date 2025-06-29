export const ticketCardStyles = {
  container: 'bg-white rounded-lg shadow-md overflow-hidden',
  header: 'p-4 bg-primary-500 text-white',
  title: 'text-lg font-semibold',
  content: 'p-4',
  info: 'space-y-2',
  infoItem: 'flex justify-between text-sm',
  label: 'text-gray-600',
  value: 'text-gray-900 font-medium',
  seats: 'mt-4',
  seatList: 'flex flex-wrap gap-2',
  seat: 'px-2 py-1 bg-gray-100 rounded text-sm',
  footer: 'p-4 bg-gray-50 border-t flex justify-between items-center',
  status: {
    active: 'text-green-600',
    cancelled: 'text-red-600',
    refunded: 'text-yellow-600'
  },
  actions: 'flex gap-2'
}; 