import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Admin Dashboard
 * Main dashboard with KPIs, charts, and real-time analytics
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Skeleton, Button, Chip } from '@heroui/react';
import { ArrowUpRight, ArrowDownLeft, Package, DollarSign, Clock, AlertCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAdmin } from '../contexts/AdminContext';
// Mock data generators
const generateRevenueTrend = () => {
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
const MetricCard = ({ label, value, subtext, icon, trend, trendUp = true, color, index = 0 }) => {
    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        orange: 'from-orange-500 to-orange-600',
        red: 'from-red-500 to-red-600'
    };
    return (_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.1 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800 h-full hover:shadow-lg transition-shadow", children: [_jsxs("div", { className: "flex items-start justify-between mb-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400 font-medium", children: label }), _jsx("h3", { className: "text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-2", children: value }), subtext && (_jsx("p", { className: "text-xs text-gray-500 dark:text-gray-500 mt-1", children: subtext }))] }), _jsx(motion.div, { whileHover: { scale: 1.1, rotate: 5 }, className: `p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]}`, children: _jsx("div", { className: "text-white", children: icon }) })] }), trend !== undefined && (_jsxs("div", { className: "flex items-center gap-1", children: [trendUp ? (_jsx(ArrowUpRight, { size: 16, className: "text-green-500" })) : (_jsx(ArrowDownLeft, { size: 16, className: "text-red-500" })), _jsxs("span", { className: `text-sm font-semibold ${trendUp ? 'text-green-600' : 'text-red-600'}`, children: [trend > 0 ? '+' : '', trend, "%"] }), _jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: "vs last month" })] }))] }) }));
};
// ========== MAIN DASHBOARD ==========
export const AdminDashboard = () => {
    const { currentUser, canAccessCountry } = useAdmin();
    const [isLoading, setIsLoading] = useState(true);
    const [revenueTrend, setRevenueTrend] = useState([]);
    const [shipmentsByStatus, setShipmentsByStatus] = useState([]);
    const [shipmentsByType, setShipmentsByType] = useState([]);
    const [recentActivities, setRecentActivities] = useState([]);
    useEffect(() => {
        // Simulate data loading
        const timer = setTimeout(() => {
            setRevenueTrend(generateRevenueTrend());
            setShipmentsByStatus(generateShipmentsByStatus());
            setShipmentsByType(generateShipmentsByType());
            setRecentActivities(generateRecentActivities());
            setIsLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);
    if (isLoading) {
        return (_jsxs("div", { className: "space-y-6", children: [_jsx(Skeleton, { className: "rounded-lg h-20 w-full" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [1, 2, 3, 4].map(i => (_jsx(Skeleton, { className: "rounded-lg h-40 w-full" }, i))) })] }));
    }
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "Dashboard" }), _jsxs("p", { className: "text-gray-600 dark:text-gray-400", children: ["Welcome back, ", _jsx("span", { className: "font-semibold", children: currentUser?.name }), currentUser?.role === 'DISPATCHER' && currentUser.country && (_jsxs("span", { className: "ml-2", children: ["\u2022 Managing ", currentUser.country, " operations"] }))] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsx(MetricCard, { index: 0, label: "Total Shipments", value: "1,240", subtext: "This month", icon: _jsx(Package, { size: 24 }), trend: 12, trendUp: true, color: "blue" }), _jsx(MetricCard, { index: 1, label: "Revenue (CAD)", value: "$125,430", subtext: "Month to date", icon: _jsx(DollarSign, { size: 24 }), trend: 8, trendUp: true, color: "green" }), _jsx(MetricCard, { index: 2, label: "Pending Quotes", value: "47", subtext: "Awaiting approval", icon: _jsx(AlertCircle, { size: 24 }), trend: -5, trendUp: false, color: "orange" }), _jsx(MetricCard, { index: 3, label: "Avg Delivery (Days)", value: "4.2", subtext: "On-time rate: 96.8%", icon: _jsx(Clock, { size: 24 }), trend: 2, trendUp: false, color: "red" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, className: "lg:col-span-2", children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Revenue Trend" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Last 30 days (CAD)" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(LineChart, { data: revenueTrend, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#ddd" }), _jsx(XAxis, { dataKey: "date", stroke: "#999", style: { fontSize: '12px' } }), _jsx(YAxis, { stroke: "#999", style: { fontSize: '12px' } }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1f2937',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: '#fff'
                                                } }), _jsx(Legend, { wrapperStyle: { paddingTop: '20px' } }), _jsx(Line, { type: "monotone", dataKey: "cad", stroke: "#3B82F6", strokeWidth: 3, dot: false, name: "CAD Revenue" })] }) })] }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.5 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800 h-full", children: [_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "By Status" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: "Current distribution" })] }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(PieChart, { children: [_jsx(Pie, { data: shipmentsByStatus, cx: "50%", cy: "50%", innerRadius: 60, outerRadius: 100, paddingAngle: 2, dataKey: "value", children: shipmentsByStatus.map((entry, index) => (_jsx(Cell, { fill: entry.color }, `cell-${index}`))) }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1f2937',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: '#fff'
                                                } })] }) }), _jsx("div", { className: "mt-4 space-y-2", children: shipmentsByStatus.map((item, idx) => (_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-3 h-3 rounded-full", style: { backgroundColor: item.color } }), _jsx("span", { className: "text-sm text-gray-700 dark:text-gray-300", children: item.name })] }), _jsx("span", { className: "text-sm font-semibold text-gray-900 dark:text-white", children: item.value })] }, idx))) })] }) })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.6 }, className: "lg:col-span-2", children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-6", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Shipments by Freight Type" }) }), _jsx(ResponsiveContainer, { width: "100%", height: 300, children: _jsxs(BarChart, { data: shipmentsByType, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#ddd" }), _jsx(XAxis, { dataKey: "type", stroke: "#999", style: { fontSize: '12px' } }), _jsx(YAxis, { stroke: "#999", style: { fontSize: '12px' } }), _jsx(Tooltip, { contentStyle: {
                                                    backgroundColor: '#1f2937',
                                                    border: 'none',
                                                    borderRadius: '8px',
                                                    color: '#fff'
                                                } }), _jsx(Bar, { dataKey: "count", fill: "#8884d8", radius: [8, 8, 0, 0] })] }) })] }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.7 }, children: _jsxs(Card, { className: "p-6 bg-white dark:bg-gray-800", children: [_jsx("div", { className: "mb-4", children: _jsx("h3", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Recent Activity" }) }), _jsx("div", { className: "space-y-3", children: recentActivities.map((activity, idx) => (_jsxs(motion.div, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: 0.8 + idx * 0.1 }, className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition", children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900 dark:text-white text-sm", children: activity.shipment }), _jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: activity.location })] }), _jsx(Chip, { size: "sm", variant: "flat", color: activity.type === 'delivered'
                                                            ? 'success'
                                                            : activity.type === 'customs'
                                                                ? 'warning'
                                                                : 'primary', children: activity.type })] }), _jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: activity.time })] }, activity.id))) }), _jsx(Button, { fullWidth: true, variant: "bordered", className: "mt-4", size: "sm", children: "View All Activity" })] }) })] })] }));
};
export default AdminDashboard;
