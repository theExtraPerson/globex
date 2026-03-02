import React from 'react';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { TrendingUp, Package, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface QuickStatsProps {
  totalShipments: number;
  deliveredCount: number;
  inTransitCount: number;
  pendingCount: number;
}

export const QuickStats: React.FC<QuickStatsProps> = ({
  totalShipments,
  deliveredCount,
  inTransitCount,
  pendingCount,
}) => {
  const stats = [
    {
      label: 'Total Shipments',
      value: totalShipments,
      icon: Package,
      color: 'text-orange',
      bgColor: 'bg-orange-100',
      accentColor: 'text-orange-primary',
    },
    {
      label: 'Delivered',
      value: deliveredCount,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      accentColor: 'text-success',
    },
    {
      label: 'In Transit',
      value: inTransitCount,
      icon: TrendingUp,
      color: 'text-blue',
      bgColor: 'bg-blue-100',
      accentColor: 'text-blue-primary',
    },
    {
      label: 'Pending',
      value: pendingCount,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      accentColor: 'text-warning',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div key={index} variants={itemVariants}>
            <Card className="neomorph-card overflow-hidden hover:shadow-lg transition-all duration-300">
              <CardBody className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-grey-600 dark:text-grey-400 mb-2">
                      {stat.label}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <h3 className={`text-3xl font-bold ${stat.accentColor}`}>
                        {stat.value}
                      </h3>
                    </div>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg opacity-20`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="mt-4 h-1 bg-grey-200 dark:bg-grey-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      stat.label === 'Delivered'
                        ? 'bg-success'
                        : stat.label === 'In Transit'
                        ? 'bg-blue-primary'
                        : stat.label === 'Pending'
                        ? 'bg-warning'
                        : 'bg-orange-primary'
                    }`}
                    style={{
                      width: `${(stat.value / (totalShipments || 1)) * 100}%`,
                    }}
                  />
                </div>
              </CardBody>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
};
