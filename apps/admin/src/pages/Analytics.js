import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Admin Analytics Page
 * Comprehensive business analytics and insights
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Select, SelectItem, Chip } from '@heroui/react';
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Percent, MapPin, Download } from 'lucide-react';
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
const AnalyticsMetric = ({ label, value, comparison, icon, color, index = 0 }) => {
    const colorClasses = {
        blue: 'bg-blue-100/50 dark:bg-blue-900/20',
        green: 'bg-green-100/50 dark:bg-green-900/20',
        orange: 'bg-orange-100/50 dark:bg-orange-900/20',
        purple: 'bg-purple-100/50 dark:bg-purple-900/20'
    };
    return (_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, children: _jsxs(Card, { className: `p-4 ${colorClasses[color]} dark:bg-gray-800/50`, children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsx("div", { className: "text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase", children: label }), _jsx("div", { className: "text-lg", children: icon })] }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-2", children: value }), comparison !== undefined && (_jsxs("div", { className: "flex items-center gap-1", children: [comparison > 0 ? (_jsx(TrendingUp, { size: 14, className: "text-green-600" })) : (_jsx(TrendingDown, { size: 14, className: "text-red-600" })), _jsxs("span", { className: `text-xs font-semibold ${comparison > 0 ? 'text-green-600' : 'text-red-600'}`, children: [comparison > 0 ? '+' : '', comparison, "% vs last month"] })] }))] }) }));
};
// ========== ANALYTICS PAGE ==========
export const AnalyticsPage = () => {
    const { currentUser } = useAdmin();
    const [timeRange, setTimeRange] = useState('6months');
    const [selectedCountry, setSelectedCountry] = useState('');
    const monthlyData = useMemo(() => generateMonthlyMetrics(), []);
    const deliveryPerf = useMemo(() => generateDeliveryPerformance(), []);
    const routePerf = useMemo(() => generateRoutePerformance(), []);
    const countryDist = useMemo(() => generateCountryDistribution(), []);
    const customerSeg = useMemo(() => generateCustomerSegmentation(), []);
    const totalRevenue = monthlyData.reduce((sum, item) => sum + item.revenue, 0);
    const totalShipments = monthlyData.reduce((sum, item) => sum + item.shipments, 0);
    const avgRevenue = Math.round(totalRevenue / monthlyData.length);
    const onTimeRate = Math.round(deliveryPerf.reduce((sum, item) => sum + item.onTime, 0) / deliveryPerf.length);
    return (_jsxs("div", { className: "space-y-8", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "Analytics" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Business performance & insights" })] }), _jsx(Button, { startContent: _jsx(Download, { size: 18 }), color: "primary", variant: "bordered", children: "Export Report" })] }) }), _jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, className: "flex flex-col sm:flex-row gap-3", children: [_jsxs(Select, { placeholder: "Last 6 months", selectedKeys: [timeRange], onChange: (e) => setTimeRange(e.target.value), size: "sm", className: "sm:w-40", children: [_jsx(SelectItem, { value: "month", children: "Last Month" }, "month"), _jsx(SelectItem, { value: "3months", children: "Last 3 Months" }, "3months"), _jsx(SelectItem, { value: "6months", children: "Last 6 Months" }, "6months"), _jsx(SelectItem, { value: "year", children: "Last Year" }, "year")] }), currentUser?.role === 'ADMIN' && (_jsxs(Select, { placeholder: "All Countries", selectedKeys: selectedCountry ? [selectedCountry] : [], onChange: (e) => setSelectedCountry(e.target.value), size: "sm", className: "sm:w-40", children: [_jsx(SelectItem, { value: "", children: "All Countries" }, "all"), _jsx(SelectItem, { value: "CA", children: "Canada" }, "CA"), _jsx(SelectItem, { value: "US", children: "United States" }, "US"), _jsx(SelectItem, { value: "CN", children: "China" }, "CN"), _jsx(SelectItem, { value: "AE", children: "UAE" }, "AE")] }))] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsx(AnalyticsMetric, { index: 0, label: "Total Revenue", value: `$${(totalRevenue / 1000).toFixed(0)}K`, comparison: 12, icon: _jsx(TrendingUp, { size: 20, className: "text-blue-600" }), color: "blue" }), _jsx(AnalyticsMetric, { index: 1, label: "Total Shipments", value: totalShipments, comparison: 18, icon: _jsx(TrendingUp, { size: 20, className: "text-green-600" }), color: "green" }), _jsx(AnalyticsMetric, { index: 2, label: "On-Time Rate", value: `${onTimeRate}%`, comparison: -2, icon: _jsx(Percent, { size: 20, className: "text-orange-600" }), color: "orange" }), _jsx(AnalyticsMetric, { index: 3, label: "Avg Order Value", value: `$${avgRevenue.toLocaleString()}`, comparison: 5, icon: _jsx(TrendingUp, { size: 20, className: "text-purple-600" }), color: "purple" })] }), _jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs(Card, { className: "lg:col-span-2 p-6 bg-white dark:bg-gray-800", children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Revenue & Shipments Trend" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Last 6 months performance" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(AreaChart, { data: monthlyData, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorRevenue", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: "#3B82F6", stopOpacity: 0.3 }), _jsx("stop", { offset: "95%", stopColor: "#3B82F6", stopOpacity: 0 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#ddd" }), _jsx(XAxis, { dataKey: "month", stroke: "#999", style: { fontSize: '12px' } }), _jsx(YAxis, { stroke: "#999", style: { fontSize: '12px' } }), _jsx(Tooltip, { contentStyle: {
                                                backgroundColor: '#1f2937',
                                                border: 'none',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            } }), _jsx(Legend, {}), _jsx(Area, { type: "monotone", dataKey: "revenue", stroke: "#3B82F6", fillOpacity: 1, fill: "url(#colorRevenue)", name: "Revenue ($)" })] }) })] }), _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-4", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Top Routes" }) }), _jsx("div", { className: "space-y-3 max-h-80 overflow-y-auto", children: routePerf.slice(0, 5).map((route, idx) => (_jsxs(motion.div, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: 0.5 + idx * 0.05 }, className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(MapPin, { size: 16, className: "text-blue-600" }), _jsx("span", { className: "font-medium text-gray-900 dark:text-white text-sm", children: route.route })] }), _jsxs(Chip, { size: "sm", variant: "flat", color: route.onTime >= 95 ? 'success' : 'warning', children: [route.onTime, "%"] })] }), _jsxs("div", { className: "flex items-center justify-between text-xs text-gray-600 dark:text-gray-400", children: [_jsxs("span", { children: [route.shipments, " shipments"] }), _jsxs("span", { children: ["$", route.revenue.toLocaleString()] })] })] }, idx))) })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.6 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-4", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "On-Time Delivery by Type" }) }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(BarChart, { data: deliveryPerf, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#ddd" }), _jsx(XAxis, { dataKey: "type", stroke: "#999", style: { fontSize: '12px' } }), _jsx(YAxis, { stroke: "#999", style: { fontSize: '12px' } }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1f2937',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: '#fff'
                                                } }), _jsx(Legend, {}), _jsx(Bar, { dataKey: "onTime", fill: "#10B981", name: "On-Time %" }), _jsx(Bar, { dataKey: "late", fill: "#EF4444", name: "Late %" })] }) })] }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.7 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-4", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Shipments by Country" }) }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsx(PieChart, { children: _jsx(Pie, { data: countryDist, cx: "50%", cy: "50%", labelLine: false, label: ({ percentage }) => `${percentage}%`, outerRadius: 80, fill: "#8884d8", dataKey: "shipments", children: countryDist.map((entry, index) => (_jsx(Cell, { fill: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'][index] }, `cell-${index}`))) }) }) }), _jsx("div", { className: "mt-4 space-y-2", children: countryDist.map((item, idx) => (_jsxs("div", { className: "flex items-center justify-between text-sm", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-3 h-3 rounded-full", style: {
                                                            backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'][idx]
                                                        } }), _jsx("span", { className: "text-gray-700 dark:text-gray-300", children: item.country })] }), _jsx("span", { className: "font-semibold text-gray-900 dark:text-white", children: item.shipments })] }, idx))) })] }) })] }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.8 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-6", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Customer Segmentation" }) }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: customerSeg.map((segment, idx) => (_jsxs(motion.div, { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, transition: { delay: 0.9 + idx * 0.05 }, className: "p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsx("h4", { className: "font-bold text-gray-900 dark:text-white", children: segment.segment }), _jsxs(Chip, { size: "sm", color: segment.trend > 0 ? 'success' : 'danger', variant: "flat", children: [segment.trend > 0 ? '+' : '', segment.trend, "%"] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "Customers" }), _jsx("p", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: segment.count })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "Avg Value" }), _jsxs("p", { className: "text-lg font-semibold text-gray-900 dark:text-white", children: ["$", segment.avgValue.toLocaleString()] })] })] })] }, idx))) })] }) })] }));
};
export default AnalyticsPage;
