// Biến màu
// const primaryColor = "#ff1667"; // đỏ tươi
// const secondaryColor = "#ff1667";
// const bgDark = "#18171c";
// const cyanColor = "#d58489"; // màu cyan  

export const ticketCardStyles = {
  container: "bg-gradient-to-br from-[#18171c] via-[#232136] to-[#18171c] rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden border-2 border-[#ff1667]/40 p-2 sm:p-4 md:p-6 font-sans transition-all duration-300",
  grid: "grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 min-h-[600px]",
  banner:
    "relative w-full h-56 md:h-full min-h-[200px] md:min-h-0 rounded-3xl overflow-hidden shadow-[0_8px_32px_#ff166799] border-4 border-[#ff1667]/30 bg-black flex-1 flex",
  bannerOverlay:
    "absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent",
  bannerTitleWrap:
    "absolute top-0 left-0 w-full p-4 flex justify-center items-start z-10",
  bannerTitle:
    "text-2xl sm:text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-[#ff1667] via-[#ff5eae] to-white drop-shadow-[0_2px_24px_#ff1667aa] text-center tracking-widest",
  section: "bg-gradient-to-br from-zinc-800 to-zinc-900 border-l-4 border-[#ff1667] rounded-2xl p-5 shadow-lg flex flex-col gap-3 hover:scale-[1.01] transition-transform drop-shadow-[0_0_6px_#ff166799,0_0_16px_#ff5eae66]",
  sectionTitle:
    "text-xl md:text-2xl font-extrabold text-[#ff1667] tracking-wide drop-shadow-[0_0_12px_#ff166799,0_0_32px_#ff5eae99]",
  infoItem:
    "flex items-center gap-3 md:gap-4 mb-2 hover:bg-[#ff1667]/10 hover:scale-105 rounded-xl px-3 py-2 transition-all w-full",
  infoItemMobile: "gap-2 mb-1 px-1 py-1 w-full", 
  label:
    "font-semibold text-zinc-200 text-sm md:text-base tracking-wide",
  value:
    "font-extrabold text-lg md:text-xl text-[#ff1667] ml-2 font-mono",
  icon:
    "w-5 h-5 md:w-6 md:h-6 min-w-[1.25rem] min-h-[1.25rem] text-[#ff1667] flex-shrink-0 drop-shadow",
  divider:
    "w-full border-t-2 border-[#ff1667]/20 my-6",
  qrCode: "flex items-center justify-center shadow-[0_2px_24px_#ff1667aa] transition-transform duration-200 hover:scale-105 hover:shadow-[0_4px_32px_#ff1667cc] cursor-pointer min-w-[70px] min-h-[70px] sm:min-w-[100px] sm:min-h-[100px] md:min-w-[110px] md:min-h-[110px] bg-zinc-800 border-4 border-[#ff1667]/60 rounded-2xl",
  ticketDetailCard:
    "bg-gradient-to-br from-zinc-800 to-zinc-900 border-l-4 border-[#ff1667] rounded-2xl p-5 shadow-lg flex flex-col gap-3 hover:scale-[1.01] transition-transform drop-shadow-[0_2px_12px_#ff166799]",
  ticketDetailTitle:
    "text-lg md:text-xl font-bold text-[#ff1667] mb-4 flex items-center drop-shadow-[0_0_6px_#ff166799,0_0_16px_#ff5eae66]",
  extraCard:
    "flex items-center justify-between bg-gradient-to-br from-zinc-800 to-zinc-900 border-l-4 border-[#ff1667] rounded-2xl px-4 py-3 shadow hover:scale-105 hover:shadow-[0_2px_24px_#ff1667aa] transition-transform drop-shadow-[0_0_6px_#ff166799,0_0_16px_#ff5eae66]",
  extraTitle:
    "text-lg md:text-xl font-bold text-[#ff1667] mb-4 flex items-center drop-shadow-[0_0_6px_#ff166799,0_0_16px_#ff5eae66]",
  extraName:
    "font-semibold text-foreground",
  extraType:
    "ml-2 text-xs md:text-sm text-muted-foreground",
  extraQty:
    "ml-2 text-xs md:text-sm text-muted-foreground",
  extraPrice:
    "font-bold text-[#ff1667]",
  footer:
    "w-full flex justify-center mb-8 px-2", 
  footerButton: "flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-br from-[#ff1667] via-[#ff5eae] to-white hover:from-[#ff5eae] hover:to-[#ff1667] active:scale-95 text-white rounded-full font-bold text-lg shadow-[0_2px_24px_#ff1667aa] transition-all duration-200 border-none outline-none focus:ring-2 focus:ring-[#ff1667]/50 w-full max-w-xs",
  price:
    "font-extrabold text-lg md:text-xl ml-2 text-[#ff1667]",
  ticketPrice:
    "font-extrabold text-lg  ml-2 text-[#ff1667]",
  downloadIcon:
    "w-5 h-5 sm:w-6 sm:h-6 text-black flex-shrink-0",
  downloadText: "text-black font-bold text-xs sm:text-base",
  OrderTitle:
    "absolute top-0 left-4 -translate-y-1/2 bg-[#18171c] px-2 font-extrabold text-[#ff1667] font-bold text-2xl md:text-3xl",
  OrderDate:
    "text-xs sm:text-xl md:text-2xl font-medium text-zinc-100",

  // Responsive nâng cao
  // Card co lại đẹp trên mobile, padding lớn hơn, các section cách đều
  cardMobile: "rounded-3xl p-3 shadow-2xl bg-gradient-to-br from-[#18171c] via-[#232136] to-[#18171c] transition-all duration-300",
  sectionMobile: "px-3 py-5",
};