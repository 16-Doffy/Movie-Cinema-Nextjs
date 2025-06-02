"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Camera, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  QrCode,
  RotateCcw,
  Keyboard,
  Search
} from "lucide-react";
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/library";
import { Ticket } from "@/types";

interface QRScannerProps {
  onScanResult: (ticketId: string) => Promise<{ success: boolean; message: string; ticket?: Ticket }>;
  onClose: () => void;
}

export function QRScanner({ onScanResult, onClose }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    type: 'success' | 'error' | null;
    message: string;
    ticket?: Ticket;
  }>({ type: null, message: '', ticket: undefined });
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [codeReader, setCodeReader] = useState<BrowserMultiFormatReader | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  
  // Manual entry state
  const [mode, setMode] = useState<'scan' | 'manual'>('scan');
  const [manualCode, setManualCode] = useState('');
  const [isProcessingManual, setIsProcessingManual] = useState(false);

  useEffect(() => {
    const reader = new BrowserMultiFormatReader();
    setCodeReader(reader);

    // Get available video devices
    navigator.mediaDevices.enumerateDevices()
      .then((devices) => {
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        setAvailableDevices(videoDevices);
        if (videoDevices.length > 0) {
          setSelectedDeviceId(videoDevices[0].deviceId);
        }
      })
      .catch((error) => {
        console.error('Error getting devices:', error);
      });

    return () => {
      reader.reset();
    };
  }, []);

  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop()); // Stop the stream immediately
      setHasPermission(true);
    } catch (error) {
      console.error('Camera permission denied:', error);
      setHasPermission(false);
    }
  };

  const startScanning = async () => {
    if (!codeReader || !videoRef.current) return;

    setIsScanning(true);
    setScanResult({ type: null, message: '', ticket: undefined });

    try {
      await codeReader.decodeFromVideoDevice(
        selectedDeviceId,
        videoRef.current,
        async (result, error) => {
          if (result) {
            // Successfully scanned a code
            const scannedText = result.getText();
            console.log('Scanned:', scannedText);
            
            // Stop scanning temporarily while processing
            codeReader.reset();
            setIsScanning(false);

            // Process the scanned ticket ID
            const response = await onScanResult(scannedText);
            
            if (response.success) {
              setScanResult({
                type: 'success',
                message: response.message,
                ticket: response.ticket
              });
              
              // Auto-close after 3 seconds on success
              setTimeout(() => {
                onClose();
              }, 3000);
            } else {
              setScanResult({
                type: 'error',
                message: response.message
              });
            }
          } else if (error && !(error instanceof NotFoundException)) {
            console.error('Scanner error:', error);
          }
        }
      );
    } catch (error) {
      console.error('Failed to start scanner:', error);
      setIsScanning(false);
      setScanResult({
        type: 'error',
        message: 'Failed to start camera. Please check permissions.'
      });
    }
  };

  const stopScanning = () => {
    if (codeReader) {
      codeReader.reset();
    }
    setIsScanning(false);
  };

  const restartScanning = () => {
    setScanResult({ type: null, message: '', ticket: undefined });
    startScanning();
  };

  const handleManualSubmit = async () => {
    if (!manualCode.trim()) {
      setScanResult({
        type: 'error',
        message: 'Please enter a ticket code'
      });
      return;
    }

    setIsProcessingManual(true);
    setScanResult({ type: null, message: '', ticket: undefined });

    try {
      const response = await onScanResult(manualCode.trim());
      
      if (response.success) {
        setScanResult({
          type: 'success',
          message: response.message,
          ticket: response.ticket
        });
        setManualCode('');
        
        // Auto-close after 3 seconds on success
        setTimeout(() => {
          onClose();
        }, 3000);
      } else {
        setScanResult({
          type: 'error',
          message: response.message
        });
      }
    } catch (error) {
      console.error('Error processing manual entry:', error);
      setScanResult({
        type: 'error',
        message: 'Error processing ticket code. Please try again.'
      });
    } finally {
      setIsProcessingManual(false);
    }
  };

  const handleModeSwitch = (newMode: 'scan' | 'manual') => {
    // Stop scanning when switching modes
    if (isScanning) {
      stopScanning();
    }
    
    // Clear results and manual input when switching
    setScanResult({ type: null, message: '', ticket: undefined });
    setManualCode('');
    setMode(newMode);
  };

  useEffect(() => {
    if (hasPermission === null && mode === 'scan') {
      requestCameraPermission();
    }
  }, [hasPermission, mode]);

  useEffect(() => {
    return () => {
      if (codeReader) {
        codeReader.reset();
      }
    };
  }, [codeReader]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto shadow-2xl border border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-card via-card to-card/95">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
              {mode === 'scan' ? (
                <QrCode className="h-5 w-5 text-primary" />
              ) : (
                <Keyboard className="h-5 w-5 text-primary" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">
                {mode === 'scan' ? 'QR/Barcode Scanner' : 'Manual Ticket Entry'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {mode === 'scan' ? 'Scan ticket to mark as used' : 'Enter ticket code manually'}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onClose}
            className="hover:bg-muted transition-all duration-300"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Mode Selector */}
        <div className="px-6 pt-4">
          <div className="flex items-center bg-muted/50 rounded-lg p-1">
            <Button
              variant={mode === 'scan' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleModeSwitch('scan')}
              className={`flex-1 transition-all duration-300 ${
                mode === 'scan'
                  ? 'bg-gradient-to-r from-primary to-primary/90 shadow-md'
                  : 'hover:bg-muted'
              }`}
            >
              <QrCode className="h-4 w-4 mr-2" />
              Scan Code
            </Button>
            <Button
              variant={mode === 'manual' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleModeSwitch('manual')}
              className={`flex-1 transition-all duration-300 ${
                mode === 'manual'
                  ? 'bg-gradient-to-r from-primary to-primary/90 shadow-md'
                  : 'hover:bg-muted'
              }`}
            >
              <Keyboard className="h-4 w-4 mr-2" />
              Manual Entry
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {mode === 'manual' ? (
            // Manual Entry Mode
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">
                  Ticket Code (ID, Barcode, or QR Code):
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isProcessingManual) {
                        handleManualSubmit();
                      }
                    }}
                    placeholder="Enter ticket ID, barcode, or QR code data..."
                    className="w-full p-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300"
                    disabled={isProcessingManual}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Enter the ticket ID, barcode number, or QR code content manually
                </p>
              </div>

              <Button
                onClick={handleManualSubmit}
                disabled={!manualCode.trim() || isProcessingManual}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessingManual ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                {isProcessingManual ? 'Processing...' : 'Process Ticket'}
              </Button>
            </div>
          ) : (
            // Scanner Mode
            <>
              {hasPermission === null && (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
                  <p className="text-muted-foreground">Requesting camera permission...</p>
                </div>
              )}

              {hasPermission === false && (
                <div className="text-center py-8 space-y-4">
                  <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
                  <div>
                    <h4 className="text-lg font-semibold text-foreground">Camera Permission Required</h4>
                    <p className="text-muted-foreground">
                      Please allow camera access to scan QR codes and barcodes.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Or switch to manual entry mode to enter ticket codes manually.
                    </p>
                  </div>
                  <Button onClick={requestCameraPermission} className="bg-primary hover:bg-primary/90">
                    <Camera className="h-4 w-4 mr-2" />
                    Grant Camera Permission
                  </Button>
                </div>
              )}

              {hasPermission === true && (
                <div className="space-y-6">
                  {/* Camera Selection */}
                  {availableDevices.length > 1 && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Camera:</label>
                      <select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        className="w-full p-2 bg-background border border-border rounded-lg text-foreground"
                        disabled={isScanning}
                      >
                        {availableDevices.map((device) => (
                          <option key={device.deviceId} value={device.deviceId}>
                            {device.label || `Camera ${device.deviceId.slice(0, 8)}...`}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Video Preview */}
                  <div className="relative">
                    <video
                      ref={videoRef}
                      className="w-full h-64 bg-black rounded-lg object-cover"
                      playsInline
                      muted
                    />
                    
                    {/* Scanning Overlay */}
                    {isScanning && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-48 h-48 border-2 border-primary rounded-lg animate-pulse">
                          <div className="absolute inset-0 bg-primary/10 rounded-lg animate-pulse" />
                        </div>
                      </div>
                    )}

                    {/* Corner indicators */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-primary rounded-tl-lg" />
                    <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-primary rounded-tr-lg" />
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-primary rounded-bl-lg" />
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-primary rounded-br-lg" />
                  </div>

                  {/* Controls */}
                  <div className="flex justify-center space-x-3">
                    {!isScanning && !scanResult.type ? (
                      <Button onClick={startScanning} className="bg-primary hover:bg-primary/90">
                        <Camera className="h-4 w-4 mr-2" />
                        Start Scanning
                      </Button>
                    ) : isScanning ? (
                      <Button onClick={stopScanning} variant="outline">
                        <X className="h-4 w-4 mr-2" />
                        Stop Scanning
                      </Button>
                    ) : (
                      <Button onClick={restartScanning} variant="outline">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Scan Again
                      </Button>
                    )}
                  </div>

                  {/* Instructions */}
                  <div className="text-center text-sm text-muted-foreground space-y-1">
                    <p>Position the QR code or barcode within the frame</p>
                    <p>The scanner will automatically detect and process the code</p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Scan Result (shown in both modes) */}
          {scanResult.type && (
            <div className={`mt-6 p-4 rounded-lg border ${
              scanResult.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center space-x-2">
                {scanResult.type === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                )}
                <span className="font-medium">{scanResult.message}</span>
              </div>
              
              {scanResult.ticket && (
                <div className="mt-3 text-sm">
                  <p><strong>Ticket ID:</strong> {scanResult.ticket.id}</p>
                  <p><strong>Movie:</strong> {scanResult.ticket.movieTitle}</p>
                  <p><strong>Customer:</strong> {scanResult.ticket.memberName}</p>
                  <p><strong>Seat:</strong> {scanResult.ticket.seatNumber}</p>
                </div>
              )}
              
              {scanResult.type === 'success' && (
                <p className="text-sm mt-2 opacity-75">This window will close automatically in 3 seconds...</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 