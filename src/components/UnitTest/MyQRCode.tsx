// MyQRCode.tsx
import React from 'react';
import { QRCodeSVG } from 'qrcode.react'; 

interface MyQRCodeProps {
  value: string;
}

const MyQRCode: React.FC<MyQRCodeProps> = ({ value }) => {
  return (
    <div data-testid="qr-container">
      <QRCodeSVG value={value} size={128} />
    </div>
  );
};

export default MyQRCode;
