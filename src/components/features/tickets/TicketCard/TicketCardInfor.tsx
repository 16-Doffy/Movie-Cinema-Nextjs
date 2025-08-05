"use client";
import React, { memo, useRef, useState, useEffect } from "react";
import { getOrderByOrderId, OrderResponse } from "../../../../api/modules/order";
import { TicketCardProps } from "./TicketCardInfor.types";
import { ticketCardStyles } from "./TicketCardInfor.styles";
import { Calendar, Ticket, DollarSign, Building, Download, AlertCircle, Armchair, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { movieApi } from "../../../../api/modules/movies";

// QR Code component (memoized)
const TicketCardQRCode = memo(
  ({ ticketId, onShowModal }: { ticketId: string; onShowModal: () => void }) => {
    const [imgError, setImgError] = useState(false);

    return (
      <div className={ticketCardStyles.qrCode} onClick={onShowModal}>
        {!imgError ? (
          <img
            src={ticketId}
            alt="QR code"
            className="w-full h-full object-contain"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-29 h-29 flex items-center justify-center bg-zinc-800 rounded">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <span className="ml-2 text-xs text-red-400">Error QR</span>
          </div>
        )}
      </div>
    );
  }
);
TicketCardQRCode.displayName = "TicketCardQRCode";

// Modal QR
const QRCodeModal = ({ ticketId, onClose }: { ticketId: string; onClose: () => void }) => (
  <AnimatePresence>
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white p-6 rounded-xl shadow-xl"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={e => e.stopPropagation()}
      >
        <img src={ticketId} alt="QR code" className="w-64 h-64 object-contain" />
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [orderState, setOrderState] = useState<{ loading: boolean; error: string | null; order: OrderResponse | null }>({
    loading: false,
    error: null,
    order: null,
  });
  const [movie, setMovie] = useState<any>(null);
  const [thumbnailError, setThumbnailError] = useState(false);

  useEffect(() => {
    let ignore = false;
    setOrderState({ loading: true, error: null, order: null });
    getOrderByOrderId(ticket.id)
      .then(data => !ignore && setOrderState({ loading: false, error: null, order: data || null }))
      .catch(() => !ignore && setOrderState({ loading: false, error: "Không thể tải thông tin order", order: null }));
    return () => { ignore = true; };
  }, [ticket.id]);

  useEffect(() => {
    const movieId = orderState.order?.movie?.id;
    console.log("orderState.order", orderState.order);
    console.log("movieId", movieId);
    if (movieId) {
      movieApi.getMovieById(Number(movieId)).then((data) => {
        setMovie(data);
      });
    }
  }, [orderState.order]);

  const handleDownload = () => {

    const qrUrl = orderState.order?.qr_code;
    if (!qrUrl) return;

    const link = document.createElement("a");
    link.href = qrUrl;
    link.download = `qr-ticket-${ticket.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const orderDetails = orderState.order?.orderDetails || ticket.orderDetails || [];
  const schedule = orderState.order?.schedule;
  const cinemaRoom = orderState.order?.cinemaroom?.name;
  const paymentMethod = orderState.order?.transaction?.PaymentMethod?.method_name;
  const isCash = paymentMethod === "Cash";

  const formatTime = (date?: string) =>
    date ? new Date(date).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "";
  const formatDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const formatMoney = (value: string | number) =>
    Number(value).toLocaleString("vi-VN") + " VND";

  console.log("orderState.order", orderState.order);
  console.log("movie", movie);
  console.log("thumbnail", movie?.thumbnail);

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 lg:px-0 animate-fade-in-up">
      {orderState.loading ? (
        <div className="flex justify-center items-center min-h-[500px]">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-[#ff1667] border-solid"></div>
        </div>
      ) : (
        <div ref={ticketRef} className={`${ticketCardStyles.container} ${ticketCardStyles.cardMobile}`}>
          <div className={ticketCardStyles.grid}>
            {/* Thumbnail bên trái */}
            <div className="flex flex-1 flex-col justify-center min-h-[200px] md:min-h-0">
              {/* Thumbnail phim */}
              {movie?.thumbnail && (
                <div className={ticketCardStyles.thumbnail}>
                  {!thumbnailError ? (
                    <img
                      src={movie.thumbnail}
                      alt={movie.name}
                      className="absolute inset-0 w-full h-full object-cover object-center"
                      onError={() => setThumbnailError(true)}
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-900">
                      <AlertCircle className="w-16 h-16 text-red-500 mb-2" />
                      <span className="text-red-400 font-semibold">Picture error</span>
                    </div>
                  )}
                  <div className={ticketCardStyles.thumbnailOverlay} />
                  <div className={ticketCardStyles.thumbnailTitleWrap}>
                    <h2 className={ticketCardStyles.thumbnailTitle}>{movie.name}</h2>
                  </div>
                </div>
              )}
            </div>
            {/* Section bên phải */}
            <div className="flex flex-col gap-4 md:gap-8 mt-2 md:mt-0 w-full">
              {/* Order Info */}
              {orderState.loading && (
                <div className="text-center text-sm text-muted-foreground">
                  Đang tải thông tin order...
                </div>
              )}
              {orderState.error && (
                <div className="text-center text-red-500">{orderState.error}</div>
              )}
              {orderState.order && (
                <section className={`${ticketCardStyles.section} ${ticketCardStyles.sectionMobile}`}>
                  <div className="flex items-center mb-6">
                    <Calendar className={ticketCardStyles.icon} />
                    <h3 className={ticketCardStyles.sectionTitle}>Order Information</h3>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Thông tin bên phai */}
                    <div className="flex flex-col gap-6 flex-1">
                      {/* Info Item (áp dụng cho mọi dòng thông tin) */}
                      <div className={ticketCardStyles.infoItem}>
                        <Calendar className={ticketCardStyles.icon} />
                        <span className={ticketCardStyles.label}>Date:</span>
                        <span className="ml-2 font-medium text-zinc-100">
                          {new Date(orderState.order.order_date).toLocaleString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <div className={`${ticketCardStyles.infoItem} ${ticketCardStyles.infoItemMobile}`}>
                        <DollarSign className={ticketCardStyles.icon} />
                        <span className={ticketCardStyles.label}>Total Price:</span>
                        <span className={ticketCardStyles.price}>
                          {formatMoney(orderState.order.total_prices)}
                        </span>
                      </div>
                      <div className={`${ticketCardStyles.infoItem} ${ticketCardStyles.infoItemMobile}`}>
                        <CreditCard className={ticketCardStyles.icon} />
                        <span className={ticketCardStyles.label}>Payment:</span>
                        <span className="ml-2 font-medium text-zinc-100">
                          {paymentMethod}
                        </span>
                      </div>
                    </div>
                    {/* QR code bên phải */}
                    {!isCash && (
                      <div className="flex flex-col items-center justify-center min-w-[100px] w-full md:w-auto">
                        <div className={ticketCardStyles.qrCode}>
                          <TicketCardQRCode
                            ticketId={orderState.order.qr_code || ticket.id}
                            onShowModal={() => setShowQRModal(true)}
                          />
                        </div>
                        <span className="mt-1 text-xs md:text-sm text-[#ff1667] font-semibold text-center">
                          Scan to check ticket
                        </span>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Ticket Details */}
              <section>
                {(() => {
                  const details = orderState.order?.orderDetails || ticket.orderDetails || [];
                  if (details.length === 0) return null;
                  const first = details[0];
                  return (
                    <div className={`${ticketCardStyles.ticketDetailCard} ${ticketCardStyles.sectionMobile}`}>
                      <div className={ticketCardStyles.ticketDetailTitle}>
                        <Ticket className={ticketCardStyles.icon + " mr-2"} />
                        Ticket detail
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Ticket className={ticketCardStyles.icon} />
                        <span className="font-semibold text-zinc-200">{first.ticketType?.ticket_name}</span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Calendar className={ticketCardStyles.icon} />
                        <span className="text-zinc-100 font-medium">
                          Time:
                          <span className="ml-2 font-bold">
                            {schedule?.start_time && schedule?.end_time ? (
                              <>
                                {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                                <br />
                                {formatDate(schedule.start_time)}
                              </>
                            ) : ""}
                          </span>
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Building className={ticketCardStyles.icon} />
                        <span className="text-zinc-100 font-medium">
                          Room:
                          <span className="ml-2 font-bold">{cinemaRoom}</span>
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Armchair className={ticketCardStyles.icon} />
                        <span className="text-zinc-100 font-medium">
                          Seat:
                          <span className="ml-2 font-bold">
                            {orderDetails
                              .map(d =>
                                d.seat?.seat_row && d.seat?.seat_column
                                  ? `${d.seat.seat_row}${d.seat.seat_column}`
                                  : d.seat?.id
                              )
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <DollarSign className={ticketCardStyles.icon} />
                        <span className="text-zinc-100 font-medium">
                          Ticket:
                          <span className={ticketCardStyles.ticketPrice}>
                            {formatMoney(first.total_each_ticket)}
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* Extra */}
              {orderState.order?.orderExtras && orderState.order.orderExtras.length > 0 && (
                <section >
                  <div className={ticketCardStyles.extraTitle}>
                    <DollarSign className={ticketCardStyles.icon + " mr-2"} />
                    Foods & Drinks
                  </div>
                  <ul className="grid grid-cols-1 gap-4">
                    {orderState.order.orderExtras.map((extra: any) => (
                      <li key={extra.id} className={ticketCardStyles.extraCard}>
                        <div>
                          <span className={ticketCardStyles.extraName}>{extra.product.name}</span>
                          <span className={ticketCardStyles.extraType}>({extra.product.type})</span>
                          <span className={ticketCardStyles.extraQty}>x{extra.quantity}</span>
                        </div>
                        <div className={ticketCardStyles.extraPrice}>
                          {formatMoney(Number(extra.unit_price) * extra.quantity)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
          {/* Divider */}
          <hr className={ticketCardStyles.divider} />
          {/* Footer Download button */}
          {!isCash && (
            <div className={ticketCardStyles.footer}>
              <button
                className={ticketCardStyles.footerButton}
                onClick={handleDownload}
              >
                <Download className={ticketCardStyles.downloadIcon} />
                <span className={ticketCardStyles.downloadText}>Download Ticket</span>
              </button>
            </div>
          )}
          {/* QR Modal */}
          {showQRModal && (
            <QRCodeModal ticketId={orderState.order?.qr_code || ticket.id} onClose={() => setShowQRModal(false)} />
          )}
        </div>
      )}
    </div>
  );
};

export default TicketCard;
