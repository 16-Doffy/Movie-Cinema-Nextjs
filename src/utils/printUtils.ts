export interface BillPrintData {
  orderId: string;
  totalPrice: string;
  paymentMethod: string;
  customerId?: string;
  movieName: string;
  showTime: string;
  theater: string;
  seats: Array<{
    seatRow: string;
    seatColumn: string;
    audienceType: string;
    price: number;
  }>;
  products?: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  promotion?: {
    title: string;
    discount: number;
  };
  bookingDate: string;
}

export const printBill = (billData: BillPrintData, version: 1 | 2 = 1) => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    console.error("Failed to open print window");
    return;
  }

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('vi-VN')} VND`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const versionText = version === 1 ? "CUSTOMER COPY" : "CINEMA COPY";
  const versionColor = version === 1 ? "#2563eb" : "#dc2626";

  printWindow.document.write(`
    <html>
      <head>
        <title>Cinema Bill - ${versionText} - ${billData.orderId}</title>
        <style>
          @media print {
            body { margin: 0; }
            .bill { border: none; }
            .no-print { display: none; }
          }
          
          body {
            font-family: 'Courier New', monospace;
            margin: 0;
            padding: 20px;
            background: white;
            color: black;
            font-size: 12px;
            line-height: 1.4;
          }
          
          .bill {
            max-width: 400px;
            margin: 0 auto;
            border: 2px solid #000;
            padding: 20px;
            background: white;
          }
          
          .header {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          
          .cinema-name {
            font-size: 20px;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
          }
          
          .version-badge {
            background: ${versionColor};
            color: white;
            padding: 5px 15px;
            font-size: 14px;
            font-weight: bold;
            margin: 10px 0;
            display: inline-block;
            border-radius: 4px;
          }
          
          .bill-title {
            font-size: 18px;
            font-weight: bold;
            margin: 10px 0;
            text-transform: uppercase;
          }
          
          .section {
            margin: 15px 0;
            border-bottom: 1px solid #ccc;
            padding-bottom: 10px;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 8px;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding-bottom: 3px;
          }
          
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 4px 0;
            font-size: 12px;
          }
          
          .label {
            font-weight: bold;
            min-width: 120px;
          }
          
          .value {
            text-align: right;
            flex: 1;
          }
          
          .seats-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            margin: 8px 0;
          }
          
          .seat-item {
            background: #000;
            color: white;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: bold;
          }
          
          .product-item {
            display: flex;
            justify-content: space-between;
            margin: 3px 0;
            font-size: 11px;
          }
          
          .total-section {
            border-top: 2px solid #000;
            padding-top: 10px;
            margin-top: 15px;
          }
          
          .total-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            font-size: 14px;
          }
          
          .grand-total {
            font-size: 16px;
            font-weight: bold;
            border-top: 1px solid #000;
            padding-top: 8px;
            margin-top: 10px;
          }
          
          .footer {
            text-align: center;
            margin-top: 20px;
            font-size: 10px;
            border-top: 1px solid #000;
            padding-top: 10px;
          }
          
          .qr-placeholder {
            text-align: center;
            margin: 15px 0;
            padding: 20px;
            border: 1px dashed #ccc;
            font-size: 10px;
            color: #666;
          }
          
          .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2563eb;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
          }
          
          .print-button:hover {
            background: #1d4ed8;
          }
        </style>
      </head>
      <body>
        <button class="print-button no-print" onclick="window.print()">Print Bill</button>
        
        <div class="bill">
          <div class="header">
            <h1 class="cinema-name">Cinema Booking</h1>
            <div class="version-badge">${versionText}</div>
            <h2 class="bill-title">Booking Receipt</h2>
            <p>Order ID: ${billData.orderId}</p>
            <p>Date: ${formatDate(billData.bookingDate)}</p>
          </div>
          
          <div class="section">
            <div class="section-title">Movie Information</div>
            <div class="info-row">
              <span class="label">Movie:</span>
              <span class="value">${billData.movieName}</span>
            </div>
            <div class="info-row">
              <span class="label">Show Time:</span>
              <span class="value">${formatDate(billData.showTime)}</span>
            </div>
            <div class="info-row">
              <span class="label">Theater:</span>
              <span class="value">${billData.theater}</span>
            </div>
          </div>
          
          ${billData.customerId ? `
          <div class="section">
            <div class="section-title">Customer Information</div>
            <div class="info-row">
              <span class="label">Customer ID:</span>
              <span class="value">${billData.customerId}</span>
            </div>
          </div>
          ` : ''}
          
          <div class="section">
            <div class="section-title">Seats</div>
            <div class="seats-grid">
              ${billData.seats.map(seat => `
                <div class="seat-item">
                  ${seat.seatRow}${seat.seatColumn} (${seat.audienceType})
                </div>
              `).join('')}
            </div>
            <div class="info-row">
              <span class="label">Seat Total:</span>
              <span class="value">${formatCurrency(billData.seats.reduce((sum, seat) => sum + seat.price, 0))}</span>
            </div>
          </div>
          
          ${billData.products && billData.products.length > 0 ? `
          <div class="section">
            <div class="section-title">Food & Beverages</div>
            ${billData.products.map(product => `
              <div class="product-item">
                <span>${product.name} x${product.quantity}</span>
                <span>${formatCurrency(product.unitPrice * product.quantity)}</span>
              </div>
            `).join('')}
            <div class="info-row">
              <span class="label">Products Total:</span>
              <span class="value">${formatCurrency(billData.products.reduce((sum, product) => sum + (product.unitPrice * product.quantity), 0))}</span>
            </div>
          </div>
          ` : ''}
          
          ${billData.promotion ? `
          <div class="section">
            <div class="section-title">Promotion</div>
            <div class="info-row">
              <span class="label">${billData.promotion.title}:</span>
              <span class="value">-${formatCurrency(billData.promotion.discount)}</span>
            </div>
          </div>
          ` : ''}
          
          <div class="total-section">
            <div class="total-row">
              <span class="label">Payment Method:</span>
              <span class="value">${billData.paymentMethod}</span>
            </div>
            <div class="grand-total">
              <span class="label">TOTAL AMOUNT:</span>
              <span class="value">${billData.totalPrice}</span>
            </div>
          </div>
          
          <div class="qr-placeholder">
            [QR Code for Order Verification]
          </div>
          
          <div class="footer">
            <p>Thank you for your booking!</p>
            <p>Please arrive 15 minutes before show time</p>
            <p>Keep this receipt for entry</p>
            <p>Generated on: ${formatDate(billData.bookingDate)}</p>
          </div>
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();
  
  // Auto-print after a short delay to ensure content is loaded
  setTimeout(() => {
    printWindow.print();
  }, 500);
};

export const printTwoVersions = (billData: BillPrintData) => {
  // Print customer copy first
  printBill(billData, 1);
  
  // Print cinema copy after a short delay
  setTimeout(() => {
    printBill(billData, 2);
  }, 1000);
}; 