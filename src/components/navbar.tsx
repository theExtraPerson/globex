import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar as HeroNavbar, NavbarBrand, NavbarContent, NavbarItem, Link, Button, NavbarMenuToggle, NavbarMenu, NavbarMenuItem } from '@heroui/react';
import { ThemeSwitcher } from './theme-switcher';

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const menuItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Tracking", path: "/tracking" },
    { name: "Locations", path: "/locations" },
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
          <Link as={RouterLink} to="/" className="flex items-center">
            <img 
              src="/globex_logo.jpg" 
              alt="Globex Freight Logo" 
              className="h-12 w-auto rounded-lg shadow-lg border-2 border-primary/20 hover:border-primary/50 logo-glow"
            />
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
              {item.name.toUpperCase()}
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
            LOGIN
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
              onClick={() => setIsMenuOpen(false)}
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