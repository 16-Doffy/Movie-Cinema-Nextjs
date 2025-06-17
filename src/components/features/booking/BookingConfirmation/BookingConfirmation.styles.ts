export const bookingConfirmationStyles = {
  container: 'max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg',
  header: 'text-center mb-8',
  title: 'text-2xl font-bold text-gray-900 mb-2',
  subtitle: 'text-gray-600',
  content: 'space-y-6',
  section: 'border-b border-gray-200 pb-6',
  sectionTitle: 'text-lg font-semibold text-gray-900 mb-4',
  info: 'space-y-4',
  infoItem: 'flex justify-between text-sm',
  label: 'text-gray-500',
  value: 'text-gray-900 font-medium',
  seats: 'mt-4',
  seatList: 'flex flex-wrap gap-2',
  seat: 'px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700',
  status: {
    confirmed: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    pending: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
    cancelled: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800'
  },
  actions: 'flex justify-center space-x-4 mt-8',
  printButton: 'w-32',
  cancelButton: 'w-32',
  error: 'text-red-500 text-center py-4',
  loading: 'flex justify-center items-center py-8',
  qrCode: 'flex justify-center my-8',
  qrCodeImage: 'w-48 h-48',
  ticketInfo: 'text-center text-sm text-gray-500 mt-4'
}; 