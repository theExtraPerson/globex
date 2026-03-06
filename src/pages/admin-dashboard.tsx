import React, { useState } from 'react';
import {
    Card,
    CardBody,
    CardHeader,
    Button,
    Input,
    Spinner,
    Select,
    SelectItem,
    Pagination,
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Chip,
    User as UserComponent,
} from '@heroui/react';
import {
    Search,
    Filter,
    Package,
    TrendingUp,
    CheckCircle,
    AlertCircle,
    MoreVertical,
    Calendar,
    MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGetShipments } from '../hooks/useShipments';
import { Footer } from '../components/footer';

export const AdminDashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch all shipments (backend should return all for admin)
    const {
        data: shipmentsResponse,
        isLoading: loading,
        error,
    } = useGetShipments(page - 1, pageSize, statusFilter || undefined);

    const shipments = shipmentsResponse?.data || [];
    const totalPages = shipmentsResponse?.meta?.totalPages || 1;
    const totalItems = shipmentsResponse?.meta?.total || 0;

    // Simple stats calculation from current page or meta if available
    // In a real app, these would come from a dedicated stats hook
    const stats = [
        { label: 'Total Shipments', value: totalItems, icon: Package, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/20' },
        { label: 'In Transit', value: shipments.filter((s: any) => s.status === 'IN_TRANSIT').length, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/20' },
        { label: 'Delivered', value: shipments.filter((s: any) => s.status === 'DELIVERED').length, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/20' },
        { label: 'Pending', value: shipments.filter((s: any) => s.status === 'PENDING').length, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/20' },
    ];

    const handleTrackShipment = (trackingNumber: string) => {
        navigate(`/tracking?trackingNumber=${trackingNumber}`);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="min-h-screen bg-background"
        >
            <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
                {/* Header */}
                <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-black uppercase tracking-tighter text-foreground">
                            Admin <span className="text-accent-orange">Dashboard</span>
                        </h1>
                        <p className="text-muted-foreground mt-2">Manage all shipments and logistics operations across the platform.</p>
                    </div>
                    <div className="flex gap-2">
                        <Button color="primary" variant="shadow" startContent={<Package className="w-4 h-4" />}>
                            Export Report
                        </Button>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, i) => (
                        <Card key={i} className="border-none shadow-brutal bg-card">
                            <CardBody className="flex flex-row items-center gap-4 p-6">
                                <div className={`p-4 rounded-xl ${stat.bg}`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                                    <p className="text-2xl font-black">{stat.value}</p>
                                </div>
                            </CardBody>
                        </Card>
                    ))}
                </motion.div>

                {/* Filters & Table */}
                <motion.div variants={itemVariants} className="space-y-4">
                    <Card className="border-none shadow-brutal">
                        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">
                            <div className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-accent-orange" />
                                <h2 className="text-xl font-bold uppercase tracking-tight">Active Shipments</h2>
                            </div>
                            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                                <Input
                                    isClearable
                                    placeholder="Search tracking #..."
                                    startContent={<Search className="w-4 h-4 text-muted-foreground" />}
                                    value={searchQuery}
                                    onValueChange={setSearchQuery}
                                    className="w-full md:w-64"
                                />
                                <Select
                                    placeholder="Filter Status"
                                    selectedKeys={statusFilter ? [statusFilter] : []}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full md:w-48"
                                    startContent={<Filter className="w-4 h-4" />}
                                >
                                    <SelectItem key="">All Status</SelectItem>
                                    <SelectItem key="PENDING">Pending</SelectItem>
                                    <SelectItem key="IN_TRANSIT">In Transit</SelectItem>
                                    <SelectItem key="DELIVERED">Delivered</SelectItem>
                                </Select>
                            </div>
                        </CardHeader>
                        <CardBody className="p-0 overflow-x-auto">
                            {loading ? (
                                <div className="flex justify-center p-20">
                                    <Spinner size="lg" color="warning" />
                                </div>
                            ) : (
                                <Table
                                    aria-label="Shipments management table"
                                    variant="flat"
                                    className="min-w-[800px]"
                                >
                                    <TableHeader>
                                        <TableColumn>TRACKING NUMBER</TableColumn>
                                        <TableColumn>RECIPIENT / ROUTE</TableColumn>
                                        <TableColumn>DATE</TableColumn>
                                        <TableColumn>STATUS</TableColumn>
                                        <TableColumn>ACTIONS</TableColumn>
                                    </TableHeader>
                                    <TableBody emptyContent="No shipments found matching your criteria.">
                                        {shipments.map((shipment: any) => (
                                            <TableRow key={shipment.id} className="border-b border-divider hover:bg-muted/50 transition-colors">
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-mono font-bold text-accent-orange">{shipment.trackingNumber}</span>
                                                        <span className="text-xs text-muted-foreground">{shipment.id.slice(0, 8)}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-semibold text-sm">{shipment.recipientName || 'Not Assigned'}</span>
                                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <MapPin className="w-3 h-3" />
                                                            <span>{shipment.origin} → {shipment.destination}</span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <Calendar className="w-4 h-4 text-muted-foreground" />
                                                        {new Date(shipment.createdAt).toLocaleDateString()}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        variant="flat"
                                                        color={
                                                            shipment.status === 'DELIVERED' ? 'success' :
                                                                shipment.status === 'IN_TRANSIT' ? 'warning' :
                                                                    shipment.status === 'PENDING' ? 'danger' : 'default'
                                                        }
                                                        size="sm"
                                                        className="font-bold uppercase tracking-wider text-[10px]"
                                                    >
                                                        {shipment.status}
                                                    </Chip>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="light"
                                                            onClick={() => handleTrackShipment(shipment.trackingNumber)}
                                                        >
                                                            Track
                                                        </Button>
                                                        <Button size="sm" isIconOnly variant="light">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardBody>
                        <div className="p-4 flex justify-between items-center border-t border-divider">
                            <span className="text-sm text-muted-foreground">Showing {shipments.length} of {totalItems} shipments</span>
                            {totalPages > 1 && (
                                <Pagination
                                    total={totalPages}
                                    page={page}
                                    onChange={setPage}
                                    color="warning"
                                    size="sm"
                                />
                            )}
                        </div>
                    </Card>
                </motion.div>
            </div>
            <Footer />
            <style>{`
        .shadow-brutal {
          box-shadow: 6px 6px 0px 0px rgba(0,0,0,1);
          border: 2px solid black !important;
        }
        .dark .shadow-brutal {
          box-shadow: 6px 6px 0px 0px rgba(255,255,255,0.1);
          border: 2px solid rgba(255,255,255,0.1) !important;
        }
      `}</style>
        </motion.div>
    );
};

export default AdminDashboardPage;
