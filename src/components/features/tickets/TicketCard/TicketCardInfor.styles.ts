// Biến màu
const primaryColor = "#ff1667"; // đỏ tươi
const secondaryColor = "#ff1667";
const bgDark = "#18171c";
const cyanColor = "#d58489"; // màu cyan  

export const ticketCardStyles = {
  // Bỏ border đỏ ở đây:
  container: "bg-[#18171c] rounded-2xl shadow-2xl overflow-hidden",
  grid: "grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 min-h-[600px]",
  // Banner
  banner: `relative w-full h-full min-h-[320px] md:min-h-0 rounded-xl md:rounded-3xl overflow-hidden shadow-xl bg-black flex-1 flex`,
  bannerOverlay: "absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-transparent",
  bannerTitleWrap: "absolute top-0 left-0 w-full p-2 sm:p-4 flex justify-center items-start z-10",
  bannerTitle: "text-lg sm:text-2xl md:text-3xl font-extrabold text-white drop-shadow-lg text-center",
  // Section
  section: `relative bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl shadow-2xl border-l-4 border-[${primaryColor}] px-8 py-8 hover:scale-[1.01] transition-transform`,
  sectionTitle: `text-2xl font-extrabold text-[${primaryColor}] tracking-wide`,
  // Info
  infoItem: "flex items-center gap-4 mb-2",
  label: "font-semibold text-zinc-200",
  value: `font-extrabold text-xl text-[${primaryColor}] ml-2`,
  // Icon
  icon: `w-6 h-6 min-w-[1.5rem] min-h-[1.5rem] max-w-[1.5rem] max-h-[1.5rem] text-[${primaryColor}] flex-shrink-0`,
  iconMargin: "mr-3",
  // Divider
  divider: `w-full border-[] border-t-2 my-6`,
  // QR
  qrCode: "flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-105 cursor-pointer min-w-[100px] min-h-[100px] bg-transparent p-0 w-full h-full",
  qrText: "mt-2 text-xs text-[${primaryColor}] font-semibold",
  // Ticket Detail
  ticketDetailCard: `bg-gradient-to-br from-zinc-800 to-zinc-900 border-l-4 border-[${primaryColor}] rounded-xl p-4 shadow flex flex-col gap-2 hover:scale-[1.02] transition-transform`,
  ticketDetailTitle: `text-xl font-bold text-[${secondaryColor}] mb-4 flex items-center`,
  // Extra
  extraCard: `flex items-center justify-between bg-gradient-to-br from-zinc-800 to-zinc-900 border-l-4 border-[${primaryColor}] rounded-xl px-4 py-3 shadow hover:scale-[1.02] transition-transform`,
  extraTitle: `text-xl font-bold text-[${secondaryColor}] mb-4 flex items-center`,
  extraName: "font-semibold text-foreground",
  extraType: "ml-2 text-sm text-muted-foreground",
  extraQty: "ml-2 text-sm text-muted-foreground",
  extraPrice: `font-bold text-[]`,
  // Footer
  footer: "w-full flex justify-center mb-8",
  footerButton: "flex items-center gap-2 px-8 py-3 bg-[#ff1667] hover:bg-[#e0145c] text-white rounded-2xl font-bold text-lg shadow-lg transition-colors duration-200 border-none outline-none focus:ring-2 focus:ring-[#ff1667]/50",
  // New styles
  price: "font-extrabold text-xl ml-2 text-[#ff1667]",
  downloadIcon: "w-6 h-6 mr-1 text-black",
  downloadText: "text-black font-bold",
  OrderTitle:`absolute top-0 left-4 -translate-y-1/2 bg-[#18171c] px-2  font-extrabold text-[${primaryColor}] font-bold text-3xl`,
  OrderDate:`text-xs sm:text-xl md:text-2xl font-medium text-zinc-100`,
};