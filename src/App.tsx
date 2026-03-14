import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components/navbar';
import { Footer } from './components/footer';
import { HomePage } from './pages/home';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { DashboardPage } from './pages/dashboard';
import { TrackingPage } from './pages/tracking';
import { ContactPage } from './pages/contact';
import { AboutPage } from './pages/about';
import { NotFoundPage } from './pages/not-found';
import { InvoicesPage } from './pages/invoices';
import { DocumentsPage } from './pages/documents';
import { SettingsPage } from './pages/settings';
import { NewShipmentPage } from './pages/new-shipment';
import { WarehouseOperationsPage } from './pages/warehouse-operations';
import { PaymentPage } from './pages/payment';
import { FAQPage } from './pages/faq';
import { AdminDashboardPage } from './pages/admin-dashboard';
import {
  PrivacyPolicy,
  TermsOfService,
  ShippingTerms,
  RefundPolicy
} from './pages/legal';

import PrivateRoute from './components/auth/PrivateRoute';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/shipping-terms" element={<ShippingTerms />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />

          {/* Public Routes */}
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/tracking/:trackingNumber" element={<TrackingPage />} />
          
          {/* Quote Route - Public access for getting quotes */}
          <Route path="/quote" element={<NewShipmentPage />} />
          <Route path="/new-shipment" element={<NewShipmentPage />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/invoices" element={<PrivateRoute><InvoicesPage /></PrivateRoute>} />
          <Route path="/payment/:invoiceId" element={<PrivateRoute><PaymentPage /></PrivateRoute>} />
          <Route path="/documents" element={<PrivateRoute><DocumentsPage /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
          <Route path="/warehouse" element={<PrivateRoute><WarehouseOperationsPage /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminDashboardPage /></PrivateRoute>} />

          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Catch-all route for 404 handling */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;