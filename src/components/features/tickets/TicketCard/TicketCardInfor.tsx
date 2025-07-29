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
  const [bannerError, setBannerError] = useState(false);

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
    if (movieId) {
      movieApi.getMovieById(movieId).then((data) => {
        setMovie(data);
      });
    }
  }, [orderState.order]);

  const handleDownload = () => {
    // Lấy link QR code từ orderState
    const qrUrl = orderState.order?.qr_code;
    if (!qrUrl) return;

    // Tạo thẻ a để tải ảnh
    const link = document.createElement("a");
    link.href = qrUrl;
    link.download = `qr-ticket-${ticket.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isCash = orderState.order?.transaction?.PaymentMethod?.method_name === "Cash";

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0 animate-fade-in-up">
      {orderState.loading ? (
        <div className="flex justify-center items-center min-h-[500px]">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-[#ff1667] border-solid"></div>
        </div>
      ) : (
        <div ref={ticketRef} className={ticketCardStyles.container}>
          <div className={ticketCardStyles.grid}>
            {/* Banner full bên trái */}
            <div className="flex flex-1 flex-col justify-center">
              {movie?.banner && (
                <div className={ticketCardStyles.banner}>
                  {!bannerError ? (
                    <img
                      src={movie.banner}
                      alt={movie.name}
                      className="absolute inset-0 w-full h-full object-cover object-center"
                      onError={() => setBannerError(true)}
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-900">
                      <AlertCircle className="w-16 h-16 text-red-500 mb-2" />
                      <span className="text-red-400 font-semibold">Không thể tải ảnh</span>
                    </div>
                  )}
                  <div className={ticketCardStyles.bannerOverlay} />
                  <div className={ticketCardStyles.bannerTitleWrap}>
                    <h2 className={ticketCardStyles.bannerTitle}>{movie.name}</h2>
                  </div>
                </div>
              )}
            </div>
            {/* Các section bên phải */}
            <div className="flex flex-col gap-4 md:gap-8 mt-2 md:mt-0">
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
                <section className={ticketCardStyles.section}>
                  <div className="flex items-center mb-6">
                    <Calendar className={`${ticketCardStyles.icon} ${ticketCardStyles.iconMargin}`} />
                    <h3 className={ticketCardStyles.sectionTitle}>Order Information</h3>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Thông tin bên trái */}
                    <div className="flex flex-col gap-6 flex-1">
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
                      <div className={ticketCardStyles.infoItem}>
                        <DollarSign className={ticketCardStyles.icon} />
                        <span className={ticketCardStyles.label}>Total Price:</span>
                        <span className={ticketCardStyles.price}>
                          {Number(orderState.order.total_prices).toLocaleString("vi-VN")} VND
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <CreditCard className={ticketCardStyles.icon} />
                        <span className={ticketCardStyles.label}>Payment:</span>
                        <span className="ml-2 font-medium text-zinc-100">
                          {orderState.order.transaction?.PaymentMethod?.method_name}
                        </span>
                      </div>
                    </div>
                    {/* QR code bên phải */}
                    {!isCash && (
                      <div className="flex flex-col items-center justify-center min-w-[160px] w-full md:w-auto ">
                        <div className="w-32 h-32 flex items-center justify-center">
                          <TicketCardQRCode
                            ticketId={orderState.order.qr_code || ticket.id}
                            onShowModal={() => setShowQRModal(true)}
                          />
                        </div>
                        <span className={ticketCardStyles.qrText + " w-32 text-center"}>Scan to check ticket</span>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Ticket Details */}
              <section>
                <div className={ticketCardStyles.ticketDetailTitle}>
                  <Ticket className={ticketCardStyles.icon + " mr-2"} />
                  Ticket detail
                </div>
                {(() => {
                  const details = orderState.order?.orderDetails || ticket.orderDetails || [];
                  if (details.length === 0) return null;
                  const first = details[0];
                  return (
                    <div className={ticketCardStyles.ticketDetailCard}>
                      <div className={ticketCardStyles.infoItem}>
                        <Ticket className={ticketCardStyles.icon} />
                        <span className="font-semibold text-zinc-200">{first.ticketType?.ticket_name}</span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Calendar className={ticketCardStyles.icon} />
                        Time: <span className="ml-1 font-bold">
                          {orderState.order?.schedule?.start_time && orderState.order?.schedule?.end_time ? (
                            <>
                              {new Date(orderState.order.schedule.start_time).toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })} - {new Date(orderState.order.schedule.end_time).toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                              <br />
                              {new Date(orderState.order.schedule.start_time).toLocaleDateString("vi-VN", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })}
                            </>
                          ) : ""}
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Building className={ticketCardStyles.icon} />
                        <span className="text-zinc-100">
                          Room:
                          <span className="ml-4 font-bold">
                            {orderState.order?.cinemaroom?.name}
                          </span>
                        </span>
                      </div>
                      <div className={ticketCardStyles.infoItem}>
                        <Armchair className={ticketCardStyles.icon} />
                        <span className="text-zinc-100">
                          Seat:
                          <span className="ml-6 font-bold">
                            {(orderState.order?.orderDetails || ticket.orderDetails || [])
                              .map((d) =>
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
                        <span className="text-zinc-100">
                          Ticket:
                          <span className="ml-4 font-bold">
                            {parseFloat(first.total_each_ticket).toLocaleString("vi-VN")} VND
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* Extra */}
              {orderState.order?.orderExtras && orderState.order.orderExtras.length > 0 && (
                <section>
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
                          {(Number(extra.unit_price) * extra.quantity).toLocaleString("vi-VN")} VND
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
                onClick={handleDownload}
                className={ticketCardStyles.footerButton}
                type="button"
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
