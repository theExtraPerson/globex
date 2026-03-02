import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Spinner,
  Alert,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Input,
} from '@heroui/react';
import {
  QrCode,
  Camera,
  X,
  CheckCircle,
  AlertCircle,
  Loader,
  BarChart3,
  Copy,
} from 'lucide-react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { motion } from 'framer-motion';

interface QRScannerProps {
  onScan?: (data: ScanData) => void;
  onError?: (error: string) => void;
  label?: string;
  isWarehouse?: boolean;
}

interface ScanData {
  trackingNumber?: string;
  shipmentId?: string;
  origin?: string;
  destination?: string;
  generatedAt?: string;
  platform?: string;
  rawData?: string;
}

export const QRCodeScanner: React.FC<QRScannerProps> = ({
  onScan,
  onError,
  label = 'Scan QR Code',
  isWarehouse = false,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScannedData, setLastScannedData] = useState<ScanData | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Initialize scanner
  useEffect(() => {
    const initScanner = async () => {
      try {
        readerRef.current = new BrowserMultiFormatReader();
        const devices = await readerRef.current.listVideoInputDevices();
        setDevices(devices);
        if (devices.length > 0) {
          setDeviceId(devices[0].deviceId);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to initialize scanner';
        setError(errorMsg);
        onError?.(errorMsg);
      }
    };

    initScanner();

    return () => {
      if (readerRef.current) {
        readerRef.current.reset();
      }
    };
  }, [onError]);

  // Start scanning
  const startScanning = async () => {
    if (!videoRef.current || !deviceId || !readerRef.current) return;

    try {
      setError(null);
      setIsScanning(true);

      await readerRef.current.decodeFromVideoDevice(deviceId, videoRef.current, (result, error) => {
        if (result) {
          const rawData = result.getText();
          let parsedData: ScanData = { rawData: rawData };

          try {
            parsedData = JSON.parse(rawData);
          } catch {
            // If not JSON, treat as tracking number
            parsedData = { trackingNumber: rawData };
          }

          setLastScannedData(parsedData);
          setScanHistory((prev) => [parsedData, ...prev.slice(0, 9)]);
          onScan?.(parsedData);

          // Beep sound
          playBeep();
        } else if (error && !(error instanceof NotFoundException)) {
          console.debug('Scan error:', error);
        }
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to start scanning';
      setError(errorMsg);
      setIsScanning(false);
      onError?.(errorMsg);
    }
  };

  // Stop scanning
  const stopScanning = async () => {
    try {
      if (readerRef.current) {
        await readerRef.current.reset();
      }
      setIsScanning(false);
    } catch (err) {
      console.error('Error stopping scanner:', err);
    }
  };

  // Play beep sound
  const playBeep = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  };

  // Change camera
  const changeCamera = async (newDeviceId: string) => {
    await stopScanning();
    setDeviceId(newDeviceId);
    setTimeout(() => startScanning(), 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <Card className="neomorph-card">
        <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-orange-primary" />
            <h3 className="text-lg font-semibold text-light-text">{label}</h3>
          </div>
          <p className="text-sm text-light-text-secondary mt-1">
            Position QR code in front of camera to scan
          </p>
        </CardHeader>

        <CardBody className="p-6 space-y-6">
          {/* Camera Selection */}
          {devices.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-light-text-secondary uppercase">
                Camera
              </label>
              <select
                value={deviceId || ''}
                onChange={(e) => changeCamera(e.target.value)}
                className="neomorph-input w-full"
              >
                {devices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${devices.indexOf(device) + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Video Stream */}
          <div className="relative w-full bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full aspect-video"
              style={{ display: isScanning ? 'block' : 'none' }}
            />
            {!isScanning && (
              <div className="w-full aspect-video bg-grey-900 flex items-center justify-center">
                <div className="text-center">
                  <QrCode className="w-12 h-12 text-grey-600 mx-auto mb-2" />
                  <p className="text-grey-400 text-sm">Camera inactive</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-2 flex-wrap">
            {!isScanning ? (
              <Button
                color="warning"
                variant="flat"
                className="font-semibold"
                startContent={<Camera className="w-4 h-4" />}
                onClick={startScanning}
              >
                Start Scanning
              </Button>
            ) : (
              <Button
                color="danger"
                variant="flat"
                className="font-semibold"
                startContent={<X className="w-4 h-4" />}
                onClick={stopScanning}
              >
                Stop Scanning
              </Button>
            )}
            {scanHistory.length > 0 && (
              <Button
                variant="flat"
                className="text-light-text-secondary"
                startContent={<BarChart3 className="w-4 h-4" />}
                onClick={onOpen}
              >
                History ({scanHistory.length})
              </Button>
            )}
          </div>

          {/* Error Alert */}
          {error && (
            <Alert
              color="danger"
              icon={<AlertCircle />}
              title="Scanner Error"
              description={error}
              onClose={() => setError(null)}
            />
          )}

          {/* Last Scanned Result */}
          {lastScannedData && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <Alert
                color="success"
                icon={<CheckCircle />}
                title="QR Code Scanned Successfully"
              />

              <Card className="bg-success/10 border border-success/20">
                <CardBody className="p-4 space-y-3">
                  {lastScannedData.trackingNumber && (
                    <div>
                      <p className="text-xs font-semibold text-light-text-secondary uppercase">
                        Tracking Number
                      </p>
                      <p className="text-sm font-mono font-bold text-light-text mt-1">
                        {lastScannedData.trackingNumber}
                      </p>
                    </div>
                  )}

                  {lastScannedData.shipmentId && (
                    <div>
                      <p className="text-xs font-semibold text-light-text-secondary uppercase">
                        Shipment ID
                      </p>
                      <p className="text-sm font-mono text-light-text mt-1">
                        {lastScannedData.shipmentId}
                      </p>
                    </div>
                  )}

                  {(lastScannedData.origin || lastScannedData.destination) && (
                    <div className="grid grid-cols-2 gap-2">
                      {lastScannedData.origin && (
                        <div>
                          <p className="text-xs font-semibold text-light-text-secondary uppercase">
                            Origin
                          </p>
                          <p className="text-sm text-light-text mt-1">
                            {lastScannedData.origin}
                          </p>
                        </div>
                      )}
                      {lastScannedData.destination && (
                        <div>
                          <p className="text-xs font-semibold text-light-text-secondary uppercase">
                            Destination
                          </p>
                          <p className="text-sm text-light-text mt-1">
                            {lastScannedData.destination}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {lastScannedData.rawData && !lastScannedData.trackingNumber && (
                    <div>
                      <p className="text-xs font-semibold text-light-text-secondary uppercase">
                        Raw Data
                      </p>
                      <div className="bg-light-surface dark:bg-dark-surface rounded p-2 mt-1 break-all text-xs font-mono text-light-text-secondary max-h-24 overflow-y-auto">
                        {lastScannedData.rawData}
                      </div>
                    </div>
                  )}
                </CardBody>
              </Card>
            </motion.div>
          )}
        </CardBody>
      </Card>

      {/* History Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} scrollBehavior="inside" size="lg">
        <ModalContent>
          <ModalHeader className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-orange-primary" />
            Scan History
          </ModalHeader>
          <ModalBody>
            {scanHistory.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {scanHistory.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="neomorph-card">
                      <CardBody className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            {item.trackingNumber ? (
                              <div>
                                <p className="text-xs font-semibold text-grey-500 uppercase">
                                  Tracking #
                                </p>
                                <p className="font-mono font-bold text-light-text mt-1">
                                  {item.trackingNumber}
                                </p>
                              </div>
                            ) : (
                              <div>
                                <p className="text-xs font-semibold text-grey-500 uppercase">
                                  Data
                                </p>
                                <p className="text-sm text-light-text-secondary mt-1 truncate">
                                  {item.rawData?.substring(0, 50)}...
                                </p>
                              </div>
                            )}
                            {item.origin && item.destination && (
                              <p className="text-xs text-light-text-secondary mt-2">
                                {item.origin} → {item.destination}
                              </p>
                            )}
                          </div>
                          <Chip size="sm" variant="flat" color="success">
                            #{index + 1}
                          </Chip>
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-light-text-secondary py-8">No scans yet</p>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </motion.div>
  );
};

export default QRCodeScanner;
