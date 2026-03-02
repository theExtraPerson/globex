/**
 * Admin Analytics Page
 * Comprehensive business analytics and insights
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Select, SelectItem, DateRangePicker, Chip } from '@heroui/react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, RadarChart, Radar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Percent,
  MapPin,
  AlertCircle,
  Download
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';

// Mock analytics data

const generateMonthlyMetrics = () => [
  { month: 'Jan', revenue: 45000, shipments: 124, quotes: 32 },
  { month: 'Feb', revenue: 52000, shipments: 156, quotes: 28 },
  { month: 'Mar', revenue: 48000, shipments: 142, quotes: 35 },
  { month: 'Apr', revenue: 61000, shipments: 178, quotes: 42 },
  { month: 'May', revenue: 55000, shipments: 165, quotes: 38 },
  { month: 'Jun', revenue: 72000, shipments: 198, quotes: 45 },
];

const generateDeliveryPerformance = () => [
  { type: 'Sea Freight', onTime: 94, late: 6 },
  { type: 'Air Freight', onTime: 98, late: 2 },
  { type: 'Road Transport', onTime: 91, late: 9 },
  { type: 'Rail Freight', onTime: 89, late: 11 },
];

const generateRoutePerformance = () => [
  { route: 'CA-US', shipments: 156, revenue: 28000, onTime: 94 },
  { route: 'CN-AE', shipments: 98, revenue: 45000, onTime: 96 },
  { route: 'CA-CA', shipments: 124, revenue: 15000, onTime: 99 },
  { route: 'US-CA', shipments: 87, revenue: 22000, onTime: 92 },
  { route: 'AE-UG', shipments: 142, revenue: 32000, onTime: 88 },
];

const generateCountryDistribution = () => [
  { country: 'Canada', shipments: 245, percentage: 35 },
  { country: 'USA', shipments: 198, percentage: 28 },
  { country: 'China', shipments: 152, percentage: 22 },
  { country: 'UAE', shipments: 105, percentage: 15 },
];

const generateCustomerSegmentation = () => [
  { segment: 'Enterprise', count: 12, avgValue: 5600, trend: 8 },
  { segment: 'SMB', count: 48, avgValue: 1200, trend: -3 },
  { segment: 'Startup', count: 156, avgValue: 450, trend: 15 },
];

// ========== ANALYTICS METRIC CARD ==========

interface AnalyticsMetricProps {
  label: string;
  value: string | number;
  comparison?: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'orange' | 'purple';
  index?: number;
}

const AnalyticsMetric: React.FC<AnalyticsMetricProps> = ({
  label,
  value,
  comparison,
  icon,
  color,
  index = 0
}) => {
  const colorClasses = {
    blue: 'bg-blue-100/50 dark:bg-blue-900/20',
    green: 'bg-green-100/50 dark:bg-green-900/20',
    orange: 'bg-orange-100/50 dark:bg-orange-900/20',
    purple: 'bg-purple-100/50 dark:bg-purple-900/20'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className={`p-4 ${colorClasses[color]} dark:bg-gray-800/50`}>
        <div className="flex items-start justify-between mb-3">
          <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
            {label}
          </div>
          <div className="text-lg">{icon}</div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {value}
        </h3>
        {comparison !== undefined && (
          <div className="flex items-center gap-1">
            {comparison > 0 ? (
              <TrendingUp size={14} className="text-green-600" />
            ) : (
              <TrendingDown size={14} className="text-red-600" />
            )}
            <span className={`text-xs font-semibold ${comparison > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {comparison > 0 ? '+' : ''}{comparison}% vs last month
            </span>
          </div>
        )}
      </Card>
    </motion.div>
  );
};

// ========== ANALYTICS PAGE ==========

export const AnalyticsPage: React.FC = () => {
  const { currentUser } = useAdmin();
  const [timeRange, setTimeRange] = useState('6months');
  const [selectedCountry, setSelectedCountry] = useState<string>('');

  const monthlyData = useMemo(() => generateMonthlyMetrics(), []);
  const deliveryPerf = useMemo(() => generateDeliveryPerformance(), []);
  const routePerf = useMemo(() => generateRoutePerformance(), []);
  const countryDist = useMemo(() => generateCountryDistribution(), []);
  const customerSeg = useMemo(() => generateCustomerSegmentation(), []);

  const totalRevenue = monthlyData.reduce((sum, item) => sum + item.revenue, 0);
  const totalShipments = monthlyData.reduce((sum, item) => sum + item.shipments, 0);
  const avgRevenue = Math.round(totalRevenue / monthlyData.length);
  const onTimeRate = Math.round(
    deliveryPerf.reduce((sum, item) => sum + item.onTime, 0) / deliveryPerf.length
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Business performance & insights
            </p>
          </div>
          <Button
            startContent={<Download size={18} />}
            color="primary"
            variant="bordered"
          >
            Export Report
          </Button>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Select
          placeholder="Last 6 months"
          selectedKeys={[timeRange]}
          onChange={(e) => setTimeRange(e.target.value)}
          size="sm"
          className="sm:w-40"
        >
          <SelectItem key="month" textValue="Last Month">Last Month</SelectItem>
          <SelectItem key="3months" textValue="Last 3 Months">Last 3 Months</SelectItem>
          <SelectItem key="6months" textValue="Last 6 Months">Last 6 Months</SelectItem>
          <SelectItem key="year" textValue="Last Year">Last Year</SelectItem>
        </Select>

        {currentUser?.role === 'ADMIN' && (
          <Select
            placeholder="All Countries"
            selectedKeys={selectedCountry ? [selectedCountry] : []}
            onChange={(e) => setSelectedCountry(e.target.value)}
            size="sm"
            className="sm:w-40"
          >
            <SelectItem key="all" textValue="All Countries">All Countries</SelectItem>
            <SelectItem key="CA" textValue="Canada">Canada</SelectItem>
            <SelectItem key="US" textValue="United States">United States</SelectItem>
            <SelectItem key="CN" textValue="China">China</SelectItem>
            <SelectItem key="AE" textValue="UAE">UAE</SelectItem>
          </Select>
        )}
      </motion.div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsMetric
          index={0}
          label="Total Revenue"
          value={`$${(totalRevenue / 1000).toFixed(0)}K`}
          comparison={12}
          icon={<TrendingUp size={20} className="text-blue-600" />}
          color="blue"
        />
        <AnalyticsMetric
          index={1}
          label="Total Shipments"
          value={totalShipments}
          comparison={18}
          icon={<TrendingUp size={20} className="text-green-600" />}
          color="green"
        />
        <AnalyticsMetric
          index={2}
          label="On-Time Rate"
          value={`${onTimeRate}%`}
          comparison={-2}
          icon={<Percent size={20} className="text-orange-600" />}
          color="orange"
        />
        <AnalyticsMetric
          index={3}
          label="Avg Order Value"
          value={`$${avgRevenue.toLocaleString()}`}
          comparison={5}
          icon={<TrendingUp size={20} className="text-purple-600" />}
          color="purple"
        />
      </div>

      {/* Revenue & Shipments Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <Card className="lg:col-span-2 p-6 bg-white dark:bg-gray-800">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Revenue & Shipments Trend
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Last 6 months performance
            </p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="month" stroke="#999" style={{ fontSize: '12px' }} />
              <YAxis stroke="#999" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3B82F6"
                fillOpacity={1}
                fill="url(#colorRevenue)"
                name="Revenue ($)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Top Routes */}
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Top Routes
            </h3>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {routePerf.slice(0, 5).map((route, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + idx * 0.05 }}
                className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-blue-600" />
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {route.route}
                    </span>
                  </div>
                  <Chip
                    size="sm"
                    variant="flat"
                    color={route.onTime >= 95 ? 'success' : 'warning'}
                  >
                    {route.onTime}%
                  </Chip>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>{route.shipments} shipments</span>
                  <span>${route.revenue.toLocaleString()}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Delivery Performance & Country Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delivery Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-6 bg-white dark:bg-gray-800">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                On-Time Delivery by Type
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={deliveryPerf}>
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
                <Legend />
                <Bar dataKey="onTime" fill="#10B981" name="On-Time %" />
                <Bar dataKey="late" fill="#EF4444" name="Late %" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Country Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-6 bg-white dark:bg-gray-800">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Shipments by Country
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={countryDist}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ percentage }) => `${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="shipments"
                >
                  {countryDist.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={['#3B82F6', '#10B981', '#F59E0B', '#EF4444'][index]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {countryDist.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'][idx]
                      }}
                    />
                    <span className="text-gray-700 dark:text-gray-300">{item.country}</span>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {item.shipments}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Customer Segmentation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Customer Segmentation
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {customerSeg.map((segment, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9 + idx * 0.05 }}
                className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-bold text-gray-900 dark:text-white">
                    {segment.segment}
                  </h4>
                  <Chip
                    size="sm"
                    color={segment.trend > 0 ? 'success' : 'danger'}
                    variant="flat"
                  >
                    {segment.trend > 0 ? '+' : ''}{segment.trend}%
                  </Chip>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Customers</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {segment.count}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Avg Value</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      ${segment.avgValue.toLocaleString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
