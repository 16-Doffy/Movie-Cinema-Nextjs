export const cinemaRoomListStyles = {
  container: 'space-y-4',
  room: 'bg-white rounded-lg shadow overflow-hidden',
  header: 'p-4 border-b border-gray-200',
  title: 'text-lg font-semibold text-gray-900',
  content: 'p-4',
  info: 'space-y-2',
  infoItem: 'flex justify-between text-sm',
  label: 'text-gray-500',
  value: 'text-gray-900 font-medium',
  features: 'mt-4',
  featureList: 'flex flex-wrap gap-2',
  feature: 'px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700',
  footer: 'p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center',
  status: {
    active: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    maintenance: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
    inactive: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800'
  },
  actions: 'flex space-x-2',
  loading: 'flex justify-center items-center py-8',
  error: 'text-red-500 text-center py-4',
  empty: 'text-center py-8 text-gray-500'
}; 