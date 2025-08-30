import React from 'react';
import { Card, CardBody, Button, Link } from '@heroui/react';
import { InputOtp } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface OtpVerificationProps {
  phone: string;
  onBack: () => void;
}

export const OtpVerification: React.FC<OtpVerificationProps> = ({ phone, onBack }) => {
  const [otp, setOtp] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [countdown, setCountdown] = React.useState(30);
  const [isResending, setIsResending] = React.useState(false);

  React.useEffect(() => {
    let timer: number | undefined;
    if (countdown > 0) {
      timer = window.setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const handleVerify = () => {
    if (otp.length !== 6) return;
    
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log("Verifying OTP:", otp);
      // Redirect to dashboard would happen here
    }, 1500);
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    
    setIsResending(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsResending(false);
      setCountdown(30);
      console.log("Resending OTP to:", phone);
    }, 1500);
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
            <Button 
              variant="light" 
              isIconOnly 
              onPress={onBack}
              className="mb-4"
            >
              <Icon icon="lucide:arrow-left" />
            </Button>
            
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon icon="lucide:shield-check" className="text-white" width={32} height={32} />
              </div>
              <h1 className="text-2xl font-bold brutalist-text">VERIFY YOUR PHONE</h1>
              <p className="text-default-500 mt-2">
                We've sent a verification code to {phone}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col items-center">
                <InputOtp
                  length={6}
                  value={otp}
                  onValueChange={setOtp}
                  size="lg"
                  variant="bordered"
                  className="gap-2"
                />
              </div>
              
              <Button 
                color="primary" 
                fullWidth
                isLoading={isLoading}
                onPress={handleVerify}
                isDisabled={otp.length !== 6}
                className="clay-button brutalist-text font-bold"
              >
                VERIFY
              </Button>
              
              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-default-500">
                    Resend code in <span className="font-bold">{countdown}s</span>
                  </p>
                ) : (
                  <Button
                    variant="light"
                    onPress={handleResendOtp}
                    isLoading={isResending}
                    className="text-primary"
                  >
                    Resend Code
                  </Button>
                )}
              </div>
            </div>
          </CardBody>
        </Card>
      </motion.div>
    </div>
  );
};