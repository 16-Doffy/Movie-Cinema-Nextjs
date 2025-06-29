export const searchMovieStyles = {
  container: 'w-full max-w-4xl mx-auto p-4',
  searchBox: 'relative',
  input: 'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
  searchIcon: 'absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400',
  results: 'mt-4 space-y-4',
  movieCard: 'flex bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow',
  poster: 'w-24 h-36 object-cover',
  content: 'flex-1 p-4',
  title: 'text-lg font-semibold text-gray-900',
  info: 'mt-1 text-sm text-gray-500',
  genre: 'mt-2 flex flex-wrap gap-2',
  genreTag: 'px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-800',
  rating: 'mt-2 flex items-center text-sm text-yellow-600',
  loading: 'flex justify-center items-center py-8',
  error: 'text-red-500 text-center py-4',
  empty: 'text-center py-8 text-gray-500'
}; 