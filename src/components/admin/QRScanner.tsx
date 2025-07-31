"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  QrCode,
  X,
  CheckCircle,
  AlertCircle,
  Camera,
  Upload,
} from "lucide-react";
import { BrowserQRCodeReader } from "@zxing/library";
import { useEffect } from "react";
import { buildUrl, fetcher } from "@/api";

interface QRScannerProps {
  onClose: () => void;
  onScanSuccess?: (result: any) => void;
}

interface ScanResult {
  success: boolean;
  message: string;
  data?: any;
}

export function QRScanner({ onClose, onScanSuccess }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanMode, setScanMode] = useState<"camera" | "upload">("camera");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const codeReader = useRef<BrowserQRCodeReader | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);

  // Process QR code data
  const processQRCode = async (qrCodeData: string) => {
    try {
      setIsProcessing(true);
      setScanResult(null);

      // Make API call to mark ticket as used
      const response = await fetcher(buildUrl(`/order/scan-qr`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          qrCode: qrCodeData,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setScanResult({
          success: true,
          message: "Ticket successfully marked as used!",
          data: result,
        });
        onScanSuccess?.(result);
      } else {
        setScanResult({
          success: false,
          message: result.message || "Failed to process ticket",
          data: result,
        });
      }
    } catch (error) {
      console.error("Error processing QR code:", error);
      setScanResult({
        success: false,
        message: "Network error. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle successful scan
  const handleScanSuccess = useCallback((result: string) => {
    console.log("QR Code scanned:", result);

    // Stop scanning immediately after successful scan
    setIsScanning(false);
    if (codeReader.current) {
      codeReader.current.reset();
    }

    // Process the QR code
    processQRCode(result);
  }, []);

  // Handle scan error
  const handleScanError = useCallback((error: any) => {
    console.warn("QR Scan Error:", error);
  }, []);

  // Get available video devices
  const getVideoDevices = useCallback(async () => {
    try {
      // Request camera permissions first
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
      console.error("Error getting video devices:", error);
      // Set a fallback empty device ID to use default camera
      setSelectedDeviceId("");
    }
  }, []);

  // Initialize camera scanner
  const startCameraScanning = useCallback(async () => {
    try {
      setIsScanning(true);
      setScanResult(null);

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
            if (error) {
              // Don't log routine "not found" errors
              if (!error.message?.includes("No QR code found")) {
                handleScanError(error);
              }
            }
          }
        );
      }
    } catch (error) {
      console.error("Error starting camera:", error);
      setIsScanning(false);
    }
  }, [selectedDeviceId, handleScanSuccess, handleScanError]);

  // Handle file upload
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      setScanResult(null);

      if (!codeReader.current) {
        codeReader.current = new BrowserQRCodeReader();
      }

      const result = await codeReader.current.decodeFromImageUrl(
        URL.createObjectURL(file)
      );
      await processQRCode(result.getText());
    } catch (error) {
      console.error("Error scanning file:", error);
      setScanResult({
        success: false,
        message:
          "Could not read QR code from the selected image. Please try another image.",
      });
    } finally {
      setIsProcessing(false);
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

  const handleRetry = () => {
    setScanResult(null);
    if (scanMode === "camera") {
      startCameraScanning();
    }
  };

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
                Scan ticket QR codes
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
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Choose Image"}
                  </button>
                </div>
              </div>
            )}

            {/* Processing State */}
            {isProcessing && (
              <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-xl p-6 text-center border border-primary/20 shadow-lg">
                <div className="animate-spin w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full mx-auto mb-3"></div>
                <p className="text-primary font-semibold">
                  Processing ticket...
                </p>
              </div>
            )}

            {/* Scan Result */}
            {scanResult && (
              <div
                className={`rounded-xl p-6 shadow-lg border ${
                  scanResult.success
                    ? "bg-gradient-to-r from-green-50/50 via-green-50/30 to-transparent border-green-200/50 backdrop-blur-sm"
                    : "bg-gradient-to-r from-red-50/50 via-red-50/30 to-transparent border-red-200/50 backdrop-blur-sm"
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-lg shadow-lg ${
                      scanResult.success
                        ? "bg-gradient-to-br from-green-500 to-green-600"
                        : "bg-gradient-to-br from-red-500 to-red-600"
                    }`}
                  >
                    {scanResult.success ? (
                      <CheckCircle className="w-5 h-5 text-white" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-bold text-lg ${
                        scanResult.success ? "text-green-800" : "text-red-800"
                      }`}
                    >
                      {scanResult.success ? "Success!" : "Error"}
                    </p>
                    <p
                      className={`text-sm mt-1 font-medium ${
                        scanResult.success ? "text-green-700" : "text-red-700"
                      }`}
                    >
                      {scanResult.message}
                    </p>
                    {scanResult.data && (
                      <div className="mt-3">
                        <details className="cursor-pointer">
                          <summary className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                            View API Response
                          </summary>
                          <pre className="mt-2 p-3 bg-background/50 backdrop-blur-sm border border-border/50 rounded-lg text-xs overflow-auto text-foreground">
                            {JSON.stringify(scanResult.data, null, 2)}
                          </pre>
                        </details>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  {!scanResult.success && (
                    <button
                      onClick={handleRetry}
                      className="px-4 py-2 text-sm bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg font-medium transition-all duration-200 border border-border/50"
                    >
                      Try Again
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className={`px-6 py-2 text-sm rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg ${
                      scanResult.success
                        ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                        : "bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white"
                    }`}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
