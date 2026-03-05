import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useIsAuthenticated } from '../../hooks/useAuth';
import { Spinner } from '@heroui/react';
import { useAuthStore } from '../../stores/authStore';

interface PrivateRouteProps {
    children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
    const isAuthenticated = useIsAuthenticated();
    const isLoading = useAuthStore((state) => state.isLoading);
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Spinner color="warning" size="lg" label="Authenticating..." />
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect to login page but save the current location to redirect back after login
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default PrivateRoute;
