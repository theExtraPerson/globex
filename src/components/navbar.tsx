import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
import { LogOut, LayoutDashboard } from 'lucide-react';
import { PersonalizedAvatar } from './PersonalizedAvatar';
import { motion } from 'framer-motion';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const getRegisteredName = React.useCallback(() => {
    try {
      const raw = localStorage.getItem('registrationData');
      if (!raw) return user?.name || 'User';
      const registrationData = JSON.parse(raw);
      if (registrationData.firstName && registrationData.lastName) {
        return `${registrationData.firstName} ${registrationData.lastName}`;
      }
      return user?.name || 'User';
    } catch {
      return user?.name || 'User';
    }
  }, [user?.name]);

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Tracking', path: '/tracking' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    navigate('/');
  };

  return (
    <HeroNavbar
      onMenuOpenChange={(open) => setIsMenuOpen(open)}
      shouldHideOnScroll
      className="py-4 md:py-6 border-b-[3px] border-black dark:border-white bg-background/95 backdrop-blur-sm"
    >
      {/* Left Section - Logo */}
      <NavbarContent>
        <NavbarMenuToggle
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          className="sm:hidden text-black dark:text-white"
        />
        <NavbarBrand as={RouterLink} to="/" className="cursor-pointer max-w-fit">
          <motion.div
            className="flex items-center gap-3 font-black text-2xl md:text-3xl uppercase tracking-tighter text-black dark:text-white"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-10 h-10 md:w-12 md:h-12 bg-black dark:bg-white border-[3px] border-black dark:border-white flex items-center justify-center">
              <span className="text-white dark:text-black font-black text-sm md:text-base">GX</span>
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
              className="text-sm md:text-base font-black uppercase tracking-[0.15em] text-black/40 dark:text-white/40 hover:text-accent-orange dark:hover:text-accent-orange transition-colors duration-300 px-4 py-2"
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
          // GUEST ACTIONS - Get Quote & Login
          <>
            <NavbarItem className="hidden sm:flex">
              <Button
                as={RouterLink}
                to="/quote"
                className="px-4 md:px-6 py-3 bg-accent-orange text-white font-black uppercase text-xs md:text-sm tracking-widest transition-all duration-300 border-[3px] border-accent-orange hover:bg-accent-orange/90 rounded-none"
              >
                Get Quote
              </Button>
            </NavbarItem>
            <NavbarItem>
              <Button
                as={RouterLink}
                to="/login"
                className="px-6 md:px-8 py-4 bg-black dark:bg-white text-white dark:text-black font-black uppercase text-xs md:text-sm tracking-widest transition-all duration-300 border-[3px] border-black dark:border-white hover:bg-accent-orange hover:border-accent-orange rounded-none shadow-brutal-nav"
              >
                Login
              </Button>
            </NavbarItem>
          </>
        ) : (
          // ACCOUNT DROPDOWN (for logged-in users)
          <NavbarItem>
            <Dropdown 
              placement="bottom-end" 
              isOpen={isDropdownOpen}
              onOpenChange={(open) => setIsDropdownOpen(open)}
            >
              <DropdownTrigger>
                <motion.button
                  className="flex items-center gap-2 p-1 md:p-2 hover:bg-accent-blue/10 dark:hover:bg-accent-orange/10 rounded-lg transition-colors duration-200 border border-accent-blue/20 dark:border-accent-orange/20 hover:border-accent-blue/40 dark:hover:border-accent-orange/40"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <PersonalizedAvatar
                    name={getRegisteredName()}
                    className="w-8 h-8 md:w-9 md:h-9 font-bold"
                  />
                  <span className="hidden md:inline text-sm font-semibold text-accent-blue dark:text-accent-orange truncate max-w-[120px]">
                    {user?.name || 'Account'}
                  </span>
                </motion.button>
              </DropdownTrigger>

              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <DropdownMenu
                  aria-label="User menu"
                  variant="flat"
                  className="w-56 shadow-xl border border-gray-200 dark:border-gray-700"
                  onAction={(key) => {
                    if (key === 'logout') {
                      handleLogout();
                    } else if (key === 'dashboard') {
                      setIsDropdownOpen(false);
                      navigate('/dashboard');
                    }
                  }}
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
                >
                  Go to Dashboard
                </DropdownItem>

                <DropdownItem
                  key="logout"
                  startContent={<LogOut className="w-4 h-4" />}
                  className="text-accent-orange font-medium"
                  color="danger"
                >
                  Logout
                </DropdownItem>
              </DropdownMenu>
              </motion.div>
            </Dropdown>
          </NavbarItem>
        )}
      </NavbarContent>

      <style>{`
        .shadow-brutal-nav {
          box-shadow: 4px 4px 0px 0px rgba(0,0,0,1);
        }
        .dark .shadow-brutal-nav {
          box-shadow: 4px 4px 0px 0px rgba(255,255,255,0.2);
        }
      `}</style>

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

