import React from 'react';
import { Card, CardBody, Chip, Progress } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { PersonalizedAvatar } from './PersonalizedAvatar';

interface PersonalizedProfileProps {
  className?: string;
}

export const PersonalizedProfile: React.FC<PersonalizedProfileProps> = ({ className = '' }) => {
  // Get user data from various storage sources
  const getUserData = () => {
    const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
    const profileData = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const authUser = JSON.parse(sessionStorage.getItem('currentUser') || '{}');
    
    return {
      firstName: registrationData.firstName || authUser.name?.split(' ')[0] || '',
      lastName: registrationData.lastName || authUser.name?.split(' ').slice(1).join(' ') || '',
      email: registrationData.email || authUser.email || '',
      company: registrationData.company || profileData.company || '',
      businessType: registrationData.businessType || profileData.businessType || '',
      phone: registrationData.phone || profileData.phone || '',
      joinDate: registrationData.joinDate || new Date().toISOString(),
      lastLoginAttempts: JSON.parse(sessionStorage.getItem('loginAttempts') || '[]')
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
      userData.businessType,
      userData.phone
    ];
    const completedFields = fields.filter(field => field && field.trim() !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const profileCompletion = getProfileCompletion();
  
  // Get business type icon
  const getBusinessTypeIcon = (businessType: string) => {
    switch (businessType?.toLowerCase()) {
      case 'logistics':
        return 'lucide:truck';
      case 'manufacturing':
        return 'lucide:factory';
      case 'retail':
        return 'lucide:store';
      case 'import/export':
        return 'lucide:ship';
      case 'e-commerce':
        return 'lucide:shopping-cart';
      default:
        return 'lucide:building';
    }
  };

  // Format join date
  const formatJoinDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Recently';
    }
  };

  // Get membership badge color
  const getMembershipBadge = () => {
    const joinDate = new Date(userData.joinDate);
    const now = new Date();
    const monthsDiff = (now.getFullYear() - joinDate.getFullYear()) * 12 + now.getMonth() - joinDate.getMonth();
    
    if (monthsDiff >= 12) return { label: 'Gold Member', color: 'warning' as const };
    if (monthsDiff >= 6) return { label: 'Silver Member', color: 'secondary' as const };
    return { label: 'New Member', color: 'primary' as const };
  };

  const membershipBadge = getMembershipBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      <Card className="shadow-neumorphic hover:shadow-orange transition-all duration-300">
        <CardBody className="p-6">
          <div className="flex items-start gap-4 mb-6">
            <PersonalizedAvatar
              name={`${userData.firstName} ${userData.lastName}`.trim()}
              email={userData.email}
              size="lg"
              showBorder={true}
              showStatus={true}
            />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="brutalist-heading-sm mb-1">
                    {userData.firstName && userData.lastName 
                      ? `${userData.firstName} ${userData.lastName}`
                      : userData.email?.split('@')[0] || 'User'
                    }
                  </h3>
                  <p className="text-default-500 text-sm">{userData.email}</p>
                </div>
                <Chip
                  variant="flat"
                  color={membershipBadge.color}
                  size="sm"
                  className="ml-2"
                >
                  {membershipBadge.label}
                </Chip>
              </div>
              
              {userData.company && (
                <div className="flex items-center gap-2 mb-2">
                  <Icon icon={getBusinessTypeIcon(userData.businessType)} height={16} width={16} className="text-default-400" />
                  <span className="text-sm font-medium">{userData.company}</span>
                  {userData.businessType && (
                    <Chip variant="dot" size="sm" className="text-xs">
                      {userData.businessType}
                    </Chip>
                  )}
                </div>
              )}
              
              <div className="flex items-center gap-4 text-xs text-default-400 mb-3">
                <div className="flex items-center gap-1">
                  <Icon icon="lucide:calendar-plus" height={12} width={12} />
                  <span>Joined {formatJoinDate(userData.joinDate)}</span>
                </div>
                {userData.phone && (
                  <div className="flex items-center gap-1">
                    <Icon icon="lucide:phone" height={12} width={12} />
                    <span>{userData.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Profile Completion */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Profile Completion</span>
              <span className="text-sm text-default-500">{profileCompletion}%</span>
            </div>
            <Progress
              value={profileCompletion}
              color={profileCompletion === 100 ? "success" : profileCompletion >= 75 ? "warning" : "primary"}
              className="max-w-full"
              size="sm"
            />
            {profileCompletion < 100 && (
              <p className="text-xs text-default-400">
                Complete your profile to unlock premium shipping features
              </p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-divider">
            <div className="text-center">
              <p className="text-lg font-bold text-primary">
                {JSON.parse(localStorage.getItem('userShipments') || '[]').length}
              </p>
              <p className="text-xs text-default-500">Total Shipments</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-success">
                {userData.lastLoginAttempts?.length || 0}
              </p>
              <p className="text-xs text-default-500">Login Sessions</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </motion.div>
  );
};
