'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  User,
  Code2,
  Briefcase,
  FileText,
  Mail,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const defaultNavItems: NavItem[] = [
  { label: 'Home', href: '#home', icon: <Home className="w-4 h-4" /> },
  { label: 'About', href: '#about', icon: <User className="w-4 h-4" /> },
  { label: 'Skills', href: '#skills', icon: <Code2 className="w-4 h-4" /> },
  { label: 'Projects', href: '#projects', icon: <Briefcase className="w-4 h-4" /> },
  { label: 'Resume', href: '#resume', icon: <FileText className="w-4 h-4" /> },
  { label: 'Contact', href: '#contact', icon: <Mail className="w-4 h-4" /> },
];

export interface NavbarProps {
  items?: NavItem[];
  className?: string;
}

export function FloatingNavbar({
  items = defaultNavItems,
  className,
}: NavbarProps) {
  const [activeSection, setActiveSection] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sections = items.map((item) => item.href.replace('#', ''));
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [items]);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header
      className={cn(
        'fixed top-4 inset-x-0 z-50 flex justify-center px-4 transition-all duration-300',
        className
      )}
    >
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={cn(
          'flex items-center gap-1 sm:gap-2 px-3 py-2 rounded-full border transition-all duration-300',
          isScrolled
            ? 'bg-neutral-900/80 dark:bg-neutral-900/80 backdrop-blur-md border-neutral-700/60 shadow-lg shadow-black/20'
            : 'bg-neutral-900/60 dark:bg-neutral-900/60 backdrop-blur-sm border-neutral-800/40'
        )}
      >
        {/* Logo */}
        <a
          href="#home"
          className="font-bold text-base sm:text-lg tracking-tight px-3 text-amber-500 hover:text-amber-400 transition-colors"
        >
          Sarthak<span className="text-white">.</span>
        </a>

        {/* Desktop Nav Items */}
        <div className="hidden md:flex items-center gap-1">
          {items.map((item) => {
            const isActive = activeSection === item.href.replace('#', '');
            return (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                  isActive
                    ? 'text-zinc-950 dark:text-zinc-950 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-100'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    className="absolute inset-0 bg-[#E5A84B] rounded-full -z-0"
                    style={{ zIndex: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon}
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-full text-neutral-400 hover:text-amber-400 hover:bg-neutral-800/60 transition-all ml-1"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800/60 transition-all"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </motion.nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-16 inset-x-4 max-w-sm mx-auto p-4 rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-neutral-800 shadow-2xl flex flex-col gap-1 md:hidden"
          >
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-neutral-300 hover:text-white hover:bg-neutral-800/70 transition-all"
              >
                <span className="text-amber-500">{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
export default FloatingNavbar;
