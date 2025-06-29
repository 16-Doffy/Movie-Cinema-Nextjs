// MovieCard.styles.ts
const styles = {
  container: `
    group relative
    flex flex-col
    rounded-xl shadow-lg
    transition-all duration-300
    hover:shadow-xl hover:scale-105
    overflow-hidden
    bg-gradient-to-b from-gray-900 to-black
    border border-gray-800
    w-full max-w-[540px]
    cursor-pointer
  `,
  
  imageWrapper: `
    relative
    w-full h-150 p-2
    overflow-hidden
  `,
  
  image: `
    object-cover w-full h-full
    transition-all duration-500
    group-hover:opacity-80
  `,
  
  imageOverlay: `

    absolute inset-0
    flex flex-col items-center justify-center
    bg-black bg-opacity-70
    opacity-0
    transition-opacity duration-300
    group-hover:opacity-100
    z-10
  `,
  
  playButton: `
    flex items-center gap-2
    px-4 py-2
    bg-blue-500 hover:bg-blue-600
    text-white font-medium 
    rounded-md
    transition-colors
  `,
  
  contentBody: `
    
    flex flex-col gap-2
   bg-gradient-to-b from-red-500 to-slate-900 
  rounded-sm
  
  `,
  
  title: `
     font-semibold
    text-gray-900
    whitespace-nowrap
    overflow-hidden
    text-3xl
    text-center 
    text-white
  `,
  
  combinetitle: `
    flex gap-2 flex-wrap gap-10
   text-2xl 
   text-white
   justify-center
  `,
  
  headertitle: `
    flex items-center gap-1
     text-white
    text-xl
    justify-center
    border 
    border-white 
    bg-black 
    p-1
    rounded-lg
  `,
  
  title2: `
    font-medium text-gray-800 
  `,
  
  detailButton: `
    mt-2
    px-3 py-1.5
   
    text-white text-xl font-medium
    rounded-md
    text-center
    transition-colors
  `,
  
  // Styles for modal (nếu cần)
  modalOverlay: `
    fixed inset-0
    bg-black bg-opacity-80
    flex items-center justify-center
    z-50 p-4
  `,
  
  modalContent: `
    bg-gray-800 rounded-xl
    max-w-4xl w-full
    max-h-[90vh] overflow-y-auto
    border border-gray-700
  `
};

export default styles;