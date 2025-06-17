export const movieListStyles = {
  container: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6',
  movie: 'bg-white rounded-lg shadow-lg overflow-hidden transition-transform hover:scale-105',
  poster: 'w-full h-96 object-cover',
  content: 'p-4',
  title: 'text-xl font-semibold text-gray-900 mb-2',
  info: 'space-y-2',
  infoItem: 'flex items-center text-sm text-gray-600',
  rating: 'flex items-center space-x-1',
  ratingIcon: 'h-4 w-4 text-yellow-400',
  genre: 'flex flex-wrap gap-2 mt-2',
  genreTag: 'px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700',
  showtimes: 'mt-4',
  showtimeList: 'flex flex-wrap gap-2',
  showtime: 'px-2 py-1 text-xs rounded bg-primary-100 text-primary-700',
  loading: 'flex justify-center items-center py-8',
  error: 'text-red-500 text-center py-4',
  empty: 'text-center py-8 text-gray-500'
}; 