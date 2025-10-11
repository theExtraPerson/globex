
import { Switch, Route } from 'react-router-dom';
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

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-grow">
        <Switch>
          <Route exact path="/" component={HomePage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />
          <Route path="/dashboard" component={DashboardPage} />
          <Route path="/tracking" component={TrackingPage} />
          <Route path="/contact" component={ContactPage} />
          <Route path="/locations" component={LocationsPage} />
          <Route path="/about" component={AboutPage} />
          <Route path="/invoices" component={InvoicesPage} />
          <Route path="/documents" component={DocumentsPage} />
          <Route path="/settings" component={SettingsPage} />
          <Route path="/new-shipment" component={NewShipmentPage} />
          {/* Catch-all route for 404 handling */}
          <Route path="*" component={NotFoundPage} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

export default App;