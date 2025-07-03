// MovieCard.styles.ts
const styles = {
  containerPage: `
group relative rounded-lg overflow-hidden shadow-xl hover:shadow-lg transition-shadow duration-300
  `,

  containerMovie: `
   relative aspect-[9/13]  scale-90 hover:scale-110 transition-transform shadow-xl 
  `,

  image: `
  (max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw 
  `,
  containerButton: `
   absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4
 
   `,

  ButtonTrailer: `
     scale-90 hover:scale-110 transition-transform 
    flex flex-col-2  px-2 py-2
   bg-black hover:bg-red-600
  rounded-full 
  
  `,

  ButtonDetails: `
   bg-white  text-black px-4 py-2 rounded-full transition-all  hover:bg-blue-400
    scale-90 hover:scale-110 transition-transform
  `,

  body: `
 p-4 
  `,

  nameMovies: `
 font-bold text-2xl mb-2 text-pink-400
  `,

  body2: `
    text-xl text-red-300-600 space-y-1 mb-3
  `,

  dv: `
bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text
  `,

  tl: `
bg-gradient-to-b font-sans from-red-700 to-white text-transparent bg-clip-text
  `,
  pb: `bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text`,
  nadu: `flex flex-wrap items-center gap-2 text-md`,
  na: `px-2 py-1 rounded border`,
  du: `order  px-2 py-1 rounded border`,
  date: ` borderpx-2 py-1 rounded border`,
  Modal: `
fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4
  `,
  Modal1: `bg-white rounded-lg max-w-4xl w-full max-h-[70vh] overflow-y-auto relative`,
  Modal2: `absolute w-5 h-5 top-2 right-2 text-slate-300 hover:text-red-500 text-3xl z-10  rounded-full border-1 border-black`,
  Modal3: `-mt-3 mr-2`,
  Trailer: `fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4`,
  Trailer1: `relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden`,
  Trailer2: `absolute top-4 right-4 text-white hover:text-gray-300 text-2xl z-10`,
  iframeVideo: `absolute inset-0 w-full h-full`,

  // search dialog--------------------------------
  ButtonContainer:`" hidden sm:flex items-center justify-center h-12 w-12 rounded-2xl glass-effect-neon hover:glass-effect-ultra hover:text-primary transition-all duration-500 ease-in-out text-muted-foreground hover:shadow-xl shadow-primary/10 group relative overflow-hidden"`,
  buttonmid:`hidden absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity  duration-500 ease-in-out`,
  seachAtHome:`"h-5 w-5 relative group-hover:scale-110 transition-all  duration-500 ease-linear"`,
  dialogContentHeader:`"sm:max-w-[600px] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-0 rounded-xl overflow-hidden border border-border/50 shadow-xl"`,
  formm:`relative`,
  bodyForm:"flex items-center px-2",
  inputt:"border-0 shadow-none focus-visible:ring-0 text-base py-2 h-auto",
 Qbutton:"p-1 rounded-full hover:bg-red-500",
 iconXclose:"h-4 w-4 text-muted-foreground",
 notify:"border-t border-border/50 px-4 py-2 text-sm text-muted-foreground flex items-center justify-between",
containLogo:"pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100"
};

export default styles;
  