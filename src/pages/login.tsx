import React from 'react';
import { Link as RouterLink, useHistory } from 'react-router-dom';
import { Card, CardBody, Input, Button, Checkbox, Tabs, Tab, Divider, Link } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { OtpVerification } from '../components/auth/otp-verification';
import { useAuth } from '../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, isLoading: authLoading } = useAuth();
  const history = useHistory();
  const [selected, setSelected] = React.useState("email");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [showOtp, setShowOtp] = React.useState(false);
  const [error, setError] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false); // for phone OTP flow

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Store login attempt info in sessionStorage
    sessionStorage.setItem('lastLoginAttempt', JSON.stringify({
      email,
      timestamp: new Date().toISOString(),
      method: 'email'
    }));
    
    try {
      await login(email, password);
      
      // Store successful login info
      sessionStorage.setItem('loginSuccess', 'true');
      localStorage.setItem('lastLoginDate', new Date().toISOString());
      localStorage.setItem('preferredLoginMethod', 'email');
      
      history.push('/dashboard');
    } catch (err) {
      const attempts = parseInt(sessionStorage.getItem('failedLoginAttempts') || '0') + 1;
      sessionStorage.setItem('failedLoginAttempts', attempts.toString());
      
      if (attempts >= 3) {
        setError('Too many failed attempts. Please try again later or use phone login.');
      } else {
        setError(`Invalid credentials. ${3 - attempts} attempts remaining.`);
      }
    }
  };

  const handlePhoneLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setShowOtp(true);
      console.log("Sending OTP to:", phone);
    }, 1500);
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Login with ${provider}`);
    // Social login logic would go here
  };

  if (showOtp) {
    return <OtpVerification phone={phone} onBack={() => setShowOtp(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-content1 to-content2 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-neumorphic border-2 border-primary/10">
          <CardBody className="p-8">
            <div className="text-center mb-6">
              <h1 className="brutalist-heading-sm mb-2">Welcome Back</h1>
              <p className="text-default-500 mt-2">Access your shipping dashboard</p>
            </div>
            
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 bg-danger/10 border border-danger/20 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <Icon icon="lucide:alert-circle" className="text-danger" height={16} width={16} />
                  <p className="text-danger text-sm">{error}</p>
                </div>
              </motion.div>
            )}

            <Tabs 
              aria-label="Login options" 
              selectedKey={selected} 
              onSelectionChange={setSelected as any}
              className="mb-6"
            >
              <Tab key="email" title={
                <div className="flex items-center gap-2">
                  <Icon icon="lucide:mail" />
                  <span>Email</span>
                </div>
              }>
                <form onSubmit={handleEmailLogin} className="space-y-4 mt-6">
                  <Input
                    type="email"
                    label="Email"
                    placeholder="Enter your email"
                    value={email}
                    onValueChange={setEmail}
                    isRequired
                    className="clay-input"
                    startContent={<Icon icon="lucide:mail" />}
                  />
                  
                  <Input
                    type="password"
                    label="Password"
                    placeholder="Enter your password"
                    value={password}
                    onValueChange={setPassword}
                    isRequired
                    className="clay-input"
                    startContent={<Icon icon="lucide:lock" />}
                  />
                  
                  <div className="flex items-center justify-between">
                    <Checkbox defaultSelected>Remember me</Checkbox>
                    <Link as={RouterLink} to="/forgot-password" size="sm" className="text-primary">
                      Forgot password?
                    </Link>
                  </div>
                  
                  <Button 
                    type="submit" 
                    color="primary" 
                    fullWidth
                    isLoading={authLoading}
                    className="clay-button brutalist-text font-bold"
                  >
                    LOGIN
                  </Button>
                </form>
              </Tab>
              
              <Tab key="phone" title={
                <div className="flex items-center gap-2">
                  <Icon icon="lucide:smartphone" />
                  <span>Phone</span>
                </div>
              }>
                <form onSubmit={handlePhoneLogin} className="space-y-4 mt-6">
                  <Input
                    type="tel"
                    label="Phone Number"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onValueChange={setPhone}
                    isRequired
                    className="clay-input"
                    startContent={<Icon icon="lucide:smartphone" />}
                  />
                  
                  <Button 
                    type="submit" 
                    color="primary" 
                    fullWidth
                    isLoading={isLoading}
                    className="clay-button brutalist-text font-bold"
                  >
                    SEND OTP
                  </Button>
                </form>
              </Tab>
            </Tabs>
            
            <div className="relative my-6">
              <Divider className="my-4" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-content1 px-2 text-default-500 text-sm">OR CONTINUE WITH</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="flat" 
                onPress={() => handleSocialLogin('google')}
                className="clay-button"
                startContent={<Icon icon="logos:google-icon" />}
              >
                Google
              </Button>
              <Button 
                variant="flat" 
                onPress={() => handleSocialLogin('linkedin')}
                className="clay-button"
                startContent={<Icon icon="logos:linkedin-icon" />}
              >
                LinkedIn
              </Button>
            </div>
            
            <div className="mt-6 text-center">
              <p>
                Don't have an account?{' '}
                <Link as={RouterLink} to="/register" className="text-primary font-medium">
                  Register
                </Link>
              </p>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
};