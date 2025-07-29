"use client";

import { useState } from "react";
import { QRScanner } from "@/components/admin/QRScanner";
import { QrCode, CheckCircle, AlertTriangle } from "lucide-react";

export default function QRTestPage() {
  const [showScanner, setShowScanner] = useState(false);
  const [scanResults, setScanResults] = useState<any[]>([]);

  const handleScanSuccess = (result: any) => {
    console.log("Scan result:", result);
    setScanResults(prev => [
      {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        result,
        success: true
      },
      ...prev
    ]);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center space-x-3">
            <QrCode className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">QR Code Scanner Test</h1>
              <p className="text-blue-100">Test the QR scanner functionality for ticket validation</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Scanner Controls */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Scanner Controls</h2>
            <div className="flex gap-4">
              <button
                onClick={() => setShowScanner(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <QrCode className="w-5 h-5" />
                <span>Open QR Scanner</span>
              </button>
              <button
                onClick={() => setScanResults([])}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Clear Results
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="mb-8 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Test</h3>
            <ul className="text-blue-800 space-y-1">
              <li>• Click "Open QR Scanner" to start scanning</li>
              <li>• Use either camera mode to scan QR codes live</li>
              <li>• Or use upload mode to scan from image files</li>
              <li>• The scanner will call the API: <code className="bg-blue-200 px-1 rounded">https://benestjs-production.up.railway.app/order/scan-qr</code></li>
              <li>• Results will appear below after scanning</li>
            </ul>
          </div>

          {/* Scan Results */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Scan Results ({scanResults.length})</h2>
            
            {scanResults.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p>No scans yet. Click "Open QR Scanner" to start testing.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scanResults.map((scan) => (
                  <div 
                    key={scan.id} 
                    className={`p-4 rounded-lg border ${
                      scan.success 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        {scan.success ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <AlertTriangle className="w-6 h-6 text-red-600" />
                        )}
                        <div>
                          <p className={`font-medium ${
                            scan.success ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {scan.success ? 'Ticket Validated Successfully' : 'Validation Failed'}
                          </p>
                          <p className="text-sm text-gray-600">{scan.timestamp}</p>
                        </div>
                      </div>
                    </div>
                    
                    {scan.result && (
                      <div className="mt-4">
                        <details className="cursor-pointer">
                          <summary className="text-sm font-medium text-gray-700 hover:text-gray-900">
                            View API Response
                          </summary>
                          <pre className="mt-2 p-3 bg-white border rounded text-xs overflow-auto">
                            {JSON.stringify(scan.result, null, 2)}
                          </pre>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onClose={() => setShowScanner(false)}
          onScanSuccess={handleScanSuccess}
        />
      )}
    </div>
  );
}
