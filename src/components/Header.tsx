import React, { useState } from "react";
import { BookOpen, Menu, X, Sun, Moon, Lock } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function Header({ activeTab, setActiveTab, darkMode, setDarkMode }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "home", label: "Home" },
    { id: "courses", label: "Courses" },
    { id: "fees", label: "Fee Structure" },
    { id: "result", label: "Search Result" },
    { id: "about", label: "About Us" },
    { id: "admin", label: "Admin Panel", icon: Lock },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-brand-green text-white border-b-4 border-brand-gold shadow-lg transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo and Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavClick("home")} id="logo-container">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white text-brand-green shadow-md transform hover:rotate-12 transition-transform duration-300">
              <BookOpen className="w-5 h-5 text-brand-green" />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-bold font-sans tracking-wide uppercase text-white leading-tight">
                Online Uloom Islamyia Academy
              </h1>
              <p className="text-[10px] font-semibold text-brand-gold tracking-wider">
                Path to Quranic Excellence & Spiritual Growth
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center space-x-1.5 ${
                    isActive
                      ? "bg-brand-gold text-white shadow-md border border-brand-gold-dark"
                      : "text-white/90 hover:text-brand-gold hover:bg-white/10"
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right actions (Theme toggle & Mobile menu btn) */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle Button */}
            <button
              id="theme-toggle-btn"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full text-white/80 hover:text-brand-gold hover:bg-white/10 border border-white/10 transition-all duration-200"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-brand-gold" /> : <Moon className="w-4.5 h-4.5 text-white" />}
            </button>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-btn"
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-white/80 hover:text-brand-gold hover:bg-white/10 border border-white/10"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar / Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden animate-fade-in bg-brand-green border-t border-white/10 text-white transition-colors duration-300">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold flex items-center space-x-3 transition-all duration-200 ${
                    isActive
                      ? "bg-brand-gold text-white"
                      : "text-white/90 hover:text-brand-gold hover:bg-white/10"
                  }`}
                >
                  {Icon && <Icon className="w-4.5 h-4.5" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
