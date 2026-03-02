import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate } from 'react-router-dom';
import { useAdmin } from '../contexts/AdminContext';
export const ProtectedRoute = ({ children }) => {
    const { currentUser } = useAdmin();
    // Redirect to login if not authenticated
    if (!currentUser) {
        return _jsx(Navigate, { to: "/login", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export default ProtectedRoute;
