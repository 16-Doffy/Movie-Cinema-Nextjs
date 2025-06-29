export const seatSelectionStyles = {
  container: 'w-full max-w-4xl mx-auto p-4',
  screen: 'w-full h-8 bg-gray-200 rounded-t-lg mb-8 flex items-center justify-center text-gray-600 text-sm',
  seats: 'grid grid-cols-8 gap-2',
  seat: {
    base: 'w-8 h-8 rounded-t-lg flex items-center justify-center text-sm font-medium cursor-pointer transition-colors',
    available: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    selected: 'bg-primary-500 text-white',
    occupied: 'bg-gray-300 text-gray-500 cursor-not-allowed',
    standard: 'border-2 border-gray-300',
    vip: 'border-2 border-yellow-400',
    couple: 'border-2 border-pink-400'
  },
  legend: 'mt-8 flex justify-center space-x-8',
  legendItem: 'flex items-center space-x-2',
  legendColor: 'w-4 h-4 rounded-t-lg',
  legendText: 'text-sm text-gray-600',
  loading: 'flex justify-center items-center py-8',
  error: 'text-red-500 text-center py-4',
  summary: 'mt-8 p-4 bg-gray-50 rounded-lg',
  summaryTitle: 'text-lg font-semibold text-gray-900 mb-4',
  summaryItem: 'flex justify-between text-sm text-gray-600 mb-2',
  summaryTotal: 'flex justify-between text-base font-semibold text-gray-900 mt-4 pt-4 border-t border-gray-200'
}; 