export const ticketCardStyles = {
  container: 'bg-[#18171c] rounded-2xl shadow-2xl border border-pink-700/30 overflow-hidden',
  header: 'p-8 bg-[#ff1667] text-[#18171c] rounded-t-2xl',
  title: 'text-4xl font-extrabold tracking-tight text-center md:text-left',
  content: 'p-8',
  info: 'space-y-8',
  infoItem: 'flex items-center space-x-4',
  label: 'text-base text-zinc-400',
  value: 'font-bold text-lg text-white',
  icon: 'w-6 h-6 text-[#ff1667]',
  seats: 'mt-4',
  seatList: 'flex flex-wrap gap-2',
  seat: 'px-2 py-1 bg-gray-100 rounded text-sm',
  footer: 'pt-8 mt-8 border-t border-zinc-700 flex justify-end',
  actions: 'flex justify-end',
  button: 'px-8 py-2 rounded-xl bg-[#ff1667] hover:bg-[#e0135b] text-white font-semibold text-lg shadow-md transition-colors',
  qrCode: 'min-w-[96px] mt-4 cursor-pointer',
  status: {
    active: 'text-green-600',
    cancelled: 'text-red-600',
    refunded: 'text-yellow-600'
  },
}; 