export const ticketCardStyles = {
  container: 'bg-[#18171c] rounded-2xl shadow-2xl border border-[#ff1667] overflow-hidden',
  header: 'relative p-8 bg-primary hover:bg-primary/90 to-accent/20 border-b border-border',
  title: 'text-5xl font-extrabold tracking-tight text-[#18171c] text-left',
  content: 'p-10',
  info: 'space-y-8',
  infoItem: 'flex items-center space-x-4',
  label: 'text-base text-zinc-400',
  value: 'font-extrabold text-2xl text-white',
  icon: 'w-7 h-7 text-[#ff1667]',
  seats: 'mt-4',
  seatList: 'flex flex-wrap gap-2',
  seat: 'px-2 py-1 bg-gray-100 rounded text-sm',
  footer: 'pt-8 mt-8 border-t border-zinc-700 flex justify-end',
  actions: 'flex justify-end',
  button: 'w-full sm:w-auto px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-semibold text-lg shadow-md transition-colors',
  qrCode: 'min-w-[120px] mt-2 flex justify-end',
  status: {
    active: 'text-green-600',
    cancelled: 'text-red-600',
    refunded: 'text-yellow-600'
  },
}; 