import React, { useState } from 'react';
import { Users, AlertTriangle, FileText, Map, ChevronDown, Download, RefreshCw, CheckCircle2, Star, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// Mock data for dashboard
const incidentData = {
  totalReports: 287,
  recentReports: [
    { id: 'BH-X7Y2Z9', type: 'warrantless_arrest', location: 'Quezon City', date: '2025-04-15', status: 'under_review' },
    { id: 'BH-A8B3C1', type: 'excessive_force', location: 'Manila', date: '2025-04-14', status: 'investigating' },
    { id: 'BH-D4E5F6', type: 'harassment', location: 'Pasig City', date: '2025-04-13', status: 'resolved' },
    { id: 'BH-G7H8I9', type: 'warrantless_search', location: 'Makati City', date: '2025-04-12', status: 'referred' },
    { id: 'BH-J1K2L3', type: 'planting_evidence', location: 'Taguig City', date: '2025-04-11', status: 'pending' },
  ],
  byType: [
    { type: 'warrantless_arrest', count: 89, percent: 31 },
    { type: 'excessive_force', count: 67, percent: 23 },
    { type: 'harassment', count: 52, percent: 18 },
    { type: 'warrantless_search', count: 43, percent: 15 },
    { type: 'planting_evidence', count: 36, percent: 13 },
  ],
  byLocation: [
    { location: 'Quezon City', count: 78, percent: 27 },
    { location: 'Manila', count: 62, percent: 22 },
    { location: 'Caloocan', count: 48, percent: 17 },
    { location: 'Pasig', count: 41, percent: 14 },
    { location: 'Other', count: 58, percent: 20 },
  ],
  trendData: [
    { month: 'Jan', count: 32 },
    { month: 'Feb', count: 38 },
    { month: 'Mar', count: 42 },
    { month: 'Apr', count: 35 },
    { month: 'May', count: 40 },
    { month: 'Jun', count: 44 },
    { month: 'Jul', count: 49 },
    { month: 'Aug', count: 53 },
    { month: 'Sep', count: 48 },
    { month: 'Oct', count: 52 },
    { month: 'Nov', count: 55 },
    { month: 'Dec', count: 59 },
  ],
  serviceData: [
    { name: "PAO Main Office", ratings: 4.2, cases: 89, waitTime: "3.5 days" },
    { name: "CHR Regional Office", ratings: 4.5, cases: 74, waitTime: "2.1 days" },
    { name: "IBP QC Chapter", ratings: 3.9, cases: 45, waitTime: "5.2 days" },
    { name: "FLAG Office", ratings: 4.7, cases: 31, waitTime: "1.8 days" },
  ]
};

// Function to format incident type
const formatIncidentType = (type: string) => {
  const formatted = type.replace(/_/g, ' ');
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

// Function to get status badge color
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800';
    case 'investigating':
      return 'bg-blue-100 text-blue-800';
    case 'resolved':
      return 'bg-green-100 text-green-800';
    case 'referred':
      return 'bg-purple-100 text-purple-800';
    case 'pending':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Function to format status text
const formatStatus = (status: string) => {
  const formatted = status.replace(/_/g, ' ');
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const DashboardPage: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('monthly');

  // Redirect if not authenticated or not a barangay official
  React.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || (user && user.role !== 'barangay-official')) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  if (!isAuthenticated || (user && user.role !== 'barangay-official')) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Barangay Justice Dashboard</h1>
          <p className="mt-1 text-gray-500">
            Monitor reports, track patterns, and improve justice services in your community
          </p>
          <p className="mt-3 inline-block rounded bg-yellow-100 px-3 py-1 text-sm text-yellow-800">
            Sample data. These figures are not real reports.
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-sm font-medium text-gray-500">Total Reports</h2>
                <p className="text-2xl font-bold text-gray-900">{incidentData.totalReports}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                +8% from previous month
              </div>
              <div className="text-sm text-blue-600 font-medium cursor-pointer hover:text-blue-800">
                View all
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-sm font-medium text-gray-500">Open Cases</h2>
                <p className="text-2xl font-bold text-gray-900">
                  {incidentData.recentReports.filter(r => r.status !== 'resolved').length}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Requires attention
              </div>
              <div className="text-sm text-blue-600 font-medium cursor-pointer hover:text-blue-800">
                Prioritize
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-sm font-medium text-gray-500">Resolved</h2>
                <p className="text-2xl font-bold text-gray-900">
                  {incidentData.recentReports.filter(r => r.status === 'resolved').length}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                86% resolution rate
              </div>
              <div className="text-sm text-blue-600 font-medium cursor-pointer hover:text-blue-800">
                View details
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-red-100 p-3 rounded-lg">
                <Map className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-sm font-medium text-gray-500">Hotspot Areas</h2>
                <p className="text-2xl font-bold text-gray-900">3</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Needs intervention
              </div>
              <div className="text-sm text-blue-600 font-medium cursor-pointer hover:text-blue-800">
                View map
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Recent Reports */}
          <div className="bg-white rounded-lg shadow col-span-2">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">Recent Reports</h2>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                    <RefreshCw className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                    <Download className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Report ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {incidentData.recentReports.map((report) => (
                    <tr key={report.id} className="hover:bg-gray-50 cursor-pointer">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                        {report.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {formatIncidentType(report.type)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {report.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {report.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadge(report.status)}`}>
                          {formatStatus(report.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-gray-200 text-center">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                View all reports
              </button>
            </div>
          </div>

          {/* Incident Types */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">Incident Types</h2>
                <div className="relative">
                  <select
                    className="appearance-none bg-white border border-gray-300 py-1 px-3 pr-8 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                  >
                    <option value="weekly">This Week</option>
                    <option value="monthly">This Month</option>
                    <option value="yearly">This Year</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-2 h-4 w-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {incidentData.byType.map((item) => (
                  <div key={item.type}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {formatIncidentType(item.type)}
                      </span>
                      <span className="text-sm text-gray-500">{item.count} cases</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full" 
                        style={{ width: `${item.percent}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-4">Locations with Most Incidents</h3>
                <div className="space-y-4">
                  {incidentData.byLocation.map((item) => (
                    <div key={item.location}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {item.location}
                        </span>
                        <span className="text-sm text-gray-500">{item.count} cases</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="bg-red-500 h-2.5 rounded-full" 
                          style={{ width: `${item.percent}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service Performance */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Legal Service Performance</h2>
              <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-sm font-medium hover:bg-blue-100 transition-colors flex items-center">
                <Download className="h-4 w-4 mr-1" />
                Export Report
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service Provider
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User Rating
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cases Handled
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg. Wait Time
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Performance
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {incidentData.serviceData.map((service) => (
                  <tr key={service.name}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {service.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <div className="flex items-center">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < Math.floor(service.ratings) ? 'text-yellow-500' : 'text-gray-300'}`} 
                              fill={i < Math.floor(service.ratings) ? 'currentColor' : 'none'} 
                            />
                          ))}
                        </div>
                        <span className="ml-2">{service.ratings}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {service.cases}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {service.waitTime}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className={`h-2.5 rounded-full ${
                            service.ratings > 4.5 ? 'bg-green-500' : 
                            service.ratings > 4.0 ? 'bg-blue-500' : 
                            service.ratings > 3.5 ? 'bg-yellow-500' : 'bg-red-500'
                          }`} 
                          style={{ width: `${(service.ratings / 5) * 100}%` }}
                        ></div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Items */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recommended Actions</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Hotspot Alert: Barangay Commonwealth</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      25% increase in warrantless arrests reported in the past month. Consider increasing legal aid presence and community education.
                    </p>
                    <button className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-800">
                      View detailed report
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-start">
                  <Users className="h-5 w-5 text-blue-500 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Legal Aid Gap Detected</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Eastern sector of the barangay lacks accessible legal services. Consider mobile PAO scheduling or community paralegal training.
                    </p>
                    <button className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-800">
                      Schedule resource allocation meeting
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-start">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Success Story: Rights Education Impact</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Areas with legal rights workshops show 40% fewer illegal detention reports. Consider expanding the program to other sectors.
                    </p>
                    <button className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-800">
                      View education resources
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-start">
                  <Clock className="h-5 w-5 text-red-500 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Response Time Alert</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Average wait time for legal assistance has increased to 3.5 days. Target response time is 2 days or less.
                    </p>
                    <button className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-800">
                      Implement response plan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;