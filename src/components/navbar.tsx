import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar as HeroNavbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button, NavbarMenuToggle, NavbarMenu, NavbarMenuItem } from '@heroui/react';
import { Icon } from '@iconify/react';
import { ThemeSwitcher } from './theme-switcher';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const menuItems = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/#services" },
    { name: "Tracking", path: "/tracking" },
    { name: "Contact", path: "/contact" },
    { name: "Dashboard", path: "/dashboard" },
  ];

  return (
    <HeroNavbar 
      onMenuOpenChange={setIsMenuOpen}
      shouldHideOnScroll
      className="py-2 border-b-8 border-primary"
    >
      <NavbarContent>
        <NavbarMenuToggle
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="sm:hidden"
        />
        <NavbarBrand>
          <Link as={RouterLink} to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-sm">
              <Icon icon="lucide:truck" width={24} height={24} className="text-white" />
            </div>
            <p className="font-bold text-xl tracking-wider brutalist-text">GLOBEX</p>
          </Link>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent className="hidden sm:flex gap-6" justify="center">
        {menuItems.map((item) => (
          <NavbarItem key={item.name}>
            <Link 
              as={RouterLink} 
              to={item.path}
              className="text-foreground font-medium brutalist-text hover:text-primary"
            >
              {item.name}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem className="hidden sm:flex">
          <ThemeSwitcher />
        </NavbarItem>
        <NavbarItem>
          <Button 
            as={RouterLink}
            to="/login"
            variant="flat" 
            color="primary"
            className="clay-button font-medium brutalist-text"
          >
            Login
          </Button>
        </NavbarItem>
      </NavbarContent>

      <NavbarMenu className="pt-6">
        {menuItems.map((item, index) => (
          <NavbarMenuItem key={`${item.name}-${index}`}>
            <Link
              as={RouterLink}
              to={item.path}
              className="w-full text-lg brutalist-text py-2"
              size="lg"
            >
              {item.name}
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