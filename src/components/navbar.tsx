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
import { LogOut, LayoutDashboard } from 'lucide-react';
import { PersonalizedAvatar } from './PersonalizedAvatar';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [, setIsClosing] = React.useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Tracking', path: '/tracking' },
    { name: 'Locations', path: '/locations' },
    { name: 'Contact', path: '/contact' },
    { name: 'Dashboard', path: '/dashboard' }
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <HeroNavbar
      onMenuOpenChange={(open) => setIsMenuOpen(open)}
      shouldHideOnScroll
      className="py-2 border-b-8 border-primary bg-background/60 backdrop-blur-xl"
    >
      {/* Left Section */}
      <NavbarContent>
        <NavbarMenuToggle
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          className="sm:hidden"
          onTouchStart={(e) => e.stopPropagation()}
        />
        <NavbarBrand>
          <Link as={RouterLink} to="/" className="flex items-center">
            <img
              src="/globex_logo.jpg"
              alt="Globex Freight Logo"
              className="h-16 w-auto rounded-lg shadow-lg border-2 border-primary/20 hover:border-primary/50 logo-glow mb-4"
            />
          </Link>
        </NavbarBrand>
      </NavbarContent>

      {/* Center Links */}
      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        {menuItems.map((item) => (
          <NavbarItem key={item.name}>
            <Link
              as={RouterLink}
              to={item.path}
              className="text-foreground font-medium brutalist-text hover:text-primary"
            >
              {item.name.toUpperCase()}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>

      {/* Right Section */}
      <NavbarContent justify="end" className="gap-4">
        <NavbarItem className="hidden sm:flex">
          <ThemeSwitcher />
        </NavbarItem>

        {!isAuthenticated ? (
          // LOGIN BUTTON (for guests)
          <NavbarItem>
            <Button
              as={RouterLink}
              to="/login"
              variant="flat"
              color="primary"
              className="clay-button font-medium brutalist-text"
            >
              LOGIN
            </Button>
          </NavbarItem>
        ) : (
          // ACCOUNT DROPDOWN (for logged-in users)
          <NavbarItem>
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <div className="flex items-center gap-2 cursor-pointer">
                  {/* Avatar */}
                  <PersonalizedAvatar
                    name={(() => {
                      const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
                      return registrationData.firstName && registrationData.lastName 
                        ? `${registrationData.firstName} ${registrationData.lastName}`
                        : user?.name;
                    })()}
                    className="w-8 h-8 sm:w-10 sm:h-10"
                  />
                  {/* Username (Desktop only) */}
                  <span className="hidden sm:inline font-semibold text-foreground brutalist-text">
                    {user?.name}
                  </span>
                </div>
              </DropdownTrigger>

              <DropdownMenu
                aria-label="User menu"
                variant="flat"
                className="w-48"
              >
                <DropdownItem
                  key="profile"
                  className="h-12"
                  textValue="Profile"
                >
                  <div className="flex flex-col">
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-xs text-default-500">{user?.email}</p>
                  </div>
                </DropdownItem>

                <DropdownItem
                  key="dashboard"
                  startContent={<LayoutDashboard className="w-4 h-4" />}
                  onClick={() => {
                    // Optionally close the dropdown here if needed
                    window.location.href = "/dashboard";
                  }}
                >
                  Dashboard
                </DropdownItem>

                <DropdownItem
                  key="logout"
                  color="danger"
                  startContent={<LogOut className="w-4 h-4" />}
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
      <NavbarMenu
        className={`pt-6 transform transition-all duration-500 ease-in-out ${
          isMenuOpen
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        {menuItems.map((item, index) => (
          <NavbarMenuItem key={`${item.name}-${index}`}>
            <Link
              as={RouterLink}
              to={item.path}
              className="w-full text-lg brutalist-text py-2"
              size="lg"
              onClick={() => {
                setIsClosing(true);
                setTimeout(() => {
                  setIsMenuOpen(false);
                  setIsClosing(false);
                }, 500);
              }}
            >
              {item.name.toUpperCase()}
            </Link>
          </NavbarMenuItem>
        ))}
        <NavbarMenuItem>
          <ThemeSwitcher />
        </NavbarMenuItem>
      </NavbarMenu>
    </HeroNavbar>
  );
};
