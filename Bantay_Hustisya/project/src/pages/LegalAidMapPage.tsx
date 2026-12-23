import React, { useState } from 'react';
import { Phone, MapPin, Clock, Star, Users, ExternalLink, Search, ChevronDown, LocateFixed, X } from 'lucide-react';
import toast from 'react-hot-toast';
import GoogleMap, { googleMapsKey } from '../components/GoogleMap';
import { distanceInKm, getCurrentCoordinates } from '../lib/geolocation';
import type { Coordinates } from '../lib/geolocation';

// Mock data for legal aid locations
const legalAidLocations = [
  {
    id: 1,
    name: "Public Attorney's Office - Main Office",
    address: "DOJ Agencies Building, NIA Road, East Avenue, Diliman, Quezon City",
    phone: "(02) 8929-9436",
    hours: "Monday to Friday, 8:00 AM - 5:00 PM",
    coordinates: { lat: 14.6417, lng: 121.0429 },
    type: "government",
    rating: 4.2,
    reviews: 156,
    services: ["Legal advice", "Court representation", "Document preparation", "Mediation"]
  },
  {
    id: 2,
    name: "Commission on Human Rights (CHR)",
    address: "SAAC Building, Commonwealth Avenue, Diliman, Quezon City",
    phone: "(02) 8294-8704",
    hours: "Monday to Friday, 8:00 AM - 5:00 PM",
    coordinates: { lat: 14.6511, lng: 121.0493 },
    type: "government",
    rating: 4.5,
    reviews: 203,
    services: ["Human rights violations", "Police abuse complaints", "Investigation assistance"]
  },
  {
    id: 3,
    name: "Integrated Bar of the Philippines (IBP) - QC Chapter",
    address: "IBP Building, Julia Vargas Avenue, Ortigas Center, Pasig City",
    phone: "(02) 8631-3014",
    hours: "Monday to Friday, 9:00 AM - 4:00 PM",
    coordinates: { lat: 14.5842, lng: 121.0614 },
    type: "ngo",
    rating: 4.0,
    reviews: 89,
    services: ["Legal aid referrals", "Free legal consultations", "Document review"]
  },
  {
    id: 4,
    name: "FLAG (Free Legal Assistance Group)",
    address: "Unit 1103, 11th Floor, Prestige Tower, Emerald Avenue, Ortigas Center, Pasig City",
    phone: "(02) 8635-0823",
    hours: "Monday to Friday, 9:00 AM - 5:00 PM",
    coordinates: { lat: 14.5872, lng: 121.0624 },
    type: "ngo",
    rating: 4.7,
    reviews: 127,
    services: ["Human rights cases", "Political detainees assistance", "Police abuse cases"]
  },
  {
    id: 5,
    name: "Barangay Justice Center - Barangay Commonwealth",
    address: "Commonwealth Avenue, Barangay Commonwealth, Quezon City",
    phone: "(02) 8931-2577",
    hours: "Monday to Sunday, 8:00 AM - 8:00 PM",
    coordinates: { lat: 14.6924, lng: 121.0785 },
    type: "barangay",
    rating: 3.8,
    reviews: 204,
    services: ["Barangay mediation", "Community dispute resolution", "Initial legal advice"]
  },
  {
    id: 6,
    name: "Alternative Law Groups (ALG)",
    address: "Room 216, Institute of Social Order Building, Ateneo de Manila University, Quezon City",
    phone: "(02) 8426-6001",
    hours: "Monday to Friday, 9:00 AM - 5:00 PM",
    coordinates: { lat: 14.6399, lng: 121.0763 },
    type: "ngo",
    rating: 4.6,
    reviews: 73,
    services: ["Legal empowerment", "Environmental justice", "Urban poor legal aid"]
  },
  {
    id: 7,
    name: "Public Attorney's Office - Quezon City District Office",
    address: "Hall of Justice, Quezon City Hall Compound, Elliptical Road, Diliman, Quezon City",
    phone: "(02) 8925-2988",
    hours: "Monday to Friday, 8:00 AM - 5:00 PM",
    coordinates: { lat: 14.6519, lng: 121.0503 },
    type: "government",
    rating: 4.1,
    reviews: 184,
    services: ["Legal advice", "Court representation", "Document preparation", "Criminal case assistance"]
  }
];

type FilterType = 'all' | 'government' | 'ngo' | 'barangay';

const LegalAidMapPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'distance' | 'rating'>('distance');
  
  const [userPosition, setUserPosition] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const handleLocate = async () => {
    setIsLocating(true);
    try {
      setUserPosition(await getCurrentCoordinates());
      setSortBy('distance');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not get your location.');
    } finally {
      setIsLocating(false);
    }
  };

  // Filter locations based on search query and filter type
  const filteredLocations = legalAidLocations
    .map(location => ({
      ...location,
      distance: userPosition ? distanceInKm(userPosition, location.coordinates) : null
    }))
    .filter(location => {
      const matchesSearch = 
        location.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        location.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = filterType === 'all' || location.type === filterType;
      
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === 'distance') {
        return (a.distance ?? 0) - (b.distance ?? 0);
      } else {
        return b.rating - a.rating;
      }
    });
  
  const handleLocationSelect = (id: number) => {
    setSelectedLocation(id === selectedLocation ? null : id);
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="p-6 bg-green-600 text-white">
            <h1 className="text-2xl md:text-3xl font-bold">PAO Finder & Legal Aid Map</h1>
            <p className="text-green-100 mt-1">
              Find legal assistance near you - Public Attorney's Office (PAO), NGOs, and barangay justice services
            </p>
          </div>
          
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
              <div className="relative flex-1 mb-4 md:mb-0">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by name or location"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleLocate}
                  disabled={isLocating}
                  className="inline-flex items-center px-4 py-3 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                >
                  <LocateFixed className="h-5 w-5 mr-2" />
                  {isLocating ? 'Locating...' : 'Use my location'}
                </button>
                <div className="relative">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as FilterType)}
                    className="appearance-none block w-full pl-3 pr-10 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 bg-white"
                  >
                    <option value="all">All Types</option>
                    <option value="government">Government</option>
                    <option value="ngo">NGOs</option>
                    <option value="barangay">Barangay Services</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <ChevronDown className="h-5 w-5" />
                  </div>
                </div>
                
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'distance' | 'rating')}
                    className="appearance-none block w-full pl-3 pr-10 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 bg-white"
                  >
                    <option value="distance">Nearest First</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <ChevronDown className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="md:flex md:h-[600px]">
            {/* Locations list */}
            <div className="md:w-1/3 border-r border-gray-200 overflow-y-auto h-[300px] md:h-full">
              {filteredLocations.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {filteredLocations.map(location => (
                    <li 
                      key={location.id} 
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedLocation === location.id ? 'bg-green-50 border-l-4 border-green-600' : ''
                      }`}
                      onClick={() => handleLocationSelect(location.id)}
                    >
                      <div className="flex justify-between">
                        <h3 className="text-sm md:text-base font-medium text-gray-900">{location.name}</h3>
                        <span className="text-sm text-gray-500 whitespace-nowrap ml-2">{location.distance !== null && `${location.distance.toFixed(1)} km`}</span>
                      </div>
                      <p className="mt-1 text-xs md:text-sm text-gray-500 flex items-center">
                        <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                        {location.address}
                      </p>
                      <div className="mt-2 flex items-center text-xs text-gray-500">
                        <div className="flex items-center mr-4">
                          <Star className="h-3 w-3 text-yellow-500 mr-1" />
                          <span>{location.rating}</span>
                          <span className="ml-1">(sample rating)</span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="h-3 w-3 mr-1" />
                          <span>{location.phone}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-gray-500">No legal aid locations found matching your criteria.</p>
                </div>
              )}
            </div>
            
            {/* Map or selected location details */}
            <div className="md:w-2/3 bg-gray-100 relative">
              {googleMapsKey && <div className="absolute inset-0">
                <GoogleMap
                  markers={filteredLocations.map(loc => ({
                    lat: loc.coordinates.lat,
                    lng: loc.coordinates.lng,
                    title: loc.name
                  }))}
                  onMarkerClick={(marker) => {
                    const location = filteredLocations.find(
                      loc => loc.coordinates.lat === marker.lat && loc.coordinates.lng === marker.lng
                    );
                    if (location) {
                      handleLocationSelect(location.id);
                    }
                  }}
                />
              </div>}
              {selectedLocation ? (
                <div className="relative p-6 h-full overflow-y-auto bg-white">
                  <button
                    type="button"
                    onClick={() => setSelectedLocation(null)}
                    aria-label="Close details"
                    className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-800"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  {(() => {
                    const location = legalAidLocations.find(loc => loc.id === selectedLocation);
                    if (!location) return null;
                    
                    return (
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2 pr-10">{location.name}</h2>
                        
                        <div className="mt-4 flex items-start">
                          <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">Address</h3>
                            <p className="text-sm text-gray-600">{location.address}</p>
                            <a 
                              href={`https://maps.google.com/?q=${encodeURIComponent(location.address)}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm text-green-600 hover:text-green-800 inline-flex items-center mt-1"
                            >
                              Get directions
                              <ExternalLink className="h-3 w-3 ml-1" />
                            </a>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex items-start">
                          <Phone className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">Contact</h3>
                            <p className="text-sm text-gray-600">{location.phone}</p>
                            <a 
                              href={`tel:${location.phone.replace(/[^0-9]/g, '')}`} 
                              className="text-sm text-green-600 hover:text-green-800 mt-1 inline-block"
                            >
                              Call now
                            </a>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex items-start">
                          <Clock className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">Hours</h3>
                            <p className="text-sm text-gray-600">{location.hours}</p>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex items-start">
                          <Users className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">Services</h3>
                            <ul className="mt-1 space-y-1">
                              {location.services.map((service, index) => (
                                <li key={index} className="text-sm text-gray-600 flex items-center">
                                  <span className="h-1.5 w-1.5 rounded-full bg-green-600 mr-2"></span>
                                  {service}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                          <h3 className="text-sm font-medium text-gray-900 mb-2">Community Feedback (sample data)</h3>
                          <div className="flex items-center mb-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < Math.floor(location.rating) ? 'text-yellow-500' : 'text-gray-300'}`} 
                                  fill={i < Math.floor(location.rating) ? 'currentColor' : 'none'} 
                                />
                              ))}
                            </div>
                            <span className="ml-2 text-sm text-gray-600">{location.rating} out of 5</span>
                          </div>
                          <p className="text-sm text-gray-600">{location.reviews} community ratings</p>
                          
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center text-sm">
                              <span className="w-28 flex-shrink-0 text-gray-500">Responsiveness:</span>
                              <div className="w-full bg-gray-200 h-2 rounded-full">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{ width: `${(location.rating / 5) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="flex items-center text-sm">
                              <span className="w-28 flex-shrink-0 text-gray-500">Helpfulness:</span>
                              <div className="w-full bg-gray-200 h-2 rounded-full">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{ width: `${((location.rating + 0.2) / 5) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="flex items-center text-sm">
                              <span className="w-28 flex-shrink-0 text-gray-500">Wait time:</span>
                              <div className="w-full bg-gray-200 h-2 rounded-full">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{ width: `${((location.rating - 0.5) / 5) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-6 flex space-x-3">
                          <a 
                            href={`tel:${location.phone.replace(/[^0-9]/g, '')}`}
                            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded text-center hover:bg-blue-700 transition-colors"
                          >
                            Call
                          </a>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : !googleMapsKey && (
                <div className="h-full flex items-center justify-center p-6">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-1">Select a location</h3>
                    <p className="text-gray-500 max-w-md">
                      Choose a legal aid provider from the list to view detailed information and contact options.
                    </p>
                  </div>
                </div>
              )}
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalAidMapPage;