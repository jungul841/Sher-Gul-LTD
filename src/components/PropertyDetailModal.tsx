import React, { useState, useEffect } from 'react';
import { X, MapPin, Bed, Bath, Home, Calendar, ShieldCheck, CheckCircle2, Phone, ChevronLeft, ChevronRight } from 'lucide-react';
import { Property } from '../types';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onBookViewing?: (property: Property) => void;
}

export function PropertyDetailModal({ property, onClose }: PropertyDetailModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    setActivePhotoIndex(0);
    setSubmitted(false);
  }, [property?.id]);

  if (!property) return null;

  const photos = property.photos && property.photos.length > 0 ? property.photos : [];
  const currentPhoto = photos[activePhotoIndex] || photos[0] || '';

  const handlePrevPhoto = () => {
    setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-gray-100 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-slate-900">
          {currentPhoto && (
            <img
              src={currentPhoto}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

          {/* Multi-photo navigation */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevPhoto}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-colors backdrop-blur-xs"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextPhoto}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-colors backdrop-blur-xs"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="absolute top-4 right-16 bg-black/55 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-xs">
                {activePhotoIndex + 1} / {photos.length}
              </span>
            </>
          )}
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2.5 rounded-full transition-colors backdrop-blur-xs"
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badges on image */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                property.status === 'Available'
                  ? 'bg-green-600 text-white shadow-xs'
                  : property.status === 'Under Offer'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-700 text-slate-100'
              }`}
            >
              {property.status}
            </span>
            <span className="bg-white/90 text-gray-900 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
              {property.propertyType}
            </span>
          </div>

          {/* Bottom Title Bar on Image */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">{property.title}</h2>
                <div className="flex items-center space-x-1.5 text-slate-200 text-sm mt-1">
                  <MapPin className="w-4 h-4 text-white/80" />
                  <span>{property.address}, {property.postcode}</span>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  £{property.rentPcm.toLocaleString()} <span className="text-sm font-normal text-slate-200">PCM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Thumbnail Strip */}
        {photos.length > 1 && (
          <div className="flex gap-2 px-6 pt-4 overflow-x-auto bg-white">
            {photos.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={`w-20 h-14 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === activePhotoIndex ? 'border-primary ring-1 ring-primary/30' : 'border-transparent opacity-65 hover:opacity-100'
                }`}
              >
                <img src={src} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <div className="p-2">
                  <div className="flex items-center justify-center space-x-1.5 text-gray-500 mb-1">
                    <Bed className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold">Bedrooms</span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">{property.bedrooms}</div>
                </div>

                <div className="p-2">
                  <div className="flex items-center justify-center space-x-1.5 text-gray-500 mb-1">
                    <Bath className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold">Bathrooms</span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">{property.bathrooms}</div>
                </div>

                <div className="p-2">
                  <div className="flex items-center justify-center space-x-1.5 text-gray-500 mb-1">
                    <Home className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold">Furnishing</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900 truncate">{property.furnishing}</div>
                </div>

                <div className="p-2">
                  <div className="flex items-center justify-center space-x-1.5 text-gray-500 mb-1">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold">Available</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900 truncate">{property.availableFrom}</div>
                </div>
              </div>

              {/* Deposit */}
              <div className="flex items-center space-x-2 text-sm text-slate-700 bg-emerald-50/70 border border-emerald-200/60 p-3.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0" />
                <span><strong>Deposit:</strong> £{property.deposit.toLocaleString()}</span>
              </div>

              {/* Description */}
              {property.description && (
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                    {property.description}
                  </p>
                </div>
              )}

              {/* Features List */}
              {property.features.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-3">Key Features</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
                    {property.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Col: Booking / Enquiry Form */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Book A Viewing</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Schedule an in-person or virtual walkthrough with our lettings team.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="font-bold text-emerald-900">Viewing Request Sent</h4>
                  <p className="text-xs text-emerald-700">
                    Thank you {formData.name || 'there'}! Our lettings manager will contact you at {formData.phone || formData.email || 'your contact details'} shortly to confirm your time slot.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs text-primary font-semibold underline hover:text-primary-light"
                  >
                    Submit another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 07700 900123"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="sarah@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Preferred Date / Time</label>
                    <input
                      type="text"
                      placeholder="e.g. Saturday afternoon"
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Questions / Notes</label>
                    <textarea
                      rows={2}
                      placeholder="Any specific requirements (pets, move-in date, etc.)"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-lg text-sm shadow-xs transition-colors"
                  >
                    Request Viewing
                  </button>

                  <div className="pt-2 text-center text-xs text-gray-500 space-y-1">
                    <p>Or call our lettings office directly:</p>
                    <div className="flex items-center justify-center space-x-2 font-semibold text-primary">
                      <Phone className="w-3.5 h-3.5" />
                      <span>01274 457577</span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
