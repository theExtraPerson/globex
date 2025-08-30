import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Card, CardBody, Input, Button, Checkbox, Divider, Link } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState("");

  const validatePassword = (value: string) => {
    if (value.length < 8) {
      return "Password must be at least 8 characters";
    }
    if (!/[A-Z]/.test(value)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/[a-z]/.test(value)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/[0-9]/.test(value)) {
      return "Password must contain at least one number";
    }
    return "";
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setPasswordError(validatePassword(value));
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    
    if (passwordError) {
      return;
    }
    
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log("Register with:", { firstName, lastName, email, phone, password });
      // Redirect to verification or dashboard would happen here
    }, 1500);
  };

  const handleSocialRegister = (provider: string) => {
    console.log(`Register with ${provider}`);
    // Social registration logic would go here
  };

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
              <h1 className="text-2xl font-bold brutalist-text">CREATE ACCOUNT</h1>
              <p className="text-default-500 mt-2">Join Globex for seamless shipping</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="Enter first name"
                  value={firstName}
                  onValueChange={setFirstName}
                  isRequired
                  className="clay-input"
                />
                
                <Input
                  label="Last Name"
                  placeholder="Enter last name"
                  value={lastName}
                  onValueChange={setLastName}
                  isRequired
                  className="clay-input"
                />
              </div>
              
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
                type="tel"
                label="Phone Number"
                placeholder="+1 (555) 123-4567"
                value={phone}
                onValueChange={setPhone}
                isRequired
                className="clay-input"
                startContent={<Icon icon="lucide:smartphone" />}
              />
              
              <Input
                type="password"
                label="Password"
                placeholder="Create a password"
                value={password}
                onValueChange={handlePasswordChange}
                isRequired
                isInvalid={!!passwordError}
                errorMessage={passwordError}
                className="clay-input"
                startContent={<Icon icon="lucide:lock" />}
              />
              
              <Input
                type="password"
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onValueChange={setConfirmPassword}
                isRequired
                isInvalid={password !== confirmPassword && confirmPassword !== ""}
                errorMessage={password !== confirmPassword && confirmPassword !== "" ? "Passwords do not match" : ""}
                className="clay-input"
                startContent={<Icon icon="lucide:lock" />}
              />
              
              <Checkbox isRequired>
                I agree to the <Link href="#" className="text-primary">Terms of Service</Link> and <Link href="#" className="text-primary">Privacy Policy</Link>
              </Checkbox>
              
              <Button 
                type="submit" 
                color="primary" 
                fullWidth
                isLoading={isLoading}
                className="clay-button brutalist-text font-bold"
              >
                REGISTER
              </Button>
            </form>
            
            <div className="relative my-6">
              <Divider className="my-4" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-content1 px-2 text-default-500 text-sm">OR REGISTER WITH</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="flat" 
                onPress={() => handleSocialRegister('google')}
                className="clay-button"
                startContent={<Icon icon="logos:google-icon" />}
              >
                Google
              </Button>
              <Button 
                variant="flat" 
                onPress={() => handleSocialRegister('linkedin')}
                className="clay-button"
                startContent={<Icon icon="logos:linkedin-icon" />}
              >
                LinkedIn
              </Button>
            </div>
            
            <div className="mt-6 text-center">
              <p>
                Already have an account?{' '}
                <Link as={RouterLink} to="/login" className="text-primary font-medium">
                  Login
                </Link>
              </p>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
};