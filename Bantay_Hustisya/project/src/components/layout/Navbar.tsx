import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Menu, X, ChevronDown, Scale, MapPin, FileText, BarChart3, Globe } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'fil'>('en');
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);
  
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'fil' : 'en');
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-blue-600 font-semibold' : 'text-gray-700 hover:text-blue-600';
  };

  const navLinks = [
    { path: '/legal-rights', name: language === 'en' ? 'Legal Rights' : 'Alam Mo Ba?', icon: <Scale size={18} /> },
    { path: '/report-incident', name: language === 'en' ? 'Report Incident' : 'Taga-Sumbong', icon: <FileText size={18} /> },
    { path: '/legal-aid-map', name: language === 'en' ? 'Legal Aid Map' : 'PAO Finder', icon: <MapPin size={18} /> },
  ];

  if (isAuthenticated && user?.role === 'barangay-official') {
    navLinks.push({ 
      path: '/dashboard', 
      name: language === 'en' ? 'Dashboard' : 'Dashboard', 
      icon: <BarChart3 size={18} /> 
    });
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2" onClick={closeMenu}>
              <Shield className="h-8 w-8 text-blue-700" />
              <span className="text-xl font-bold text-blue-900">
                {language === 'en' ? 'Bantay Hustisya' : 'Bantay Hustisya'}
              </span>
            </Link>
          </div>

          {/* Desktop menu */}
          <div className="hidden md:flex md:items-center md:space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-md text-sm flex items-center gap-1.5 transition-colors ${isActive(link.path)}`}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
            
            <button 
              onClick={toggleLanguage}
              className="ml-2 px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 text-gray-700 hover:text-blue-600 transition-colors"
            >
              <Globe size={18} />
              {language === 'en' ? 'Filipino' : 'English'}
            </button>

            {isAuthenticated ? (
              <div className="relative ml-3 flex items-center">
                <div className="text-sm font-medium text-gray-700 mr-2">
                  {user?.name}
                </div>
                <button
                  onClick={logout}
                  className="px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                >
                  {language === 'en' ? 'Logout' : 'Lumabas'}
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 ml-3">
                <Link
                  to="/login"
                  className="px-3 py-1.5 bg-white border border-blue-600 text-blue-600 rounded text-sm hover:bg-blue-50 transition-colors"
                >
                  {language === 'en' ? 'Login' : 'Mag-login'}
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  {language === 'en' ? 'Register' : 'Mag-rehistro'}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${isActive(link.path)}`}
                onClick={closeMenu}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
            
            <button 
              onClick={toggleLanguage}
              className="w-full text-left block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 text-gray-700 hover:text-blue-600"
            >
              <Globe size={18} />
              {language === 'en' ? 'Filipino' : 'English'}
            </button>

            {isAuthenticated ? (
              <div className="px-3 py-2">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  {user?.name}
                </div>
                <button
                  onClick={() => {
                    logout();
                    closeMenu();
                  }}
                  className="w-full px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                >
                  {language === 'en' ? 'Logout' : 'Lumabas'}
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2 px-3 py-2">
                <Link
                  to="/login"
                  className="w-full px-3 py-2 bg-white border border-blue-600 text-blue-600 rounded text-sm text-center hover:bg-blue-50 transition-colors"
                  onClick={closeMenu}
                >
                  {language === 'en' ? 'Login' : 'Mag-login'}
                </Link>
                <Link
                  to="/register"
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded text-sm text-center hover:bg-blue-700 transition-colors"
                  onClick={closeMenu}
                >
                  {language === 'en' ? 'Register' : 'Mag-rehistro'}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;