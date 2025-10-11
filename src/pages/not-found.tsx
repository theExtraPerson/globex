import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody } from '@heroui/react';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardBody className="text-center p-8">
          <div className="mb-6">
            <h1 className="text-6xl font-bold text-primary mb-2">404</h1>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              Page Not Found
            </h2>
            <p className="text-default-500 mb-6">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              as={RouterLink}
              to="/"
              color="primary"
              variant="solid"
              startContent={<Home className="w-4 h-4" />}
              className="font-medium"
            >
              Go Home
            </Button>
            <Button
              variant="flat"
              startContent={<ArrowLeft className="w-4 h-4" />}
              onClick={() => window.history.back()}
              className="font-medium"
            >
              Go Back
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
