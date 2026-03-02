import React, { useState } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Tabs,
  Tab,
  Button,
  Input,
  Select,
  SelectItem,
  Chip,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Modal,
  ModalContent,
  useDisclosure,
} from '@heroui/react';
import {
  Package,
  QrCode,
  Printer,
  Download,
  Scan,
  Plus,
  TrendingUp,
  CheckCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { QRCodeGenerator } from '../components/warehouse/QRCodeGenerator';
import { QRCodeScanner } from '../components/warehouse/QRCodeScanner';

interface WarehouseShipment {
  id: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  freightType: string;
  weight: number;
  status: 'PENDING' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED';
  createdAt: string;
  qrGenerated: boolean;
  scanned: boolean;
  scannedBy?: string;
  scannedAt?: string;
}

interface ScannedData {
  trackingNumber?: string;
  shipmentId?: string;
  origin?: string;
  destination?: string;
  generatedAt?: string;
  platform?: string;
  rawData?: string;
}

export const WarehouseOperationsPage: React.FC = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedShipment, setSelectedShipment] = useState<WarehouseShipment | null>(null);
  const [shipments, setShipments] = useState<WarehouseShipment[]>([
    {
      id: '1',
      trackingNumber: 'GLX-26-ABC12',
      origin: 'Kampala, Uganda',
      destination: 'Dar es Salaam, Tanzania',
      freightType: 'AIR',
      weight: 45.5,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      qrGenerated: false,
      scanned: false,
    },
    {
      id: '2',
      trackingNumber: 'GLX-26-DEF34',
      origin: 'Nairobi, Kenya',
      destination: 'Kampala, Uganda',
      freightType: 'ROAD',
      weight: 120,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
      qrGenerated: true,
      scanned: true,
      scannedBy: 'warehousing@globex.com',
      scannedAt: new Date().toISOString(),
    },
  ]);
  const [scannedHistory, setScannedHistory] = useState<(ScannedData & { timestamp: Date })[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('');

  const handleGenerateQR = (shipment: WarehouseShipment) => {
    setSelectedShipment(shipment);
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipment.id ? { ...s, qrGenerated: true } : s
      )
    );
    onOpen();
  };

  const handleScanData = (data: ScannedData) => {
    const timestamp = new Date();
    setScannedHistory((prev) => [
      { ...data, timestamp },
      ...prev.slice(0, 24),
    ]);

    // Find and update shipment if tracking number matches
    if (data.trackingNumber) {
      setShipments((prev) =>
        prev.map((s) =>
          s.trackingNumber === data.trackingNumber
            ? {
                ...s,
                scanned: true,
                scannedBy: 'warehouse-operator',
                scannedAt: timestamp.toISOString(),
              }
            : s
        )
      );
    }
  };

  const filteredShipments = filterStatus
    ? shipments.filter((s) => s.status === filterStatus)
    : shipments;

  const stats = {
    total: shipments.length,
    pending: shipments.filter((s) => s.status === 'PENDING').length,
    ready: shipments.filter((s) => s.qrGenerated && !s.scanned).length,
    processed: shipments.filter((s) => s.scanned).length,
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-light-bg dark:bg-dark-bg p-6 space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <div className="flex items-center gap-3">
          <Package className="w-8 h-8 text-orange-primary" />
          <h1 className="text-4xl font-bold text-light-text">
            Warehouse Operations
          </h1>
        </div>
        <p className="text-light-text-secondary">
          Manage shipments, generate QR codes, and process warehouse operations
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        {[
          {
            label: 'Total Shipments',
            value: stats.total,
            icon: Package,
            color: 'text-orange-primary',
          },
          {
            label: 'Pending',
            value: stats.pending,
            icon: TrendingUp,
            color: 'text-warning',
          },
          {
            label: 'Ready to Dispatch',
            value: stats.ready,
            icon: QrCode,
            color: 'text-blue-primary',
          },
          {
            label: 'Processed',
            value: stats.processed,
            icon: CheckCircle,
            color: 'text-success',
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="neomorph-card">
              <CardBody className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-grey-100 dark:bg-grey-800`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-light-text-secondary uppercase font-semibold">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-light-text mt-1">
                    {stat.value}
                  </p>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs
          selectedKey={activeTab}
          onSelectionChange={(key) => setActiveTab(key as string)}
          color="warning"
          variant="underlined"
          classNames={{
            tabList: 'gap-6 w-full relative rounded-none p-0 border-b border-divider',
            cursor: 'w-full bg-warning',
            tab: 'max-w-fit px-0 h-12',
            tabContent: 'group-data-[selected=true]:text-warning',
          }}
        >
          {/* Overview Tab */}
          <Tab key="overview" title="Overview">
            <div className="space-y-6 mt-6">
              {/* Shipments Table */}
              <Card className="neomorph-card">
                <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
                  <div className="flex items-center justify-between w-full gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-light-text">
                        Active Shipments
                      </h3>
                      <p className="text-sm text-light-text-secondary mt-1">
                        {filteredShipments.length} shipments
                      </p>
                    </div>
                    <Select
                      label="Filter by Status"
                      selectedKeys={filterStatus ? [filterStatus] : []}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="max-w-xs"
                    >
                      <SelectItem key="">All Status</SelectItem>
                      <SelectItem key="PENDING">Pending</SelectItem>
                      <SelectItem key="CONFIRMED">Confirmed</SelectItem>
                      <SelectItem key="PACKED">Packed</SelectItem>
                      <SelectItem key="DISPATCHED">Dispatched</SelectItem>
                    </Select>
                  </div>
                </CardHeader>

                <CardBody className="p-0">
                  <Table
                    aria-label="Warehouse shipments table"
                    className="neomorph-table"
                    classNames={{
                      table: 'text-sm',
                      tr: 'border-b border-grey-200 dark:border-grey-700',
                    }}
                  >
                    <TableHeader>
                      <TableColumn className="text-light-text font-semibold">
                        Tracking #
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        Route
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        Type
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        Status
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        QR Code
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        Scanned
                      </TableColumn>
                      <TableColumn className="text-light-text font-semibold">
                        Actions
                      </TableColumn>
                    </TableHeader>
                    <TableBody>
                      {filteredShipments.map((shipment) => (
                        <TableRow key={shipment.id}>
                          <TableCell>
                            <code className="text-orange-primary font-bold text-xs">
                              {shipment.trackingNumber}
                            </code>
                          </TableCell>
                          <TableCell className="text-sm text-light-text-secondary">
                            {shipment.origin} → {shipment.destination}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="sm"
                              variant="flat"
                              color={
                                shipment.freightType === 'AIR'
                                  ? 'primary'
                                  : shipment.freightType === 'ROAD'
                                  ? 'warning'
                                  : 'secondary'
                              }
                            >
                              {shipment.freightType}
                            </Chip>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="sm"
                              variant="flat"
                              color={
                                shipment.status === 'DISPATCHED'
                                  ? 'success'
                                  : shipment.status === 'PACKED'
                                  ? 'primary'
                                  : 'warning'
                              }
                            >
                              {shipment.status}
                            </Chip>
                          </TableCell>
                          <TableCell>
                            {shipment.qrGenerated ? (
                              <Chip
                                size="sm"
                                startContent={<CheckCircle className="w-3 h-3" />}
                                color="success"
                                variant="flat"
                              >
                                Generated
                              </Chip>
                            ) : (
                              <Chip
                                size="sm"
                                variant="flat"
                                color="default"
                              >
                                Pending
                              </Chip>
                            )}
                          </TableCell>
                          <TableCell>
                            {shipment.scanned ? (
                              <Chip
                                size="sm"
                                startContent={<CheckCircle className="w-3 h-3" />}
                                color="success"
                                variant="flat"
                              >
                                ✓
                              </Chip>
                            ) : (
                              <Chip size="sm" variant="flat" color="default">
                                -
                              </Chip>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              isIconOnly
                              size="sm"
                              variant="light"
                              onClick={() => handleGenerateQR(shipment)}
                              title="Generate QR Code"
                            >
                              <QrCode className="w-4 h-4 text-orange-primary" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardBody>
              </Card>
            </div>
          </Tab>

          {/* QR Generator Tab */}
          <Tab key="generate" title="Generate QR Codes">
            <div className="mt-6">
              {selectedShipment ? (
                <QRCodeGenerator
                  trackingNumber={selectedShipment.trackingNumber}
                  shipmentId={selectedShipment.id}
                  origin={selectedShipment.origin}
                  destination={selectedShipment.destination}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <QrCode className="w-12 h-12 text-grey-300 dark:text-grey-600" />
                  <p className="text-light-text-secondary">
                    Select a shipment to generate QR code
                  </p>
                  <Button
                    color="warning"
                    variant="flat"
                    onClick={() => setActiveTab('overview')}
                  >
                    View Shipments
                  </Button>
                </div>
              )}
            </div>
          </Tab>

          {/* Scanner Tab */}
          <Tab key="scanner" title="QR Code Scanner">
            <div className="mt-6">
              <QRCodeScanner
                onScan={handleScanData}
                label="Scan Shipment QR Code"
                isWarehouse={true}
              />
            </div>
          </Tab>

          {/* Scan History Tab */}
          <Tab key="history" title="Scan History">
            <div className="space-y-4 mt-6">
              {scannedHistory.length > 0 ? (
                scannedHistory.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="neomorph-card">
                      <CardBody className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-grey-500 uppercase">
                              Tracking Number
                            </p>
                            <p className="text-sm font-mono font-bold text-light-text mt-1">
                              {item.trackingNumber || 'N/A'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-grey-500 uppercase">
                              Scanned At
                            </p>
                            <p className="text-sm text-light-text mt-1">
                              {item.timestamp.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-grey-500 uppercase">
                              Route
                            </p>
                            <p className="text-sm text-light-text mt-1">
                              {item.origin && item.destination
                                ? `${item.origin} → ${item.destination}`
                                : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card className="neomorph-card bg-grey-100 dark:bg-grey-800">
                  <CardBody className="p-6 text-center">
                    <p className="text-light-text-secondary">
                      No scans recorded yet
                    </p>
                  </CardBody>
                </Card>
              )}
            </div>
          </Tab>
        </Tabs>
      </motion.div>

      {/* QR Preview Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
        <ModalContent>
          {(onClose) => (
            <>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                {selectedShipment && (
                  <>
                    <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
                      <h3 className="text-lg font-semibold text-light-text">
                        QR Code - {selectedShipment.trackingNumber}
                      </h3>
                    </CardHeader>
                    <CardBody className="p-6">
                      <QRCodeGenerator
                        trackingNumber={selectedShipment.trackingNumber}
                        shipmentId={selectedShipment.id}
                        origin={selectedShipment.origin}
                        destination={selectedShipment.destination}
                      />
                    </CardBody>
                  </>
                )}
              </motion.div>
            </>
          )}
        </ModalContent>
      </Modal>
    </motion.div>
  );
};

export default WarehouseOperationsPage;
