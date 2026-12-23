import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Github, Mail, Phone } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-blue-900 text-white pt-10 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-white" />
              <span className="text-xl font-bold text-white">Bantay Hustisya</span>
            </Link>
            <p className="mt-2 text-sm text-blue-100">
              Empowering Filipino citizens with legal knowledge and resources to protect their rights.
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-blue-200 uppercase tracking-wider">Resources</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link to="/legal-rights" className="text-blue-100 hover:text-white transition-colors">
                  Legal Rights
                </Link>
              </li>
              <li>
                <Link to="/report-incident" className="text-blue-100 hover:text-white transition-colors">
                  Report Incident
                </Link>
              </li>
              <li>
                <Link to="/track-report" className="text-blue-100 hover:text-white transition-colors">
                  Track a Report
                </Link>
              </li>
              <li>
                <Link to="/legal-aid-map" className="text-blue-100 hover:text-white transition-colors">
                  Legal Aid Map
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-blue-200 uppercase tracking-wider">Legal Partners</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <a href="https://pao.gov.ph/" target="_blank" rel="noopener noreferrer" className="text-blue-100 hover:text-white transition-colors">
                  Public Attorney's Office
                </a>
              </li>
              <li>
                <a href="https://chr.gov.ph/" target="_blank" rel="noopener noreferrer" className="text-blue-100 hover:text-white transition-colors">
                  Commission on Human Rights
                </a>
              </li>
              <li>
                <a href="https://www.doj.gov.ph/" target="_blank" rel="noopener noreferrer" className="text-blue-100 hover:text-white transition-colors">
                  Department of Justice
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-blue-200 uppercase tracking-wider">Contact</h3>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-blue-200" />
                <a href="mailto:contact@bantayhustisya.org" className="text-blue-100 hover:text-white transition-colors">
                  contact@bantayhustisya.org
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-blue-200" />
                <a href="tel:+63-2-8888-9999" className="text-blue-100 hover:text-white transition-colors">
                  +63-2-8888-9999
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Github size={16} className="text-blue-200" />
                <a href="https://github.com/bantay-hustisya" target="_blank" rel="noopener noreferrer" className="text-blue-100 hover:text-white transition-colors">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-blue-800">
          <p className="text-center text-sm text-blue-200">
            &copy; {new Date().getFullYear()} Bantay Hustisya. All rights reserved. This project is for demonstration purposes.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;