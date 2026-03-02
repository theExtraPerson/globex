import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components/navbar';
import { Footer } from './components/footer';
import { HomePage } from './pages/home';
import { LoginPage } from './pages/login';
import { RegisterPage } from './pages/register';
import { DashboardPage } from './pages/dashboard';
import { TrackingPage } from './pages/tracking';
import { ContactPage } from './pages/contact';
import { LocationsPage } from './pages/locations';
import { AboutPage } from './pages/about';
import { NotFoundPage } from './pages/not-found';
import { InvoicesPage } from './pages/invoices';
import { DocumentsPage } from './pages/documents';
import { SettingsPage } from './pages/settings';
import { NewShipmentPage } from './pages/new-shipment';
import { WarehouseOperationsPage } from './pages/warehouse-operations';
import NotificationTestPage from './pages/notification-test';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/tracking/:trackingNumber" element={<TrackingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/new-shipment" element={<NewShipmentPage />} />
          <Route path="/warehouse" element={<WarehouseOperationsPage />} />
          <Route path="/notification-test" element={<NotificationTestPage />} />
          {/* Catch-all route for 404 handling */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;