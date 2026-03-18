/**
 * Admin Dashboard
 * Main dashboard with KPIs, charts, and real-time analytics
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Skeleton, Button, Chip } from '@heroui/react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Package,
  DollarSign,
  Clock,
  TrendingUp,
  MapPin,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useAdmin } from '../contexts/AdminContext';
import { AdminShipment, AdminQuote, Revenue } from '../types/admin';
import { dashboardService, DashboardMetrics } from '../services/dashboardService';

// Mock data generators
const generateRevenueTrend = (): Array<{ date: string; cad: number; ugx: number }> => {
  const data = [];
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      cad: Math.floor(Math.random() * 10000) + 5000,
      ugx: Math.floor(Math.random() * 50000000) + 20000000,
    });
  }
  return data;
};

const generateShipmentsByStatus = () => [
  { name: 'Pending', value: 24, color: '#FFA500' },
  { name: 'In Transit', value: 156, color: '#3B82F6' },
  { name: 'Delivered', value: 892, color: '#10B981' },
  { name: 'Cancelled', value: 12, color: '#EF4444' },
];

const generateShipmentsByType = () => [
  { type: 'Sea Freight', count: 456, percentage: 42 },
  { type: 'Air Freight', count: 324, percentage: 30 },
  { type: 'Road Transport', count: 218, percentage: 20 },
  { type: 'Rail Freight', count: 82, percentage: 8 },
];

const generateRecentActivities = () => [
  {
    id: '1',
    shipment: 'GLX-2024-001',
    type: 'delivered',
    location: 'Toronto, ON',
    time: '2 hours ago'
  },
  {
    id: '2',
    shipment: 'GLX-2024-002',
    type: 'customs',
    location: 'Dubai, AE',
    time: '4 hours ago'
  },
  {
    id: '3',
    shipment: 'GLX-2024-003',
    type: 'dispatched',
    location: 'Shanghai, CN',
    time: '6 hours ago'
  },
];

// ========== KEY METRIC CARD ==========

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  trend?: number;
  trendUp?: boolean;
  color: 'blue' | 'green' | 'orange' | 'red';
  index?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  icon,
  trend,
  trendUp = true,
  color,
  index = 0
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="p-6 bg-white dark:bg-gray-800 h-full hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
              {label}
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-2">
              {value}
            </h3>
            {subtext && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {subtext}
              </p>
            )}
          </div>
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]}`}
          >
            <div className="text-white">
              {icon}
            </div>
          </motion.div>
        </div>

        {trend !== undefined && (
          <div className="flex items-center gap-1">
            {trendUp ? (
              <ArrowUpRight size={16} className="text-green-500" />
            ) : (
              <ArrowDownLeft size={16} className="text-red-500" />
            )}
            <span className={`text-sm font-semibold ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '+' : ''}{trend}%
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">vs last month</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

// ========== MAIN DASHBOARD ==========

export const AdminDashboard: React.FC = () => {
  const { currentUser, canAccessCountry } = useAdmin();
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [revenueTrend, setRevenueTrend] = useState<any[]>([]);
  const [shipmentsByStatus, setShipmentsByStatus] = useState<any[]>([]);
  const [shipmentsByType, setShipmentsByType] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch all dashboard data in parallel
        const [dashboardMetrics, revenueData, statusBreakdown] = await Promise.all([
          dashboardService.getDashboardMetrics(currentUser?.country),
          dashboardService.getRevenueTrend(),
          dashboardService.getStatusBreakdown(),
        ]);

        setMetrics(dashboardMetrics);
        setRevenueTrend(revenueData);
        setShipmentsByStatus(statusBreakdown);
        setShipmentsByType(dashboardMetrics.shipmentsByType);
        setRecentActivities(dashboardMetrics.recentActivities.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
    
    // Auto-refresh every 30 seconds for real-time feel
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, [currentUser?.country]);

  if (error) {
    return (
      <div className="space-y-6">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <Button 
            size="sm" 
            color="primary" 
            variant="bordered"
            onClick={() => window.location.reload()}
            className="mt-2"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading || !metrics) {
    return (
      <div className="space-y-6">
        <Skeleton className="rounded-lg h-20 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="rounded-lg h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back, <span className="font-semibold">{currentUser?.name}</span>
          {currentUser?.role === 'DISPATCHER' && currentUser.country && (
            <span className="ml-2">• Managing {currentUser.country} operations</span>
          )}
        </p>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          index={0}
          label="Total Shipments"
          value={metrics.totalShipments.toLocaleString()}
          subtext={`${metrics.activeShipments.toLocaleString()} active`}
          icon={<Package size={24} />}
          trend={12}
          trendUp
          color="blue"
        />
        <MetricCard
          index={1}
          label="Revenue (CAD)"
          value={`$${metrics.revenue.cad.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext="Month to date"
          icon={<DollarSign size={24} />}
          trend={8}
          trendUp
          color="green"
        />
        <MetricCard
          index={2}
          label="Delivered"
          value={metrics.deliveredShipments.toLocaleString()}
          subtext={`${metrics.onTimeDeliveryRate.toFixed(1)}% on-time rate`}
          icon={<CheckCircle size={24} />}
          trend={5}
          trendUp
          color="green"
        />
        <MetricCard
          index={3}
          label="Pending Quotes"
          value="Loading..."
          subtext="Awaiting approval"
          icon={<AlertCircle size={24} />}
          color="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="p-6 bg-white dark:bg-gray-800">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Revenue Trend
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Last 30 days (CAD)
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                <XAxis
                  dataKey="date"
                  stroke="#999"
                  style={{ fontSize: '12px' }}
                />
                <YAxis stroke="#999" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line
                  type="monotone"
                  dataKey="cad"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={false}
                  name="CAD Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Shipments by Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6 bg-white dark:bg-gray-800 h-full">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                By Status
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Current distribution
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={shipmentsByStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {shipmentsByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {shipmentsByStatus.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Shipments by Type & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* By Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2"
        >
          <Card className="p-6 bg-white dark:bg-gray-800">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Shipments by Freight Type
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={shipmentsByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                <XAxis dataKey="type" stroke="#999" style={{ fontSize: '12px' }} />
                <YAxis stroke="#999" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="#8884d8"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-6 bg-white dark:bg-gray-800">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Recent Activity
              </h3>
            </div>
            <div className="space-y-3">
              {recentActivities.map((activity, idx) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + idx * 0.1 }}
                  className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {activity.shipment}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {activity.location}
                      </p>
                    </div>
                    <Chip
                      size="sm"
                      variant="flat"
                      color={
                        activity.type === 'delivered'
                          ? 'success'
                          : activity.type === 'customs'
                            ? 'warning'
                            : 'primary'
                      }
                    >
                      {activity.type}
                    </Chip>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {activity.time}
                  </p>
                </motion.div>
              ))}
            </div>
            <Button
              fullWidth
              variant="bordered"
              className="mt-4"
              size="sm"
            >
              View All Activity
            </Button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
