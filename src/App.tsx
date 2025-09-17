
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
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

export default App;