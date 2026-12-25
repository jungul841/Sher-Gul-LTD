import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Upload, Star, Trash2 } from 'lucide-react';
import { Property } from '../types';

interface PropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (property: Property) => boolean | void;
  propertyToEdit?: Property | null;
  defaultStatus?: Property['status'];
  defaultAvailableFrom?: string;
}

const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.78;

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not load image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          if (width >= height) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          } else {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function PropertyModal({
  isOpen,
  onClose,
  onSave,
  propertyToEdit,
  defaultStatus = 'Available',
  defaultAvailableFrom = 'Available Now',
}: PropertyModalProps) {
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [postcode, setPostcode] = useState('');
  const [rentPcm, setRentPcm] = useState<number>(950);
  const [deposit, setDeposit] = useState<number>(1095);
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [bathrooms, setBathrooms] = useState<number>(1);
  const [propertyType, setPropertyType] = useState<Property['propertyType']>('Apartment');
  const [furnishing, setFurnishing] = useState<Property['furnishing']>('Unfurnished');
  const [status, setStatus] = useState<Property['status']>(defaultStatus);
  const [availableFrom, setAvailableFrom] = useState(defaultAvailableFrom);
  const [photos, setPhotos] = useState<string[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState('');
  const [description, setDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (propertyToEdit) {
      setTitle(propertyToEdit.title);
      setAddress(propertyToEdit.address);
      setPostcode(propertyToEdit.postcode);
      setRentPcm(propertyToEdit.rentPcm);
      setDeposit(propertyToEdit.deposit);
      setBedrooms(propertyToEdit.bedrooms);
      setBathrooms(propertyToEdit.bathrooms);
      setPropertyType(propertyToEdit.propertyType);
      setFurnishing(propertyToEdit.furnishing);
      setStatus(propertyToEdit.status);
      setAvailableFrom(propertyToEdit.availableFrom);
      setPhotos(propertyToEdit.photos || []);
      setFeatures(propertyToEdit.features || []);
      setDescription(propertyToEdit.description);
    } else {
      setTitle('');
      setAddress('');
      setPostcode('');
      setRentPcm(950);
      setDeposit(1095);
      setBedrooms(2);
      setBathrooms(1);
      setPropertyType('Apartment');
      setFurnishing('Unfurnished');
      setStatus(defaultStatus);
      setAvailableFrom(defaultAvailableFrom);
      setPhotos([]);
      setFeatures([]);
      setDescription('');
    }
    setFeatureInput('');
    setIsDragging(false);
    setErrors({});
  }, [propertyToEdit, isOpen, defaultStatus, defaultAvailableFrom]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const imageFiles = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setErrors((prev) => ({ ...prev, photos: 'Please drop or select image files (JPG, PNG, WEBP).' }));
      return;
    }

    setIsProcessingPhotos(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.photos;
      return next;
    });

    try {
      const compressed = await Promise.all(imageFiles.map((file) => compressImageFile(file)));
      setPhotos((prev) => [...prev, ...compressed]);
    } catch {
      setErrors((prev) => ({ ...prev, photos: 'Could not process one or more photos. Please try another image.' }));
    } finally {
      setIsProcessingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSetCoverPhoto = (index: number) => {
    setPhotos((prev) => {
      if (index === 0) return prev;
      const chosen = prev[index];
      return [chosen, ...prev.filter((_, idx) => idx !== index)];
    });
  };

  const handleAddFeature = () => {
    if (featureInput.trim()) {
      setFeatures((prev) => [...prev, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (indexToRemove: number) => {
    setFeatures((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!address.trim()) newErrors.address = 'Street address is required';
    if (!postcode.trim()) newErrors.postcode = 'Postcode is required';
    if (rentPcm <= 0) newErrors.rentPcm = 'Rent amount must be greater than 0';
    if (deposit < 0) newErrors.deposit = 'Deposit cannot be negative';
    if (photos.length === 0) newErrors.photos = 'Please add at least one photo';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newProperty: Property = {
      id: propertyToEdit ? propertyToEdit.id : `prop-${Date.now()}`,
      title: title.trim(),
      address: address.trim(),
      postcode: postcode.trim().toUpperCase(),
      rentPcm: Number(rentPcm),
      deposit: Number(deposit),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      propertyType,
      furnishing,
      status,
      availableFrom: availableFrom.trim() || 'Available Now',
      photos,
      features,
      description: description.trim(),
      dateAdded: propertyToEdit ? propertyToEdit.dateAdded : new Date().toISOString().split('T')[0],
    };

    const result = onSave(newProperty);
    if (result === false) {
      setErrors({ photos: 'Storage limit reached. Try removing a few photos or using smaller images.' });
      return;
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-gray-100 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-primary px-6 py-5 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {propertyToEdit ? 'Edit Property' : 'Add Property'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Modern 3-Bedroom Semi-Detached House"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-hidden focus:ring-2 focus:ring-primary ${
                errors.title ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Street Address & Postcode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Street Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Emm Lane, Heaton, Bradford"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-hidden focus:ring-2 focus:ring-primary ${
                  errors.address ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Postcode <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. BD9 4JN"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-hidden focus:ring-2 focus:ring-primary ${
                  errors.postcode ? 'border-red-500 bg-red-50' : 'border-gray-300'
                }`}
              />
              {errors.postcode && <p className="text-xs text-red-500 mt-1">{errors.postcode}</p>}
            </div>
          </div>

          {/* Rent, Deposit, Bedrooms, Bathrooms */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Rent Amount (£)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={rentPcm}
                onChange={(e) => setRentPcm(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              />
              {errors.rentPcm && <p className="text-xs text-red-500 mt-1">{errors.rentPcm}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Deposit Amount (£)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              />
              {errors.deposit && <p className="text-xs text-red-500 mt-1">{errors.deposit}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Bedrooms</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Bed' : 'Beds'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Bathrooms</label>
              <select
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              >
                {[1, 2, 3, 4].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Bath' : 'Baths'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Property Type, Furnished / Unfurnished, Listing Status, Available Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as Property['propertyType'])}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              >
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Semi-Detached">Semi-Detached</option>
                <option value="Detached">Detached</option>
                <option value="Terraced">Terraced</option>
                <option value="Studio">Studio</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Furnished / Unfurnished</label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value as Property['furnishing'])}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              >
                <option value="Unfurnished">Unfurnished</option>
                <option value="Furnished">Furnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Listing Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Property['status'])}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm font-medium"
              >
                <option value="Available">Available</option>
                <option value="Under Offer">Under Offer</option>
                <option value="Let Agreed">Let Agreed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Available Date</label>
              <input
                type="text"
                placeholder="e.g. Available Now"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-md border border-gray-300 text-sm"
              />
            </div>
          </div>

          {/* Photos (Drag & Drop from Desktop) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-gray-700">
                Photos <span className="text-red-500">*</span>
              </label>
              {photos.length > 0 && (
                <span className="text-xs text-gray-500">{photos.length} {photos.length === 1 ? 'photo' : 'photos'} added</span>
              )}
            </div>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : errors.photos
                  ? 'border-red-400 bg-red-50/40'
                  : 'border-gray-300 bg-slate-50 hover:border-primary hover:bg-slate-100/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFiles(e.target.files)}
                className="hidden"
              />
              <Upload className="w-7 h-7 mx-auto text-primary mb-2" />
              <p className="text-sm font-semibold text-gray-800">
                {isProcessingPhotos
                  ? 'Adding photos...'
                  : 'Drag and drop photos here from your desktop'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                or click to browse your computer (multiple photos supported)
              </p>
            </div>
            {errors.photos && <p className="text-xs text-red-500">{errors.photos}</p>}

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {photos.map((src, idx) => (
                  <div
                    key={idx}
                    className={`group relative rounded-lg overflow-hidden aspect-[4/3] border-2 ${
                      idx === 0 ? 'border-primary' : 'border-gray-200'
                    }`}
                  >
                    <img src={src} alt={`Property photo ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Cover
                      </span>
                    )}
                    <div className="absolute top-1.5 right-1.5 flex items-center space-x-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetCoverPhoto(idx);
                          }}
                          title="Set as cover photo"
                          className="p-1.5 bg-white/95 hover:bg-white text-gray-800 rounded-md shadow-xs"
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemovePhoto(idx);
                        }}
                        title="Remove photo"
                        className="p-1.5 bg-white/95 hover:bg-red-50 text-red-600 rounded-md shadow-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Key Features */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-700">Key Features</label>
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Add a feature (e.g. Private garden, Driveway parking)"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-md border border-gray-300 text-sm"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="bg-slate-100 hover:bg-slate-200 text-gray-800 font-semibold px-4 py-2 rounded-md text-sm transition-colors flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
            {features.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {features.map((feat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center space-x-1.5 bg-slate-100 text-slate-800 text-xs px-3 py-1 rounded-full border border-slate-200"
                  >
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              rows={4}
              placeholder="Describe the property..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-gray-200 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessingPhotos}
              className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-light text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60"
            >
              {propertyToEdit ? 'Save Changes' : 'Publish Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
