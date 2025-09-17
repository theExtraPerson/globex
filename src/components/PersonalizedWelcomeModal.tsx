import React from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Chip, Progress } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { PersonalizedAvatar } from './PersonalizedAvatar';

interface PersonalizedWelcomeModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isNewUser?: boolean;
}

export const PersonalizedWelcomeModal: React.FC<PersonalizedWelcomeModalProps> = ({ 
  isOpen, 
  onOpenChange,
  isNewUser = false 
}) => {
  // Get user data from storage
  const getUserData = () => {
    const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
    const authUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    const profileData = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    return {
      firstName: registrationData.firstName || authUser.name?.split(' ')[0] || '',
      lastName: registrationData.lastName || authUser.name?.split(' ').slice(1).join(' ') || '',
      email: registrationData.email || authUser.email || '',
      company: registrationData.company || profileData.company || '',
      businessType: registrationData.businessType || profileData.businessType || '',
      joinDate: registrationData.joinDate || new Date().toISOString()
    };
  };

  const userData = getUserData();
  
  // Calculate profile completion
  const getProfileCompletion = () => {
    const fields = [
      userData.firstName,
      userData.lastName, 
      userData.email,
      userData.company,
      userData.businessType
    ];
    const completedFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const profileCompletion = getProfileCompletion();

  // Get greeting message
  const getGreetingMessage = () => {
    const name = userData.firstName || userData.email?.split('@')[0] || 'there';
    
    if (isNewUser) {
      return {
        title: `Welcome to Globex, ${name}!`,
        subtitle: "Your global shipping journey begins here",
        icon: "lucide:party-popper",
        color: "success" as const
      };
    }
    
    const hour = new Date().getHours();
    let timeGreeting = '';
    if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 17) timeGreeting = 'Good afternoon';
    else timeGreeting = 'Good evening';
    
    return {
      title: `${timeGreeting}, ${name}!`,
      subtitle: "Welcome back to your shipping dashboard",
      icon: "lucide:smile",
      color: "primary" as const
    };
  };

  const greeting = getGreetingMessage();

  // Get completion tips
  const getCompletionTips = () => {
    const tips = [];
    if (!userData.company) tips.push("Add your company name");
    if (!userData.businessType) tips.push("Select your business type");
    if (!userData.firstName || !userData.lastName) tips.push("Complete your name");
    return tips;
  };

  const completionTips = getCompletionTips();

  // Get next steps for new users
  const getNextSteps = () => [
    {
      icon: "lucide:package",
      title: "Create Your First Shipment",
      description: "Book ocean or air freight with our easy-to-use system",
      action: "Get Started"
    },
    {
      icon: "lucide:calculator",
      title: "Get Instant Quotes",
      description: "Compare prices and transit times for your routes",
      action: "Calculate Now"
    },
    {
      icon: "lucide:map-pin",
      title: "Track Shipments",
      description: "Monitor your cargo in real-time from origin to destination",
      action: "Learn More"
    }
  ];

  const nextSteps = getNextSteps();

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      size="2xl"
      classNames={{
        base: "bg-background",
        backdrop: "bg-black/80"
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 pb-2">
              <div className="flex items-center gap-4">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
                >
                  <PersonalizedAvatar
                    name={`${userData.firstName} ${userData.lastName}`.trim()}
                    email={userData.email}
                    size="lg"
                    showBorder={true}
                    showStatus={true}
                  />
                </motion.div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                    >
                      <Icon icon={greeting.icon} className="text-2xl text-primary" />
                    </motion.div>
                    <h2 className="font-space-grotesk text-foreground">{greeting.title}</h2>
                  </div>
                  <p className="font-space-grotesk">{greeting.subtitle}</p>
                </div>
                
                <Chip variant="flat" color={greeting.color} size="sm">
                  {isNewUser ? "New Member" : "Welcome Back"}
                </Chip>
              </div>
            </ModalHeader>
            
            <ModalBody className="py-6">
              {/* Profile Completion Section */}
              {profileCompletion < 100 && (
                <motion.div 
                  className="mb-6 p-4 bg-content2/50 rounded-lg border border-primary/20"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Icon icon="lucide:user-check" width={18} height={18} />
                      Complete Your Profile
                    </h3>
                    <span className="text-sm font-medium">{profileCompletion}%</span>
                  </div>
                  
                  <Progress 
                    value={profileCompletion} 
                    color="primary"
                    className="mb-3"
                    size="sm"
                  />
                  
                  {completionTips.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-sm text-default-600">Quick tips to complete:</p>
                      <div className="flex flex-wrap gap-2">
                        {completionTips.map((tip, index) => (
                          <Chip key={index} variant="flat" size="sm" color="primary">
                            {tip}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* User Details */}
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {userData.company && (
                  <div className="p-3 bg-content1 rounded-lg">
                    <p className="text-xs text-default-500 uppercase tracking-wide">Company</p>
                    <p className="font-medium">{userData.company}</p>
                    {userData.businessType && (
                      <Chip variant="dot" size="sm" className="mt-1">
                        {userData.businessType}
                      </Chip>
                    )}
                  </div>
                )}
                
                <div className="p-3 bg-content1 rounded-lg">
                  <p className="text-xs text-default-500 uppercase tracking-wide">Member Since</p>
                  <p className="font-medium">
                    {new Date(userData.joinDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </motion.div>

              {/* Next Steps for New Users */}
              {isNewUser && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <h3 className="brutalist-heading-sm mb-4">Get Started with These Steps</h3>
                  <div className="space-y-3">
                    {nextSteps.map((step, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center gap-4 p-3 bg-content1 rounded-lg hover:bg-content2 transition-colors"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                      >
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Icon icon={step.icon} className="text-primary" width={20} height={20} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{step.title}</h4>
                          <p className="text-sm text-default-500">{step.description}</p>
                        </div>
                        <Button size="sm" variant="flat" color="primary">
                          {step.action}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </ModalBody>
            
            <ModalFooter className="pt-6">
              <Button 
                variant="flat" 
                onPress={onClose}
                className="mr-2"
              >
                {isNewUser ? "Explore Later" : "Close"}
              </Button>
              <Button 
                color="primary" 
                onPress={onClose}
                className="brutalist-text shadow-orange"
              >
                {isNewUser ? "LET'S GET STARTED!" : "CONTINUE TO DASHBOARD"}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
