"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, X, Scan, CheckCircle, AlertCircle } from "lucide-react";
import { barcodeApi, BarcodeScanResult } from "@/api/modules/barcode";

interface BarcodeScannerProps {
  onScanSuccess: (
    customerId: string,
    userInfo: BarcodeScanResult["user"]
  ) => void;
  onClose: () => void;
  isOpen: boolean;
}

export const BarcodeScanner = ({
  onScanSuccess,
  onClose,
  isOpen,
}: BarcodeScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<BarcodeScanResult | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [manualBarcode, setManualBarcode] = useState<string>("");

  const startCamera = async () => {
    try {
      setError(null);
      setIsScanning(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (err) {
      setError("Failed to access camera. Please check permissions.");
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleScan = async (scannedCode: string) => {
    try {
      setError(null);
      const result = await barcodeApi.scanBarcode(scannedCode);
      setScanResult(result);

      if (result.success && result.user) {
        // Use the user ID as customer ID
        onScanSuccess(result.user.id, result.user);
        stopCamera();
        onClose();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Failed to scan barcode. Please try again.");
    }
  };

  // Simulate barcode scanning for demo purposes
  // In a real implementation, you would use a barcode scanning library like QuaggaJS or ZXing
  const simulateScan = () => {
    const demoCodes = ["1234567890", "ABCDEFGHIJ", "9876543210"];
    const randomCode = demoCodes[Math.floor(Math.random() * demoCodes.length)];
    handleScan(randomCode);
  };

  useEffect(() => {
    if (isOpen && isScanning) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, isScanning]);

  // Update manualBarcode when scanResult changes (auto-fill on scan)
  useEffect(() => {
    if (scanResult?.success && scanResult.user) {
      setManualBarcode(scanResult.user.id || "");
    }
  }, [scanResult]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gradient-to-br from-gray-800/95 to-gray-900/95 border-gray-700/50 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Camera className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">
                  Barcode Scanner
                </h3>
                <p className="text-gray-400 text-sm">Scan member barcode</p>
              </div>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Scanner Content */}
        <div className="p-6">
          {!isScanning ? (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500/20 to-blue-700/20 rounded-full flex items-center justify-center">
                <Scan className="h-10 w-10 text-blue-400" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-lg mb-2">
                  Ready to Scan
                </h4>
                <p className="text-gray-400 text-sm mb-4">
                  Click start to begin scanning member barcodes
                </p>
              </div>
              <Button
                onClick={() => setIsScanning(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
              >
                <Camera className="h-4 w-4 mr-2" />
                Start Scanner
              </Button>

              {/* Demo button for testing */}
              <Button
                onClick={simulateScan}
                variant="outline"
                className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50"
              >
                <Scan className="h-4 w-4 mr-2" />
                Demo Scan
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Camera View */}
              <div className="relative aspect-square bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 border-2 border-blue-400 border-dashed rounded-lg m-4 pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-2">
                <Button
                  onClick={() => setIsScanning(false)}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700/50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Stop Scanner
                </Button>
                <Button
                  onClick={simulateScan}
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                >
                  <Scan className="h-4 w-4 mr-2" />
                  Demo Scan
                </Button>
              </div>

              {/* Manual Barcode Entry Field */}
              <div className="mt-6">
                <label
                  className="block text-gray-300 text-sm font-medium mb-2"
                  htmlFor="manual-barcode-input"
                >
                  Barcode Value (edit or paste manually)
                </label>
                <div className="flex gap-2">
                  <input
                    id="manual-barcode-input"
                    type="text"
                    className="flex-1 px-3 py-2 rounded border border-gray-600 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter or paste barcode value"
                    value={manualBarcode}
                    onChange={(e) => setManualBarcode(e.target.value)}
                    autoComplete="off"
                  />
                  <Button
                    onClick={() => handleScan(manualBarcode)}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4"
                    disabled={!manualBarcode.trim()}
                  >
                    Send
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-400" />
                <span className="text-red-300 text-sm">{error}</span>
              </div>
            </div>
          )}

          {/* Success Display */}
          {scanResult?.success && (
            <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-green-300 text-sm">
                  {scanResult.message}
                </span>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
