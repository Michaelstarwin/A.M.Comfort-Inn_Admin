import React, { useState, useRef } from 'react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { adminApi } from '../../utils/api';
import { toast } from 'react-hot-toast';
import { AdminFormInput, AdminFormSelect } from './AdminFormControl';
import { XMarkIcon } from '@heroicons/react/24/solid';

// Validation schema
const roomSchema = z.object({
  roomType: z.string().min(3, 'Room type is required'),
  totalRooms: z.number().int().min(1, 'Total rooms must be at least 1'),
  currentRate: z.number().min(1, 'Rate must be a positive number'),
  status: z.enum(['Active', 'Inactive']),
  description: z.string().optional(),
});

export const RoomInventoryForm = ({ selectedRoom, onSuccess, onClear }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(selectedRoom?.imageUrl || null);
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);
  const isEditMode = Boolean(selectedRoom);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      roomType: selectedRoom?.roomType,
      totalRooms: selectedRoom?.totalRooms || 1,
      currentRate: selectedRoom?.currentRate || 1000,
      status: selectedRoom?.status || 'Active',
      description: selectedRoom?.description || '',
    }
  });

  useEffect(() => {
    console.log('Selected room:', selectedRoom);
    console.log('Image URL:', selectedRoom?.imageUrl);

    if (selectedRoom?.imageUrl) {
      setImagePreview(selectedRoom.imageUrl);
      setSelectedImage(null);
    } else {
      setImagePreview(null);
      setSelectedImage(null);
    }
  }, [selectedRoom]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }

      setSelectedImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('roomType', data.roomType);
      formData.append('totalRooms', data.totalRooms.toString());
      formData.append('currentRate', data.currentRate.toString());
      formData.append('status', data.status);
      if (data.description) {
        formData.append('description', data.description);
      }

      // Add image if selected
      if (selectedImage) {
        formData.append('image', selectedImage);
      }

      if (isEditMode) {
        await adminApi.updateRoom(selectedRoom.roomId, formData);
      } else {
        await adminApi.createRoom(formData);
      }

      onSuccess(); // Triggers refresh and clears form
      reset(); // Clear form fields
      handleRemoveImage();
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg">
      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {isEditMode ? 'Edit Room Type' : 'Create New Room Type'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {isEditMode ? 'Update room details and settings' : 'Add a new room type to your inventory'}
            </p>
          </div>
          {isEditMode && (
            <button
              type="button"
              onClick={() => { reset(); onClear(); handleRemoveImage(); }}
              className="self-start sm:self-auto px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-all duration-200 border border-indigo-200 cursor-pointer"
            >
              Clear & New
            </button>
          )}
        </div>

        {/* Image Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 sm:p-5 bg-white hover:border-indigo-400 transition-all duration-200">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <label className="text-sm font-semibold text-gray-700">Room Image</label>
          </div>

          {imagePreview ? (
            <div className="relative w-full group">
              <img
                src={imagePreview}
                alt="Room Preview"
                className="w-full h-48 sm:h-56 lg:h-64 object-cover rounded-lg shadow-md"
                onLoad={(e) => {
                  console.log('Image loaded successfully:', e.target.src);
                }}
                onError={(e) => {
                  console.log('Image failed to load:', e.target.src);
                  if (!e.target.src.includes('deluxe-room-am-comfort')) {
                    e.target.src = '/deluxe-room-am-comfort-inn-pondicherry.jpeg';
                  } else {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `
                      <div class="w-full h-48 sm:h-56 lg:h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                        <p class="text-gray-500">Image not available</p>
                      </div>
                    `;
                  }
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <XMarkIcon className="h-5 w-5" />
                  Remove Image
                </button>
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-3 right-3 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg transition-all duration-200 hover:scale-110 cursor-pointer"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer text-center py-10 sm:py-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg hover:from-indigo-50 hover:to-purple-50 transition-all duration-200 border-2 border-transparent hover:border-indigo-200"
            >
              <div className="flex flex-col items-center">
                <div className="bg-indigo-100 p-4 rounded-full mb-4">
                  <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-gray-700 font-semibold mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>

        {/* Form Fields */}
        <div className="space-y-4 sm:space-y-5">
          <AdminFormInput
            label="Room Type Name"
            name="roomType"
            type="text"
            register={register}
            error={errors.roomType}
            placeholder="e.g., Deluxe Suite, Executive Room"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <AdminFormInput
              label="Total Rooms"
              name="totalRooms"
              type="number"
              register={register}
              error={errors.totalRooms}
              parseAs="number"
              placeholder="10"
            />
            <AdminFormInput
              label="Current Rate (₹/night)"
              name="currentRate"
              type="number"
              register={register}
              error={errors.currentRate}
              parseAs="number"
              placeholder="2500"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              {...register('description')}
              placeholder="Describe the room features, amenities, and unique selling points..."
              rows="4"
              className="block w-full px-4 py-3 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
            />
          </div>

          <AdminFormSelect
            label="Status"
            name="status"
            register={register}
            error={errors.status}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </AdminFormSelect>
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold py-3.5 px-6 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isEditMode ? 'Saving Changes...' : 'Creating Room...'}
              </>
            ) : (
              <>
                {isEditMode ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Changes
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create Room Type
                  </>
                )}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};