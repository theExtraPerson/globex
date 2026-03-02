import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Navbar as HeroNavbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link,
  Button,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@heroui/react';
import { ThemeSwitcher } from './theme-switcher';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, User, Menu, X } from 'lucide-react';
import { PersonalizedAvatar } from './PersonalizedAvatar';
import { motion } from 'framer-motion';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Tracking', path: '/tracking' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <HeroNavbar
      onMenuOpenChange={(open) => setIsMenuOpen(open)}
      shouldHideOnScroll
      className="py-3 md:py-4 border-b border-accent-blue/20 dark:border-accent-orange/20 bg-background/95 backdrop-blur-sm"
    >
      {/* Left Section - Logo */}
      <NavbarContent>
        <NavbarMenuToggle
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          className="sm:hidden text-black dark:text-white"
        />
        <NavbarBrand as={RouterLink} to="/" className="cursor-pointer max-w-fit">
          <motion.div 
            className="flex items-center gap-2 font-bebas font-black text-xl md:text-2xl uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-accent-blue to-accent-orange border-2 border-accent-blue dark:border-accent-orange flex items-center justify-center">
              <span className="text-white font-black text-xs md:text-sm">GX</span>
            </div>
            <span className="hidden md:inline">GLOBEX</span>
          </motion.div>
        </NavbarBrand>
      </NavbarContent>

      {/* Center Links */}
      <NavbarContent className="hidden sm:flex gap-2 md:gap-6" justify="center">
        {menuItems.map((item) => (
          <NavbarItem key={item.name}>
            <Link
              as={RouterLink}
              to={item.path}
              className="text-sm md:text-base font-semibold uppercase tracking-wider text-accent-gray dark:text-gray-400 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200"
              size="sm"
            >
              {item.name}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>

      {/* Right Section */}
      {/* Right Section */}
      <NavbarContent justify="end" className="gap-2 md:gap-4">
        <NavbarItem className="hidden sm:flex">
          <ThemeSwitcher />
        </NavbarItem>

        {!isAuthenticated ? (
          // LOGIN BUTTON (for guests)
          <NavbarItem>
            <Button
              as={RouterLink}
              to="/login"
              className="px-4 md:px-6 py-2 md:py-2.5 bg-accent-blue hover:bg-accent-blue/90 text-white font-bold uppercase text-xs md:text-sm tracking-widest transition-colors duration-200 border-2 border-accent-blue"
            >
              Login
            </Button>
          </NavbarItem>
        ) : (
          // ACCOUNT DROPDOWN (for logged-in users)
          <NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <motion.button
                  className="flex items-center gap-2 p-1 md:p-2 hover:bg-accent-blue/10 dark:hover:bg-accent-orange/10 rounded-lg transition-colors duration-200 border border-accent-blue/20 dark:border-accent-orange/20 hover:border-accent-blue/40 dark:hover:border-accent-orange/40"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <PersonalizedAvatar
                    name={(() => {
                      const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
                      return registrationData.firstName && registrationData.lastName 
                        ? `${registrationData.firstName} ${registrationData.lastName}`
                        : user?.name || 'User';
                    })()}
                    className="w-8 h-8 md:w-9 md:h-9 font-bold"
                  />
                  <span className="hidden md:inline text-sm font-semibold text-accent-blue dark:text-accent-orange truncate max-w-[120px]">
                    {user?.name || 'Account'}
                  </span>
                </motion.button>
              </DropdownTrigger>

              <DropdownMenu
                aria-label="User menu"
                variant="flat"
                className="w-56"
              >
                <DropdownItem
                  key="profile"
                  className="h-14"
                  textValue="Profile"
                >
                  <div className="flex flex-col gap-1">
                    <p className="font-bebas font-semibold text-accent-blue dark:text-accent-orange">{user?.name}</p>
                    <p className="text-xs text-accent-gray dark:text-gray-400">{user?.email}</p>
                  </div>
                </DropdownItem>

                <DropdownItem
                  key="dashboard"
                  startContent={<LayoutDashboard className="w-4 h-4" />}
                  className="text-accent-blue dark:text-accent-orange font-medium"
                  onClick={() => {
                    window.location.href = "/dashboard";
                  }}
                >
                  Go to Dashboard
                </DropdownItem>

                <DropdownItem
                  key="logout"
                  startContent={<LogOut className="w-4 h-4" />}
                  className="text-accent-orange font-medium"
                  color="danger"
                  onClick={handleLogout}
                >
                  Logout
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarItem>
        )}
      </NavbarContent>

      {/* Mobile Menu */}
      <NavbarMenu className="pt-6 pb-8 bg-background/95 backdrop-blur-sm border-t border-accent-blue/20 dark:border-accent-orange/20">
        {menuItems.map((item) => (
          <NavbarMenuItem key={item.name}>
            <Link
              as={RouterLink}
              to={item.path}
              className="w-full text-lg font-bebas font-semibold uppercase tracking-wide text-accent-gray dark:text-gray-400 hover:text-accent-blue dark:hover:text-accent-blue py-3 border-b border-accent-blue/10 dark:border-accent-orange/10"
              size="lg"
              onClick={() => setIsMenuOpen(false)}
            >
              {item.name}
            </Link>
          </NavbarMenuItem>
        ))}
        <NavbarMenuItem className="pt-4">
          <div className="flex items-center gap-4">
            <ThemeSwitcher />
            {isAuthenticated ? (
              <Button
                onClick={handleLogout}
                className="ml-auto px-4 py-2 bg-accent-orange hover:bg-accent-orange/90 text-white font-bold uppercase text-xs border-2 border-accent-orange"
              >
                Logout
              </Button>
            ) : (
              <Button
                as={RouterLink}
                to="/login"
                className="ml-auto px-4 py-2 bg-accent-blue hover:bg-accent-blue/90 text-white font-bold uppercase text-xs border-2 border-accent-blue"
              >
                Login
              </Button>
            )}
          </div>
        </NavbarMenuItem>
      </NavbarMenu>
    </HeroNavbar>
  );
};

