import React from 'react';
import { Card, Skeleton } from '@heroui/react';

interface LoadingSkeletonProps {
  type?: 'card' | 'list' | 'table' | 'form' | 'dashboard';
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ 
  type = 'card',
  count = 1 
}) => {
  const renderCardSkeleton = () => (
    <Card className="p-4 space-y-3">
      <Skeleton className="rounded-lg">
        <div className="h-8 rounded-lg bg-default-200" />
      </Skeleton>
      <Skeleton className="rounded-lg">
        <div className="h-4 w-3/4 rounded-lg bg-default-200" />
      </Skeleton>
      <Skeleton className="rounded-lg">
        <div className="h-4 w-1/2 rounded-lg bg-default-200" />
      </Skeleton>
      <div className="flex gap-2 pt-2">
        <Skeleton className="rounded-lg flex-1">
          <div className="h-10 rounded-lg bg-default-200" />
        </Skeleton>
        <Skeleton className="rounded-lg flex-1">
          <div className="h-10 rounded-lg bg-default-200" />
        </Skeleton>
      </div>
    </Card>
  );

  const renderListSkeleton = () => (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="p-4 flex items-center gap-4">
          <Skeleton className="rounded-full">
            <div className="h-12 w-12 rounded-full bg-default-200" />
          </Skeleton>
          <div className="flex-1 space-y-2">
            <Skeleton className="rounded-lg">
              <div className="h-4 w-1/3 rounded-lg bg-default-200" />
            </Skeleton>
            <Skeleton className="rounded-lg">
              <div className="h-3 w-1/2 rounded-lg bg-default-200" />
            </Skeleton>
          </div>
          <Skeleton className="rounded-lg">
            <div className="h-8 w-20 rounded-lg bg-default-200" />
          </Skeleton>
        </Card>
      ))}
    </div>
  );

  const renderTableSkeleton = () => (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex gap-4 p-4 bg-default-100 rounded-lg">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="rounded-lg flex-1">
            <div className="h-6 rounded-lg bg-default-200" />
          </Skeleton>
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 p-4 border-b border-default-200">
          {Array.from({ length: 4 }).map((_, j) => (
            <Skeleton key={j} className="rounded-lg flex-1">
              <div className="h-4 rounded-lg bg-default-200" />
            </Skeleton>
          ))}
        </div>
      ))}
    </div>
  );

  const renderFormSkeleton = () => (
    <Card className="p-6 space-y-4">
      <Skeleton className="rounded-lg">
        <div className="h-8 w-1/2 rounded-lg bg-default-200" />
      </Skeleton>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="rounded-lg">
            <div className="h-4 w-24 rounded-lg bg-default-200" />
          </Skeleton>
          <Skeleton className="rounded-lg">
            <div className="h-10 rounded-lg bg-default-200" />
          </Skeleton>
        </div>
      ))}
      <Skeleton className="rounded-lg pt-2">
        <div className="h-12 rounded-lg bg-default-200" />
      </Skeleton>
    </Card>
  );

  const renderDashboardSkeleton = () => (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-4 space-y-2">
            <Skeleton className="rounded-lg">
              <div className="h-4 w-20 rounded-lg bg-default-200" />
            </Skeleton>
            <Skeleton className="rounded-lg">
              <div className="h-8 w-16 rounded-lg bg-default-200" />
            </Skeleton>
          </Card>
        ))}
      </div>
      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="rounded-lg">
            <div className="h-64 rounded-lg bg-default-200" />
          </Skeleton>
        </div>
        <div className="space-y-4">
          <Skeleton className="rounded-lg">
            <div className="h-32 rounded-lg bg-default-200" />
          </Skeleton>
          <Skeleton className="rounded-lg">
            <div className="h-32 rounded-lg bg-default-200" />
          </Skeleton>
        </div>
      </div>
    </div>
  );

  const skeletons = {
    card: renderCardSkeleton,
    list: renderListSkeleton,
    table: renderTableSkeleton,
    form: renderFormSkeleton,
    dashboard: renderDashboardSkeleton,
  };

  const SkeletonComponent = skeletons[type];

  return (
    <div className="animate-pulse">
      <SkeletonComponent />
    </div>
  );
};

// Specialized skeletons for common use cases
export const ShipmentCardSkeleton: React.FC = () => (
  <Card className="p-4 space-y-3">
    <div className="flex justify-between items-start">
      <Skeleton className="rounded-lg">
        <div className="h-6 w-32 rounded-lg bg-default-200" />
      </Skeleton>
      <Skeleton className="rounded-lg">
        <div className="h-6 w-20 rounded-lg bg-default-200" />
      </Skeleton>
    </div>
    <div className="flex items-center gap-2">
      <Skeleton className="rounded-full">
        <div className="h-8 w-8 rounded-full bg-default-200" />
      </Skeleton>
      <Skeleton className="rounded-lg flex-1">
        <div className="h-2 rounded-lg bg-default-200" />
      </Skeleton>
    </div>
    <div className="flex justify-between text-sm">
      <Skeleton className="rounded-lg">
        <div className="h-4 w-24 rounded-lg bg-default-200" />
      </Skeleton>
      <Skeleton className="rounded-lg">
        <div className="h-4 w-24 rounded-lg bg-default-200" />
      </Skeleton>
    </div>
  </Card>
);

export const ShipmentListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <ShipmentCardSkeleton key={i} />
    ))}
  </div>
);

export default LoadingSkeleton;
