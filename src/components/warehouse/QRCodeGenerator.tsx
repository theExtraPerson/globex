import React, { useState, useRef } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Spinner,
  Alert,
  Tabs,
  Tab,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from '@heroui/react';
import {
  QrCode,
  Download,
  Copy,
  Check,
  AlertCircle,
  Loader,
  Package,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';

interface QRGeneratorProps {
  trackingNumber: string;
  shipmentId?: string;
  origin?: string;
  destination?: string;
  onGenerate?: (qrCode: string) => void;
}

export const QRCodeGenerator: React.FC<QRGeneratorProps> = ({
  trackingNumber,
  shipmentId,
  origin,
  destination,
  onGenerate,
}) => {
  const qrRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const qrData = {
    trackingNumber,
    shipmentId,
    origin,
    destination,
    generatedAt: new Date().toISOString(),
    platform: 'globex-freight',
  };

  const qrDataString = JSON.stringify(qrData);

  const handleDownload = () => {
    const element = qrRef.current?.querySelector('svg');
    if (element) {
      const link = document.createElement('a');
      const svgData = new XMLSerializer().serializeToString(element);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        link.href = canvas.toDataURL('image/png');
        link.download = `globex-qr-${trackingNumber}.png`;
        link.click();
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(qrDataString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <QrCode className="w-5 h-5 text-orange-primary" />
            <h3 className="text-lg font-semibold text-light-text">
              QR Code - {trackingNumber}
            </h3>
          </div>
          <p className="text-sm text-light-text-secondary mt-1">
            Scan for real-time shipment tracking and details
          </p>
        </CardHeader>

        <CardBody className="p-6">
          <div className="flex flex-col items-center justify-center gap-6">
            {/* QR Code Display */}
            <div
              ref={qrRef}
              className="p-6 bg-white rounded-lg shadow-lg"
            >
              <QRCodeSVG
                value={qrDataString}
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>

            {/* Tracking Number Display */}
            <div className="text-center">
              <p className="text-sm text-light-text-secondary uppercase font-semibold">
                Tracking Number
              </p>
              <p className="text-xl font-mono font-bold text-light-text mt-1">
                {trackingNumber}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 flex-wrap justify-center w-full">
              <Button
                isIconOnly
                variant="flat"
                className="bg-orange-100 dark:bg-orange-900/20 text-orange-primary hover:bg-orange-200 dark:hover:bg-orange-900/40"
                onClick={handleDownload}
                title="Download QR Code"
              >
                <Download className="w-5 h-5" />
              </Button>
              <Button
                isIconOnly
                variant="flat"
                className={`${
                  copied
                    ? 'bg-success/20 text-success'
                    : 'bg-blue-100 dark:bg-blue-900/20 text-blue-primary hover:bg-blue-200 dark:hover:bg-blue-900/40'
                }`}
                onClick={handleCopy}
                title="Copy QR Data"
              >
                {copied ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </Button>
            </div>

            {/* Data Info */}
            <div className="w-full">
              <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                Encoded Data
              </p>
              <div className="bg-grey-100 dark:bg-grey-800 rounded-lg p-3 text-left break-all text-xs text-light-text-secondary font-mono">
                {qrDataString}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
};

export default QRCodeGenerator;
