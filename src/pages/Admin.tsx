import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Lock, 
  Unlock, 
  Trash2, 
  Edit, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  ExternalLink,
  ShieldCheck,
  Eye,
  Download,
  Upload
} from 'lucide-react';
import { Property } from '../types';
import {
  getStoredProperties,
  saveStoredProperties,
  normalizeProperty
} from '../data/initialProperties';
import { PropertyModal } from '../components/PropertyModal';

const OWNER_PASSCODE = 'shergul';
const AUTH_STORAGE_KEY = 'shergul_owner_session';

export function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  });
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [properties, setProperties] = useState<Property[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Available' | 'Under Offer' | 'Let Agreed' | 'all'>('Available');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      setProperties(getStoredProperties());
    }
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().toLowerCase() === OWNER_PASSCODE || passcode.trim().toLowerCase() === 'admin') {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      setLoginError('');
      setProperties(getStoredProperties());
    } else {
      setLoginError('Incorrect passcode. Please enter the owner passcode.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setPasscode('');
  };

  const handleSaveProperty = (savedProperty: Property): boolean => {
    const exists = properties.some((p) => p.id === savedProperty.id);
    const updated = exists
      ? properties.map((p) => (p.id === savedProperty.id ? savedProperty : p))
      : [savedProperty, ...properties];

    const saved = saveStoredProperties(updated);
    if (!saved) {
      return false;
    }
    setProperties(updated);
    showToast(
      exists
        ? `Property "${savedProperty.title}" updated.`
        : `New property "${savedProperty.title}" published!`
    );
    return true;
  };

  const handleDeleteProperty = (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      setProperties((prev) => {
        const updated = prev.filter((p) => p.id !== id);
        saveStoredProperties(updated);
        showToast('Property deleted.');
        return updated;
      });
    }
  };

  const handleStatusChange = (id: string, nextStatus: Property['status']) => {
    setProperties((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const nextAvailableFrom =
            nextStatus === 'Available' && (p.availableFrom === 'Let Agreed' || p.availableFrom === 'Under Offer')
              ? 'Available Now'
              : nextStatus === 'Let Agreed' && p.availableFrom === 'Available Now'
              ? 'Let Agreed'
              : p.availableFrom;
          return { ...p, status: nextStatus, availableFrom: nextAvailableFrom };
        }
        return p;
      });
      saveStoredProperties(updated);
      showToast(
        nextStatus === 'Available'
          ? 'Moved to Available Properties (ready to let).'
          : `Status updated to ${nextStatus}.`
      );
      return updated;
    });
  };

  const handleDeleteAllProperties = () => {
    if (window.confirm('Delete all properties so you can start fresh?')) {
      saveStoredProperties([]);
      setProperties([]);
      showToast('All properties deleted.');
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(properties, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shergul-properties-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded.');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          showToast('Invalid backup file.');
          return;
        }
        const normalized = parsed.map(normalizeProperty);
        const saved = saveStoredProperties(normalized);
        if (!saved) {
          showToast('Storage limit reached — could not import all photos.');
          return;
        }
        setProperties(normalized);
        showToast(`Imported ${normalized.length} ${normalized.length === 1 ? 'property' : 'properties'}.`);
      } catch {
        showToast('Could not read backup file.');
      }
    };
    reader.readAsText(file);
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchAddress = p.address.toLowerCase().includes(q);
        const matchPostcode = p.postcode.toLowerCase().includes(q);
        return matchTitle || matchAddress || matchPostcode;
      }
      return true;
    });
  }, [properties, searchQuery, statusFilter]);

  // LOGIN SCREEN FOR OWNER
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Owner Portal</h1>
            <p className="text-xs text-gray-500">
              Restricted management area. Only authorized agency staff can publish or edit property listings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Owner Passcode
              </label>
              <input
                type="password"
                placeholder="Enter passcode (default: shergul)"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setLoginError('');
                }}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary"
                autoFocus
              />
              {loginError && (
                <div className="flex items-center space-x-1.5 text-xs text-red-600 mt-1.5 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}
              <p className="text-[11px] text-gray-400 mt-1.5">
                Hint: Passcode is <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-700">shergul</code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-lg text-sm transition-colors shadow-xs"
            >
              Sign In to Management Portal
            </button>

            <div className="pt-2 text-center">
              <Link to="/properties" className="text-xs text-gray-500 hover:text-gray-900 inline-flex items-center space-x-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Public Properties Page</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // AUTHENTICATED OWNER DASHBOARD
  const availableCount = properties.filter((p) => p.status === 'Available').length;
  const underOfferCount = properties.filter((p) => p.status === 'Under Offer').length;
  const letAgreedCount = properties.filter((p) => p.status === 'Let Agreed').length;

  const adminTabs: Array<{ id: 'Available' | 'Under Offer' | 'Let Agreed' | 'all'; label: string; count: number }> = [
    { id: 'Available', label: 'Available Properties', count: availableCount },
    { id: 'Under Offer', label: 'Under Offer', count: underOfferCount },
    { id: 'Let Agreed', label: 'Let Agreed', count: letAgreedCount },
    { id: 'all', label: 'All Properties', count: properties.length },
  ];

  const modalDefaultStatus: Property['status'] = statusFilter === 'all' ? 'Available' : statusFilter;
  const modalDefaultAvailableFrom = modalDefaultStatus === 'Available' ? 'Available Now' : modalDefaultStatus;

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center space-x-3 text-sm animate-fade-in border border-gray-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-primary text-white py-8 border-b border-primary-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-white/20 text-white px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Owner Mode Active</span>
                </span>
                <span className="text-slate-300 text-xs">Private Dashboard</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1">Property Listings Management</h1>
              <p className="text-xs text-slate-300 mt-1">
                Add, update, or remove properties. Changes will appear immediately on the public website.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/properties"
                target="_blank"
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center space-x-1.5"
              >
                <Eye className="w-4 h-4" />
                <span>View Public Site</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </Link>
              <button
                onClick={handleLogout}
                className="bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors"
              >
                Log Out
              </button>
              <button
                onClick={() => {
                  setPropertyToEdit(null);
                  setIsModalOpen(true);
                }}
                className="bg-accent hover:bg-accent-hover text-gray-950 font-bold px-5 py-2.5 rounded-lg text-xs shadow-md transition-all flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{statusFilter === 'Available' ? 'Add Available Property' : 'Add Property'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <button
            type="button"
            onClick={() => setStatusFilter('Available')}
            className={`text-left bg-white p-5 rounded-xl border transition-all shadow-2xs ${
              statusFilter === 'Available' ? 'border-emerald-500 ring-1 ring-emerald-500/30' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-xs text-gray-500 font-medium">Available To Let</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{availableCount}</div>
            <span className="text-[11px] text-emerald-600/80">Empty &amp; ready for new tenants</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('Let Agreed')}
            className={`text-left bg-white p-5 rounded-xl border transition-all shadow-2xs ${
              statusFilter === 'Let Agreed' ? 'border-amber-500 ring-1 ring-amber-500/30' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-xs text-gray-500 font-medium">Let Agreed</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">{letAgreedCount}</div>
            <span className="text-[11px] text-amber-600/80">Tenancy secured</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`text-left bg-white p-5 rounded-xl border transition-all shadow-2xs ${
              statusFilter === 'all' ? 'border-primary ring-1 ring-primary/30' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <span className="text-xs text-gray-500 font-medium">Total Properties</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">{properties.length}</div>
            <span className="text-[11px] text-gray-400">Across all tabs</span>
          </button>
        </div>

        {/* Dedicated Portfolio Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-gray-200 mb-6">
          {adminTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center space-x-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors ${
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    active
                      ? tab.id === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-primary/10 text-primary'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter & Actions Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          <div className="w-full md:w-auto flex-1">
            {statusFilter === 'Available' && (
              <p className="text-xs text-gray-600 mb-2 md:mb-0 md:hidden">
                Empty properties ready to let immediately. These appear live on the public Available Properties tab.
              </p>
            )}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by title, street, or postcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-gray-300 focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
            {statusFilter === 'Available' && (
              <span className="hidden lg:inline text-xs text-gray-500">
                Empty &amp; ready to let — shown live on the public site
              </span>
            )}

            <button
              onClick={() => {
                setPropertyToEdit(null);
                setIsModalOpen(true);
              }}
              className="bg-primary hover:bg-primary-light text-white text-xs font-bold px-4 py-2 rounded-lg shadow-2xs transition-colors flex items-center space-x-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{statusFilter === 'Available' ? 'Add Available Property' : 'Add Property'}</span>
            </button>
          </div>
        </div>

        {/* Properties Table / List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
          {filteredProperties.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Building2 className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="font-semibold text-gray-800">
                {statusFilter === 'Available' ? 'No empty properties listed yet' : 'No properties found'}
              </p>
              <p className="text-xs mt-1">
                {statusFilter === 'Available'
                  ? 'Add a vacant property ready to let and it will appear here and on the public site.'
                  : 'Try changing your search or add a new listing.'}
              </p>
              <button
                onClick={() => {
                  setPropertyToEdit(null);
                  setIsModalOpen(true);
                }}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold inline-flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{statusFilter === 'Available' ? 'Add Available Property' : 'Add Property'}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Property</th>
                    <th className="py-3.5 px-4">Rent PCM</th>
                    <th className="py-3.5 px-4">Type & Beds</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {filteredProperties.map((property) => (
                    <tr key={property.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={property.photos[0]}
                            alt={property.title}
                            className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-gray-200"
                          />
                          <div>
                            <div className="font-bold text-gray-900 line-clamp-1">{property.title}</div>
                            <div className="text-gray-500 text-[11px]">{property.address}, {property.postcode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">
                        £{property.rentPcm.toLocaleString()} <span className="text-[10px] text-gray-500">pcm</span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-700">
                        <div>{property.bedrooms} Bed {property.propertyType}</div>
                        <div className="text-[10px] text-gray-400">{property.furnishing}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Change status for ${property.title}`}
                          value={property.status}
                          onChange={(e) => handleStatusChange(property.id, e.target.value as Property['status'])}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border-0 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-primary/30 ${
                            property.status === 'Available'
                              ? 'bg-emerald-100 text-emerald-800'
                              : property.status === 'Under Offer'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <option value="Available">Available</option>
                          <option value="Under Offer">Under Offer</option>
                          <option value="Let Agreed">Let Agreed</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => {
                              setPropertyToEdit(property);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-gray-600 hover:text-primary hover:bg-slate-100 rounded-md transition-colors"
                            title="Edit listing"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProperty(property.id, property.title)}
                            className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Local storage backup & sample helpers */}
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          <p className="text-[11px] text-gray-500 max-w-xl">
            Listings are saved in this browser only. To move listings from the preview link to the published site (or another device), export a backup file here and import it there.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center space-x-1.5 text-xs text-primary hover:text-primary-light font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Listings Backup</span>
            </button>
            <label className="inline-flex items-center space-x-1.5 text-xs text-primary hover:text-primary-light font-semibold transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import Listings Backup</span>
              <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
            </label>
            {properties.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteAllProperties}
                className="inline-flex items-center space-x-1.5 text-xs text-red-600 hover:text-red-700 font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All Properties</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Property Modal */}
      <PropertyModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPropertyToEdit(null);
        }}
        onSave={handleSaveProperty}
        propertyToEdit={propertyToEdit}
        defaultStatus={modalDefaultStatus}
        defaultAvailableFrom={modalDefaultAvailableFrom}
      />
    </div>
  );
}
