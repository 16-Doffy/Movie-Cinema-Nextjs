export const searchResultsStyles = {
  container: 'w-full',
  list: 'space-y-4',
  item: 'p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer',
  itemContent: 'flex items-start space-x-4',
  image: 'w-16 h-16 object-cover rounded-md',
  content: 'flex-1',
  title: 'text-lg font-medium text-gray-900',
  description: 'mt-1 text-sm text-gray-500',
  price: 'mt-2 text-sm font-medium text-primary',
  category: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary',
  loading: 'flex items-center justify-center py-8',
  error: 'text-red-500 text-center py-4',
  empty: 'text-gray-500 text-center py-8',
  pagination: 'flex items-center justify-center space-x-2 mt-6',
  pageButton: 'px-3 py-1 rounded-md text-sm font-medium',
  activePage: 'bg-primary text-white',
  inactivePage: 'text-gray-700 hover:bg-gray-100'
}; 