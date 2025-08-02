const styles = {
  // Main container - Mobile First
  movieCard: "group relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden shadow-md sm:shadow-lg lg:shadow-xl hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02] animate-fade-in",
  
  // Poster section - Optimized for mobile
  posterContainer: "relative aspect-[2/3] overflow-hidden",
  posterImage: "object-cover transition-transform duration-500 group-hover:scale-105 sm:group-hover:scale-110",
  posterImageSizes: "(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw",
  
  // Overlays
  gradientOverlay: "absolute inset-0 bg-gradient-to-t from-black/60 sm:from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300",
  
  // Age rating badge - Smaller on mobile
  ageRatingContainer: "absolute top-1 left-1 sm:top-2 sm:left-2",
  ageRatingBadge: "bg-yellow-400 text-black px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs sm:text-sm font-bold",
  
  // Action buttons overlay - Hidden on mobile, shown on desktop hover
  actionButtonsOverlay: "absolute inset-0 flex items-center justify-center gap-2 opacity-0 sm:group-hover:opacity-100 transition-all duration-300 pointer-events-none sm:pointer-events-auto",
  trailerButton: "bg-primary/90 hover:bg-primary text-primary-foreground px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full text-xs sm:text-sm flex items-center gap-1 transition-all duration-200 backdrop-blur-sm border border-primary/30 shadow-lg hover:shadow-primary/25",
  detailButton: "bg-card/90 hover:bg-card text-foreground px-2 py-1 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2 rounded-full text-xs sm:text-sm transition-all duration-200 backdrop-blur-sm border border-border/50 shadow-lg hover:shadow-xl",
  
  // Button text
  buttonTextDesktop: "hidden sm:inline",
  buttonTextMobile: "sm:hidden",
  
  // Content section - Compact on mobile
  contentContainer: "p-2 sm:p-3 lg:p-4 xl:p-6 space-y-2 sm:space-y-3 lg:space-y-4",
  
  // Movie title - Responsive sizing
  movieTitle: "text-sm sm:text-base lg:text-lg xl:text-xl font-bold text-foreground mb-1 sm:mb-2 lg:mb-3 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] lg:min-h-[3.5rem] group-hover:text-primary transition-colors duration-300",
  
  // Movie info - Compact on mobile
  movieInfoContainer: "space-y-1 sm:space-y-1.5 lg:space-y-2 text-xs sm:text-sm",
  movieInfoRow: "flex items-start gap-1 sm:gap-2",
  movieInfoLabel: "font-medium text-muted-foreground min-w-[50px] sm:min-w-[60px] lg:min-w-[80px] text-xs sm:text-sm flex-shrink-0",
  movieInfoValuePrimary: "text-primary font-medium text-xs sm:text-sm line-clamp-1 sm:line-clamp-2",
  movieInfoValue: "text-foreground text-xs sm:text-sm",
  
  // Tags - Smaller on mobile
  tagsContainer: "flex flex-wrap gap-1 sm:gap-1.5 lg:gap-2",
  tagNation: "bg-muted/50 text-muted-foreground px-1.5 py-0.5 sm:px-2 sm:py-0.5 lg:px-3 lg:py-1 rounded-full text-xs border border-border/30",
  tagVersion: "bg-accent/20 text-accent-foreground px-1.5 py-0.5 sm:px-2 sm:py-0.5 lg:px-3 lg:py-1 rounded-full text-xs border border-accent/30",
  
  // Mobile action buttons - Always visible on mobile
  mobileButtonsContainer: "flex gap-1.5 sm:gap-2 sm:hidden",
  mobileTrailerButton: "flex-1 bg-primary/20 hover:bg-primary/30 text-primary px-2 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border border-primary/30",
  mobileDetailButton: "flex-1 bg-muted/50 hover:bg-muted text-foreground px-2 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border border-border/30",
  
  // Main action button - Responsive sizing
  mainActionButton: "w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground py-2 sm:py-2.5 lg:py-3 px-3 sm:px-4 lg:px-6 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm lg:text-base transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-primary/25 transform hover:scale-[1.01] sm:hover:scale-[1.02] border border-primary/30 backdrop-blur-sm",
  
  // Modals - Mobile optimized
  modalOverlay: "fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-1 sm:p-2 lg:p-4",
  modalContainer: "bg-card/95 backdrop-blur-xl rounded-lg sm:rounded-xl lg:rounded-2xl max-w-full sm:max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] lg:max-h-[70vh] overflow-y-auto relative border border-border/50 shadow-2xl mx-1 sm:mx-2 lg:mx-0",
  modalCloseButton: "absolute top-1 right-1 sm:top-2 sm:right-2 lg:top-4 lg:right-4 text-muted-foreground hover:text-primary text-lg sm:text-xl lg:text-2xl z-[9999] w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full hover:bg-muted/20 transition-all duration-200 bg-black/70 backdrop-blur-sm border border-border/30 hover:bg-black/90 hover:scale-110 cursor-pointer",
  
  // Trailer modal - Mobile optimized
  trailerModalOverlay: "fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-1 sm:p-2 lg:p-4",
  trailerModalContainer: "relative w-full max-w-full sm:max-w-4xl aspect-video bg-black rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden border border-border/30 shadow-2xl mx-1 sm:mx-2 lg:mx-0",
  trailerCloseButton: "absolute top-1 right-1 sm:top-2 sm:right-2 lg:top-4 lg:right-4 text-white hover:text-primary text-lg sm:text-xl lg:text-2xl z-[9999] w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-full hover:bg-black/50 transition-all duration-200 bg-black/70 backdrop-blur-sm border border-border/30 hover:bg-black/90 hover:scale-110 cursor-pointer",
  trailerIframe: "absolute inset-0 w-full h-full",
  
  // Play icon
  playIcon: "w-3 h-3 sm:w-4 sm:h-4",
  
  // Legacy styles (keeping for backward compatibility)
  containerPage: "group relative rounded-lg overflow-hidden shadow-xl hover:shadow-lg transition-shadow duration-300",
  containerMovie: "relative aspect-[9/13] scale-90 hover:scale-110 transition-transform shadow-xl",
  image: "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  containerButton: "absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4",
  ButtonTrailer: "scale-90 hover:scale-110 transition-transform flex flex-col-2 px-2 py-2 bg-black hover:bg-red-600 rounded-full",
  ButtonDetails: "bg-white text-black px-4 py-2 rounded-full transition-all hover:bg-blue-400 scale-90 hover:scale-110 transition-transform",
  body: "p-4",
  nameMovies: "font-bold text-2xl mb-2 text-pink-400",
  body2: "text-xl text-red-300-600 space-y-1 mb-3",
  dv: "bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text",
  tl: "bg-gradient-to-b font-sans from-red-700 to-white text-transparent bg-clip-text",
  pb: "bg-gradient-to-b font-sans from-red-500 to-white text-transparent bg-clip-text",
  nadu: "flex flex-wrap items-center gap-2 text-md",
  na: "px-2 py-1 rounded border",
  du: "order px-2 py-1 rounded border",
  date: "borderpx-2 py-1 rounded border",
  Modal: "fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4",
  Modal1: "bg-white rounded-lg max-w-4xl w-full max-h-[70vh] overflow-y-auto relative",
  Modal2: "absolute w-5 h-5 top-2 right-2 text-slate-300 hover:text-red-500 text-3xl z-10 rounded-full border-1 border-black",
  Modal3: "-mt-3 mr-2",
  Trailer: "fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4",
  Trailer1: "relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden",
  Trailer2: "absolute top-4 right-4 text-white hover:text-gray-300 text-2xl z-10",
  iframeVideo: "absolute inset-0 w-full h-full",
  ButtonContainer: "hidden sm:flex items-center justify-center h-12 w-12 rounded-2xl transition-all duration-500 ease-in-out text-muted-foreground hover:shadow-xl group relative overflow-hidden",
  buttonmid: "hidden absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out",
  seachAtHome: "h-5 w-5 relative group-hover:scale-110 transition-all duration-500 ease-linear",
  dialogContentHeader: "sm:max-w-[600px] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-0 rounded-xl overflow-hidden border border-border/50 shadow-xl",
  formm: "relative",
  bodyForm: "flex items-center px-2",
  inputt: "border-0 shadow-none focus-visible:ring-0 text-base py-2 h-auto",
  Qbutton: "p-1 rounded-full hover:bg-red-500",
  iconXclose: "h-4 w-4 text-muted-foreground",
  notify: "border-t border-border/50 px-4 py-2 text-sm text-muted-foreground flex items-center justify-between",
  containLogo: "pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100"
};

export default styles;
  