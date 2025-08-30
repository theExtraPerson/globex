import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Card, CardBody, Input, Button, Checkbox, Tabs, Tab, Divider, Link } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { OtpVerification } from '../components/auth/otp-verification';

export const LoginPage: React.FC = () => {
  const [selected, setSelected] = React.useState("email");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [showOtp, setShowOtp] = React.useState(false);

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log("Login with:", { email, password });
      // Redirect to dashboard would happen here
    }, 1500);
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
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 bg-content2">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="clay-card">
          <CardBody className="p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold brutalist-text">LOGIN TO GLOBEX</h1>
              <p className="text-default-500 mt-2">Access your shipping dashboard</p>
            </div>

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
                    isLoading={isLoading}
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