import React from 'react';
import { Avatar } from '@heroui/react';
import { motion } from 'framer-motion';

interface PersonalizedAvatarProps {
  name?: string;
  email?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showBorder?: boolean;
  showStatus?: boolean;
}

export const PersonalizedAvatar: React.FC<PersonalizedAvatarProps> = ({ 
  name, 
  email, 
  size = 'md',
  className = '',
  showBorder = true,
  showStatus = false 
}) => {
  // Generate avatar from name initials or email
  const generateInitials = (name?: string, email?: string): string => {
    if (name) {
      const names = name.trim().split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
      }
      return names[0][0].toUpperCase();
    }
    
    if (email) {
      return email[0].toUpperCase();
    }
    
    return 'U';
  };

  // Generate consistent color based on name/email
  const generateAvatarColor = (name?: string, email?: string): string => {
    const str = name || email || 'user';
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Generate colors that work well with our theme
    const colors = [
      'bg-gradient-to-br from-blue-500 to-blue-600',
      'bg-gradient-to-br from-orange-500 to-orange-600', 
      'bg-gradient-to-br from-green-500 to-green-600',
      'bg-gradient-to-br from-purple-500 to-purple-600',
      'bg-gradient-to-br from-pink-500 to-pink-600',
      'bg-gradient-to-br from-indigo-500 to-indigo-600',
      'bg-gradient-to-br from-teal-500 to-teal-600',
      'bg-gradient-to-br from-red-500 to-red-600',
    ];
    
    return colors[Math.abs(hash) % colors.length];
  };

  const initials = generateInitials(name, email);
  const avatarColor = generateAvatarColor(name, email);
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-lg',
    lg: 'w-16 h-16 text-xl'
  };

  return (
    <motion.div 
      className="relative inline-block"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
    >
      <div className={`
        ${sizeClasses[size]} 
        ${avatarColor} 
        ${showBorder ? 'border-3 border-primary shadow-lg' : ''} 
        ${className}
        rounded-full flex items-center justify-center text-white font-bold
        cursor-pointer transition-all duration-300 hover:shadow-xl
      `}>
        {initials}
      </div>
      
      {showStatus && (
        <motion.div 
          className="absolute -bottom-1 -right-1 w-4 h-4 bg-success border-2 border-white rounded-full"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        />
      )}
    </motion.div>
  );
};
