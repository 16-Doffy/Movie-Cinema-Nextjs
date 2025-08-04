import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  QrCode,
  X,
  Camera,
  Upload,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
let BrowserQRCodeReader: typeof import("@zxing/library").BrowserQRCodeReader | null = null;
if (typeof window !== "undefined") {
  import("@zxing/library").then(mod => {
    BrowserQRCodeReader = mod.BrowserQRCodeReader;
  });
}

interface SimpleQRScannerProps {
  onClose: () => void;
  onScanSuccess: (result: string) => void;
}

export function SimpleQRScanner({
  onClose,
  onScanSuccess,
}: SimpleQRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<"camera" | "upload">("camera");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const codeReader = useRef<any>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);

  // Handle successful scan
  const handleScanSuccess = useCallback(
    (result: string) => {
      setIsScanning(false);
      setScanResult(result);
      if (codeReader.current) {
        codeReader.current.reset();
      }
      onScanSuccess(result);
      onClose();
    },
    [onScanSuccess, onClose]
  );

  // Handle scan error
  const handleScanError = useCallback((error: any) => {
    setScanError("Could not read QR code. Please try again.");
  }, []);

  // Get available video devices
  const getVideoDevices = useCallback(async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput"
      );
      setVideoDevices(videoDevices);
      if (videoDevices.length > 0) {
        setSelectedDeviceId(videoDevices[0].deviceId);
      }
    } catch (error) {
      setSelectedDeviceId("");
    }
  }, []);

  // Initialize camera scanner
  const startCameraScanning = useCallback(async () => {
    try {
      setIsScanning(true);
      setScanResult(null);
      setScanError(null);
      if (!codeReader.current) {
        codeReader.current = new BrowserQRCodeReader();
      }
      if (videoRef.current) {
        await codeReader.current.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current,
          (result, error) => {
            if (result) {
              handleScanSuccess(result.getText());
            }
            if (error && !error.message?.includes("No QR code found")) {
              handleScanError(error);
            }
          }
        );
      }
    } catch (error) {
      setIsScanning(false);
      setScanError("Error starting camera.");
    }
  }, [selectedDeviceId, handleScanSuccess, handleScanError]);

  // Handle file upload
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setScanResult(null);
      setScanError(null);
      if (!codeReader.current) {
        codeReader.current = new BrowserQRCodeReader();
      }
      const result = await codeReader.current.decodeFromImageUrl(
        URL.createObjectURL(file)
      );
      handleScanSuccess(result.getText());
    } catch (error) {
      setScanError(
        "Could not read QR code from the selected image. Please try another image."
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    getVideoDevices();
    return () => {
      if (codeReader.current) {
        codeReader.current.reset();
      }
    };
  }, [getVideoDevices]);

  // Start scanning when component mounts or mode changes
  useEffect(() => {
    if (scanMode === "camera" && selectedDeviceId) {
      startCameraScanning();
    }
  }, [scanMode, startCameraScanning, selectedDeviceId]);

  const stopScanning = () => {
    setIsScanning(false);
    if (codeReader.current) {
      codeReader.current.reset();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-card via-card to-card/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-r from-primary/15 via-primary/10 to-transparent">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg border border-primary/30">
              <QrCode className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">QR Scanner</h2>
              <p className="text-sm text-muted-foreground font-medium">
                Scan QR code for customer ID
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
            aria-label="Close scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {/* Mode Selection */}
          <div className="flex bg-muted/30 rounded-xl p-1 mb-6 border border-border/50">
            <button
              onClick={() => setScanMode("camera")}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                scanMode === "camera"
                  ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-primary shadow-lg border border-primary/20"
                  : "text-muted-foreground hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/20 hover:text-foreground"
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Camera</span>
            </button>
            <button
              onClick={() => setScanMode("upload")}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                scanMode === "upload"
                  ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-primary shadow-lg border border-primary/20"
                  : "text-muted-foreground hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/20 hover:text-foreground"
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload</span>
            </button>
          </div>
          {/* Scanner Area */}
          <div className="space-y-4">
            {scanMode === "camera" && (
              <div>
                <video
                  ref={videoRef}
                  className={`w-full rounded-xl border border-border/50 shadow-lg ${
                    isScanning ? "block" : "hidden"
                  }`}
                  style={{ maxHeight: "300px" }}
                />
                {!isScanning && !scanResult && (
                  <div className="bg-gradient-to-br from-muted/30 to-muted/10 backdrop-blur-sm rounded-xl p-8 text-center border border-border/50 shadow-inner">
                    <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg border border-primary/30 mx-auto mb-4">
                      <Camera className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-foreground font-medium mb-4">
                      Camera scanner ready
                    </p>
                    {videoDevices.length > 1 && (
                      <select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        className="mb-4 px-4 py-2 bg-background border border-border rounded-lg text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-200"
                      >
                        {videoDevices.map((device) => (
                          <option key={device.deviceId} value={device.deviceId}>
                            {device.label ||
                              `Camera ${device.deviceId.slice(0, 8)}...`}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="space-y-2">
                      <button
                        onClick={startCameraScanning}
                        className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                      >
                        Start Scanning
                      </button>
                    </div>
                  </div>
                )}
                {isScanning && (
                  <div className="mt-4 text-center">
                    <button
                      onClick={stopScanning}
                      className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                      Stop Scanning
                    </button>
                  </div>
                )}
              </div>
            )}
            {scanMode === "upload" && (
              <div>
                <div className="bg-gradient-to-br from-muted/30 to-muted/10 backdrop-blur-sm rounded-xl p-8 text-center border-2 border-dashed border-border/50 shadow-inner">
                  <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg border border-primary/30 mx-auto mb-4">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-foreground font-medium mb-4">
                    Upload an image with QR code
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground px-6 py-3 rounded-xl font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    disabled={false}
                  >
                    Choose Image
                  </button>
                </div>
              </div>
            )}
            {/* Scan Result */}
            {scanResult && (
              <div className="rounded-xl p-6 shadow-lg border bg-gradient-to-r from-green-50/50 via-green-50/30 to-transparent border-green-200/50 backdrop-blur-sm">
                <div className="flex items-start space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-gradient-to-br from-green-500 to-green-600">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg text-green-800">Success!</p>
                    <p className="text-sm mt-1 font-medium text-green-700">
                      {scanResult}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={onClose}
                    className="px-6 py-2 text-sm rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
            {scanError && (
              // text-primary shadow-lg border border-primary/20
              <div className="rounded-xl p-6 shadow-lg border border-primary/20 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent  backdrop-blur-sm">
                <div className="flex items-start space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg shadow-lg bg-primary/20 to-transparent">
                    <AlertCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg text-red-400">Error</p>
                    <p className="text-sm mt-1 font-medium text-grey-800">
                      {scanError}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
