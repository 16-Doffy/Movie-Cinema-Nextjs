export const userProfileStyles = {
  container: 'bg-white rounded-lg shadow',
  header: 'px-6 py-4 border-b border-gray-200',
  title: 'text-lg font-medium text-gray-900',
  content: 'p-6',
  avatar: {
    container: 'flex items-center space-x-4',
    image: 'h-16 w-16 rounded-full',
    info: 'flex-1 min-w-0',
    name: 'text-lg font-medium text-gray-900 truncate',
    email: 'text-sm text-gray-500'
  },
  form: 'mt-6 space-y-6',
  formGroup: 'grid grid-cols-1 gap-6 sm:grid-cols-2',
  label: 'block text-sm font-medium text-gray-700',
  input: 'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm',
  select: 'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm',
  checkbox: 'h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500',
  checkboxLabel: 'ml-2 block text-sm text-gray-900',
  checkboxGroup: 'flex items-center',
  error: 'mt-2 text-sm text-red-600',
  actions: 'mt-6 flex justify-end',
  submitButton: 'inline-flex justify-center rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2'
}; 