import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Scale, FileText, MapPin, ChevronRight } from 'lucide-react';

const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="md:flex md:items-center md:space-x-10">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                Bantay Hustisya
                <span className="block text-xl md:text-2xl font-normal mt-2 text-blue-200">
                  Justice Watch for all Filipinos
                </span>
              </h1>
              <p className="mt-6 text-lg text-blue-100 max-w-2xl">
                Empowering Filipino citizens with legal knowledge, resources, and tools to protect their rights and hold authorities accountable.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/legal-rights"
                  className="px-6 py-3 bg-white text-blue-800 rounded-md font-medium text-base hover:bg-blue-50 transition-colors shadow-lg flex items-center"
                >
                  <Scale className="mr-2 h-5 w-5" />
                  Know Your Rights
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
                <Link
                  to="/report-incident"
                  className="px-6 py-3 bg-red-600 text-white rounded-md font-medium text-base hover:bg-red-700 transition-colors shadow-lg flex items-center"
                  className="px-6 py-3 bg-red-600 text-white rounded-md font-medium text-base hover:bg-red-700 transition-colors shadow-lg flex items-center"
                >
                  <FileText className="mr-2 h-5 w-5" />
                  Report Incident
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <div className="relative w-full max-w-md">
                <div className="absolute inset-0 bg-blue-700 rounded-xl transform rotate-3 scale-105 opacity-50"></div>
                <img
                  src="/Attachment-1.jpeg"
                  alt="Lady Justice statue with scales representing justice and legal rights in the Philippines"
                  className="relative z-10 rounded-xl shadow-2xl object-cover w-full h-80 md:h-96"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">How Bantay Hustisya Helps You</h2>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Our platform provides essential tools to empower citizens, connect them with legal resources, and improve accountability.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-10">
            <div className="bg-blue-50 rounded-xl p-6 shadow-md transition-transform hover:translate-y-[-4px]">
              <div className="h-12 w-12 bg-blue-600 rounded-lg text-white flex items-center justify-center mb-4">
                <Scale className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Alam Mo Ba? (Legal Rights)</h3>
              <p className="text-gray-600">
                Learn about your legal rights during police encounters, arrests, and legal proceedings through our interactive assistant.
              </p>
              <Link to="/legal-rights" className="mt-4 inline-flex items-center text-blue-600 font-medium hover:text-blue-800">
                Learn more
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 shadow-md transition-transform hover:translate-y-[-4px]">
              <div className="h-12 w-12 bg-red-600 rounded-lg text-white flex items-center justify-center mb-4">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Taga-Sumbong (Incident Reporter)</h3>
              <p className="text-gray-600">
                Securely and anonymously report incidents of police misconduct, rights violations, or harassment with our protected system.
              </p>
              <Link to="/report-incident" className="mt-4 inline-flex items-center text-blue-600 font-medium hover:text-blue-800">
                Report an incident
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 shadow-md transition-transform hover:translate-y-[-4px]">
              <div className="h-12 w-12 bg-green-600 rounded-lg text-white flex items-center justify-center mb-4">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">PAO Finder (Legal Aid Map)</h3>
              <p className="text-gray-600">
                Find the nearest Public Attorney's Office (PAO), legal aid clinics, and other resources to get immediate legal assistance.
              </p>
              <Link to="/legal-aid-map" className="mt-4 inline-flex items-center text-blue-600 font-medium hover:text-blue-800">
                Find legal aid
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:space-x-10">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-600 rounded-xl transform -rotate-2 scale-105 opacity-20"></div>
                <img
                  src="/image copy copy copy.png"
                  alt="Filipino community members celebrating together with flags, representing unity and collective action for justice"
                  className="relative rounded-xl shadow-lg object-cover w-full h-80"
                />
              </div>
            </div>
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold text-gray-900">Our Expected Impact</h2>
              <div className="mt-8 space-y-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white">
                      <span className="text-lg font-semibold">1</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Increased Legal Awareness</h3>
                    <p className="mt-1 text-gray-600">
                      10,000+ citizens gain immediate access to their legal rights information in their local language.
                    </p>
                  </div>
                </div>

                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white">
                      <span className="text-lg font-semibold">2</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Transparent Accountability</h3>
                    <p className="mt-1 text-gray-600">
                      Create a safe way for citizens to report misconduct, making incidents verifiable and trackable.
                    </p>
                  </div>
                </div>

                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white">
                      <span className="text-lg font-semibold">3</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Improved Legal Aid Access</h3>
                    <p className="mt-1 text-gray-600">
                      Connect citizens to legal resources quickly, resulting in faster intervention and fewer unjust detentions.
                    </p>
                  </div>
                </div>

                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white">
                      <span className="text-lg font-semibold">4</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Data-Driven Governance</h3>
                    <p className="mt-1 text-gray-600">
                      Provide barangays and cities with real-time justice data to improve service delivery and accountability.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-700 to-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold">Join Our Mission for Justice</h2>
          <p className="mt-4 text-lg text-blue-100 max-w-3xl mx-auto">
            Help build a safer, more accountable Philippines where every citizen knows their rights and has access to justice.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3 bg-white text-blue-800 rounded-md font-medium text-base hover:bg-blue-50 transition-colors shadow-lg"
            >
              Register Now
            </Link>
            <Link
              to="/legal-rights"
              className="px-6 py-3 bg-transparent border-2 border-white text-white rounded-md font-medium text-base hover:bg-blue-800 transition-colors shadow-lg"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;