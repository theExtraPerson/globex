import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShipmentBookingFlow } from '../components/ShipmentBookingFlow';

export const NewShipmentPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBookingSuccess = (trackingNumber: string) => {
    // Navigate to tracking page
    navigate(`/tracking?trackingNumber=${trackingNumber}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <ShipmentBookingFlow onSuccess={handleBookingSuccess} />
    </div>
  );
};
