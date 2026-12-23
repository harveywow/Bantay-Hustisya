import React, { useCallback, useState, useEffect } from 'react';
import { MapPin, Info, AlertCircle, Check, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { incidentReportsService, isDemoSession } from '../services/incidentReports';
import type { IncidentReport } from '../services/incidentReports';
import { getCurrentCoordinates } from '../lib/geolocation';

type IncidentType = 
  | 'warrantless_arrest' 
  | 'warrantless_search' 
  | 'excessive_force' 
  | 'illegal_detention' 
  | 'harassment' 
  | 'extortion' 
  | 'planting_evidence'
  | 'other';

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

const IncidentReportPage: React.FC = () => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [wantsAnonymous, setWantsAnonymous] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [incidentType, setIncidentType] = useState<IncidentType | ''>('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [officerInfo, setOfficerInfo] = useState('');
  const [witnesses, setWitnesses] = useState('');
  const [reportId, setReportId] = useState('');
  const [submittedReports, setSubmittedReports] = useState<IncidentReport[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userId = user?.id;
  const isDemo = isDemoSession(userId);
  // Logging out mid-report must not leave an unnamed "identified" report behind.
  const isAnonymous = wantsAnonymous || !userId;

  const loadUserReports = useCallback(async () => {
    if (!userId) {
      setSubmittedReports([]);
      return;
    }
    try {
      setSubmittedReports(await incidentReportsService.getUserReports(userId));
    } catch (error) {
      console.error('Error loading reports:', error);
      toast.error('Failed to load your previous reports');
    }
  }, [userId]);

  useEffect(() => {
    loadUserReports();
  }, [loadUserReports]);

  const handleLocationDetect = async () => {
    setIsLocating(true);
    try {
      const { lat, lng } = await getCurrentCoordinates();
      const coordinates = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setLocation(prev => (prev.trim() ? `${prev.trim()} (${coordinates})` : coordinates));
      toast.success('Location added. You can also type the barangay and city.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not get your location.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (!incidentType || !location || !description) {
        throw new Error('Please fill in all required fields');
      }

      const reportData = {
        type: incidentType as IncidentType,
        location,
        description,
        reporter_id: isAnonymous ? null : userId ?? null,
        is_anonymous: isAnonymous,
        officer_info: officerInfo || null,
        witnesses: witnesses || null,
        evidence_urls: null,
        incident_date: new Date(date).toISOString()
      };

      setReportId(await incidentReportsService.createReport(reportData, userId));
      await loadUserReports();
      setStep(3);
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to submit report');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setIncidentType('');
    setLocation('');
    setDate('');
    setDescription('');
    setOfficerInfo('');
    setWitnesses('');
    setReportId('');
  };

  const incidentTypes = [
    { value: 'warrantless_arrest', label: 'Warrantless Arrest' },
    { value: 'warrantless_search', label: 'Warrantless Search' },
    { value: 'excessive_force', label: 'Excessive Force / Violence' },
    { value: 'illegal_detention', label: 'Illegal Detention' },
    { value: 'harassment', label: 'Harassment or Intimidation' },
    { value: 'extortion', label: 'Extortion / Bribery Attempt' },
    { value: 'planting_evidence', label: 'Planting of Evidence' },
    { value: 'other', label: 'Other Incident' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 bg-red-600 text-white">
          <h1 className="text-2xl md:text-3xl font-bold">Taga-Sumbong: Incident Reporter</h1>
          <p className="text-red-100 mt-1">
            Securely report incidents of police misconduct or rights violations
          </p>
        </div>
        
        {step === 1 && (
          <div className="p-6">
            <div className="mb-6 pb-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Important Information</h2>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Info className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-blue-700">
                      {isDemo
                        ? 'Demo mode: your report will not be sent to anyone or saved after you leave.'
                        : 'Your report is saved in Bantay Hustisya, where authorized officials and legal aid providers can read it.'}
                      {' '}It is not an official complaint and is not sent to the Commission on Human Rights (CHR). To file one, call the CHR at (02) 8294-8704.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <form>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reporting Option
                  </label>
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center space-x-2 ${
                        isAnonymous 
                          ? 'bg-red-50 border-red-600 text-red-700' 
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                      onClick={() => setWantsAnonymous(true)}
                    >
                      <span>Anonymous Report</span>
                      {isAnonymous && <Check className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      className={`flex-1 py-3 px-4 rounded-lg border flex items-center justify-center space-x-2 ${
                        !isAnonymous 
                          ? 'bg-blue-50 border-blue-600 text-blue-700' 
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                      }`}
                      disabled={!user}
                      onClick={() => setWantsAnonymous(false)}
                    >
                      <span>Identify Myself</span>
                      {!isAnonymous && <Check className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    {isAnonymous 
                      ? 'Your account is not attached to this report. Leave out details that could identify you.'
                      : 'Your account is attached to this report, and the officials who review it can see that.'}
                    {!user && (
                      <> <Link to="/login" className="text-blue-600 hover:text-blue-800">Log in</Link> if you want to identify yourself.</>
                    )}
                  </p>
                </div>
                
                <div>
                  <label htmlFor="incident-type" className="block text-sm font-medium text-gray-700 mb-1">
                    Type of Incident
                  </label>
                  <div className="relative">
                    <select
                      id="incident-type"
                      value={incidentType}
                      onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                      className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                      required
                    >
                      <option value="" disabled>Select incident type</option>
                      {incidentTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                      Location of Incident
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g., Barangay, City"
                        className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={handleLocationDetect}
                        disabled={isLocating}
                        aria-label="Use my current location"
                        title="Use my current location"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-red-600 disabled:opacity-50"
                      >
                        <MapPin className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                      Date and Time of Incident
                    </label>
                    <input
                      type="datetime-local"
                      id="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                      required
                    />
                  </div>
                </div>
                
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      if (incidentType && location && date) {
                        setStep(2);
                      } else {
                        toast.error('Please fill in all required fields');
                      }
                    }}
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
        
        {step === 2 && (
          <div className="p-6">
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Describe what happened
                  </label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    placeholder="Please provide as much detail as possible about the incident..."
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="officer-info" className="block text-sm font-medium text-gray-700 mb-1">
                    Officer Information (if known)
                  </label>
                  <input
                    type="text"
                    id="officer-info"
                    value={officerInfo}
                    onChange={(e) => setOfficerInfo(e.target.value)}
                    placeholder="Name, badge number, precinct, description, etc."
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                
                <div>
                  <label htmlFor="witnesses" className="block text-sm font-medium text-gray-700 mb-1">
                    Witnesses (if any)
                  </label>
                  <input
                    type="text"
                    id="witnesses"
                    value={witnesses}
                    onChange={(e) => setWitnesses(e.target.value)}
                    placeholder="Names and contact information of potential witnesses"
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg flex">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      Photos, videos and recordings cannot be attached here yet. Keep the original files somewhere safe and give them to your lawyer or the CHR.
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Back
                  </button>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting || !description}
                    className={`px-6 py-3 ${
                      isSubmitting || !description
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-red-600 hover:bg-red-700'
                    } text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors`}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
        
        {step === 3 && (
          <div className="p-6 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">{isDemo ? 'Demo Report Created' : 'Report Saved'}</h2>
            <p className="text-gray-600 mb-6">
              {isDemo
                ? 'This is a demo. Your report was not sent to anyone and will be gone after you leave.'
                : 'Your report is saved for authorized officials and legal aid providers to review.'}
            </p>
            
            <div className="bg-gray-50 p-6 rounded-lg inline-block mb-6">
              <div className="text-left">
                <p className="text-sm text-gray-500 mb-2">Your Report ID:</p>
                <p className="text-xl font-mono font-bold text-gray-800">{reportId}</p>
              </div>
            </div>
            
            <div className="space-y-4 mb-8 text-left mx-auto max-w-md">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">What happens next?</h3>
                <ol className="list-decimal ml-5 space-y-2 text-sm text-gray-600">
                  <li>Print this page or write down your Report ID.</li>
                  <li>Keep your evidence and the names of any witnesses.</li>
                  <li>For an official complaint, contact the CHR. For a free lawyer, contact the PAO.</li>
                </ol>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">Need immediate assistance?</h3>
                <p className="text-sm text-gray-600 mb-2">
                  If you or someone else is in immediate danger, call 911. For legal help:
                </p>
                <div className="space-y-1 text-sm">
                  <p className="flex"><span className="font-medium w-32">CHR:</span> (02) 8294-8704</p>
                  <p className="flex"><span className="font-medium w-32">PAO:</span> (02) 8929-9436</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
              >
                Submit Another Report
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Print Receipt
              </button>
            </div>
          </div>
        )}
        
        {user && submittedReports.length > 0 && step === 1 && (
          <div className="p-6 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Your Previous Reports</h3>
            <div className="space-y-4">
              {submittedReports.map((report) => (
                <div key={report.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Report ID: {report.id}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Type: {formatIncidentType(report.type)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Location: {report.location}
                      </p>
                      <p className="text-sm text-gray-600">
                        Status: <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(report.status)}`}>
                          {formatStatus(report.status)}
                        </span>
                      </p>
                    </div>
                    <p className="text-sm text-gray-500">
                      {report.created_at && new Date(report.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentReportPage;