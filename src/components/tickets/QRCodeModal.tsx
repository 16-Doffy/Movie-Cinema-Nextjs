"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";

interface QRCodeModalProps {
  ticketId: string;
  onClose: () => void;
}

export function QRCodeModal({ ticketId, onClose }: QRCodeModalProps) {
  return (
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
          onClick={(e) => e.stopPropagation()} // ngăn tắt khi click bên trong
        >
          <QRCodeSVG
            value={ticketId}
            size={256}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
            includeMargin={true}
            imageSettings={{
              src: "/icon.svg",
              height: 48,
              width: 48,
              excavate: true,
            }}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
