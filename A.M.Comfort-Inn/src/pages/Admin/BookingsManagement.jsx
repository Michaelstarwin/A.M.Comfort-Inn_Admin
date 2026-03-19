import React, { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { adminApi } from '../../utils/api';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

const BookingStatusBadge = ({ status }) => {
  const statusColors = {
    Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Success: 'bg-green-100 text-green-800 border-green-200',
    Failed: 'bg-red-100 text-red-800 border-red-200',
    Refunded: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
      {status}
    </span>
  );
};

export const BookingsManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedBooking, setEditedBooking] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBooking, setNewBooking] = useState({
    guestInfo: {
      fullName: '',
      email: '',
      phone: '',
      country: 'India',
    },
    roomType: '',
    roomCount: 1,
    totalAmount: '',
    checkInDate: '',
    checkOutDate: '',
  });

  const handleNewBookingChange = (field, value) => {
    if (field.startsWith('guestInfo.')) {
      const key = field.split('.')[1];
      setNewBooking(prev => ({
        ...prev,
        guestInfo: { ...prev.guestInfo, [key]: value },
      }));
    } else {
      setNewBooking(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleCreateBooking = async () => {
    try {
      const payload = {
        guestInfo: newBooking.guestInfo,
        roomType: newBooking.roomType,
        roomCount: newBooking.roomCount,
        totalAmount: Number(newBooking.totalAmount),
        checkInDate: newBooking.checkInDate,
        checkOutDate: newBooking.checkOutDate,
      };

      const response = await adminApi.createBooking(payload);

      if (response.success) {
        toast.success('Booking created successfully');
        fetchBookings();
        setShowAddModal(false);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create booking');
    }
  };

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filters = {};
      if (filterStatus !== 'All') {
        filters.status = filterStatus;
      }
      if (searchQuery) {
        filters.search = searchQuery;
      }

      const response = await adminApi.getBookings(filters);
      if (response.success) {
        const bookingsData = response.data.data || response.data;
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      } else {
        throw new Error(response.message || 'Failed to fetch bookings');
      }
    } catch (err) {
      setError(err.message);
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, searchQuery]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const response = await adminApi.updateBookingStatus(bookingId, newStatus);
      if (response.success) {
        toast.success('Booking status updated');
        fetchBookings();
        setSelectedBooking(null);
        setIsEditMode(false);
      }
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleEdit = (booking) => {
    setSelectedBooking(booking);
    setEditedBooking({
      ...booking,
      guestInfo: { ...booking.guestInfo }
    });
    setIsEditMode(true);
  };

  const handleView = (booking) => {
    setSelectedBooking(booking);
    setIsEditMode(false);
  };

  const handleEditChange = (field, value) => {
    if (field.startsWith('guestInfo.')) {
      const guestField = field.split('.')[1];
      setEditedBooking({
        ...editedBooking,
        guestInfo: {
          ...editedBooking.guestInfo,
          [guestField]: value
        }
      });
    } else {
      setEditedBooking({
        ...editedBooking,
        [field]: value
      });
    }
  };

  const handleSaveEdit = async () => {
    try {
      const response = await adminApi.updateBooking(editedBooking.bookingId, editedBooking);
      if (response.success) {
        toast.success('Booking updated successfully');
        fetchBookings();
        setSelectedBooking(null);
        setIsEditMode(false);
        setEditedBooking(null);
      }
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    }
  };

  const handleDelete = (bookingId, guestName) => {
    setDeleteTarget({ bookingId, guestName });
  };

  const confirmDelete = async () => {
    try {
      const response = await adminApi.deleteBooking(deleteTarget.bookingId);
      if (response.success) {
        toast.success('Booking deleted successfully');
        fetchBookings();
      }
    } catch (err) {
      toast.error(`Error: ${err.message}`);
    } finally {
      setDeleteTarget(null);
    }
  };

  const closeModal = () => {
    setSelectedBooking(null);
    setIsEditMode(false);
    setEditedBooking(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mb-4 mx-auto"></div>
          <p className="text-gray-600 font-semibold text-lg">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Bookings Management
              </h2>
              <p className="text-gray-600 text-sm mt-1">Manage and track all hotel bookings</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 sm:flex-initial">
                <input
                  type="text"
                  placeholder="Search guest name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                />
                <svg className="absolute left-3 top-3 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-5 py-2.5 rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add New
              </button>

              <div className="relative">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full appearance-none px-4 py-2.5 border-2 border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-semibold text-gray-700 cursor-pointer hover:border-indigo-400 transition-all duration-200 pr-10"
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Success">Success</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg shadow-sm">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-white p-12 rounded-xl shadow-lg text-center">
            <svg className="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-gray-500 font-medium text-lg">No bookings found</p>
            <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or create a new booking</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Guest Name</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Check-in</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Check-out</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Room Type</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <tr key={booking.bookingId} className="hover:bg-indigo-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                {booking.guestInfo?.fullName?.charAt(0) || 'G'}
                              </span>
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-semibold text-gray-900">{booking.guestInfo?.fullName || 'N/A'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {booking.guestInfo?.email || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(booking.checkInDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {booking.roomType}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                          ₹{booking.totalAmount?.toLocaleString() || '0'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <BookingStatusBadge status={booking.paymentStatus} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleView(booking)}
                              className="text-indigo-600 hover:text-indigo-900 font-semibold transition-colors duration-150 cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleEdit(booking)}
                              className="text-green-600 hover:text-green-900 font-semibold transition-colors duration-150 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(booking.bookingId, booking.guestInfo?.fullName)}
                              className="text-red-600 hover:text-red-900 font-semibold transition-colors duration-150 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile/Tablet Card View */}
            <div className="lg:hidden space-y-4">
              {bookings.map((booking) => (
                <div key={booking.bookingId} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-200">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 h-12 w-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            {booking.guestInfo?.fullName?.charAt(0) || 'G'}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-gray-900">{booking.guestInfo?.fullName || 'N/A'}</h3>
                          <p className="text-sm text-gray-600">{booking.guestInfo?.email || 'N/A'}</p>
                        </div>
                      </div>
                      <BookingStatusBadge status={booking.paymentStatus} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Check-in</p>
                        <p className="text-sm font-semibold text-gray-900">{new Date(booking.checkInDate).toLocaleDateString()}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Check-out</p>
                        <p className="text-sm font-semibold text-gray-900">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Room Type</p>
                        <p className="text-sm font-semibold text-gray-900">{booking.roomType}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Amount</p>
                        <p className="text-sm font-bold text-indigo-600">₹{booking.totalAmount?.toLocaleString() || '0'}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(booking)}
                        className="flex-1 bg-indigo-50 text-indigo-600 px-4 py-2.5 rounded-lg hover:bg-indigo-100 transition-all duration-200 font-semibold text-sm border border-indigo-200 cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleEdit(booking)}
                        className="flex-1 bg-green-50 text-green-600 px-4 py-2.5 rounded-lg hover:bg-green-100 transition-all duration-200 font-semibold text-sm border border-green-200 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(booking.bookingId, booking.guestInfo?.fullName)}
                        className="flex-1 bg-red-50 text-red-600 px-4 py-2.5 rounded-lg hover:bg-red-100 transition-all duration-200 font-semibold text-sm border border-red-200 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Add Booking Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 sm:px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg sm:text-xl font-bold text-white">Add New Booking</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200 cursor-pointer"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Guest Name</label>
                    <input
                      value={newBooking.guestInfo.fullName}
                      onChange={e => handleNewBookingChange('guestInfo.fullName', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newBooking.guestInfo.email}
                      onChange={e => handleNewBookingChange('guestInfo.email', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="email@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={newBooking.guestInfo.phone}
                      onChange={e => handleNewBookingChange('guestInfo.phone', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Type</label>
                    <select
                      value={newBooking.roomType}
                      onChange={e => handleNewBookingChange('roomType', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="">Select Room</option>
                      <option value="Standard">Standard</option>
                      <option value="Deluxe">Deluxe</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                    <input
                      value={newBooking.guestInfo.country}
                      onChange={e => handleNewBookingChange('guestInfo.country', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      placeholder="India"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (₹)</label>
                    <input
                      type="number"
                      placeholder='0'
                      value={newBooking.totalAmount}
                      onChange={e => handleNewBookingChange('totalAmount', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Check-in Date</label>
                    <input
                      type="date"
                      value={newBooking.checkInDate}
                      onChange={e => handleNewBookingChange('checkInDate', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Check-out Date</label>
                    <input
                      type="date"
                      value={newBooking.checkOutDate}
                      onChange={e => handleNewBookingChange('checkOutDate', e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-semibold transition-all duration-200 border border-gray-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateBooking}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 font-semibold transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                  >
                    Create Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View/Edit Booking Modal */}
        {selectedBooking && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 sm:px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {isEditMode ? 'Edit Booking' : 'Booking Details'}
                </h3>
                <button
                  onClick={closeModal}
                  className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors duration-200 cursor-pointer"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Guest Name</label>
                    {isEditMode ? (
                      <input
                        type="text"
                        value={editedBooking.guestInfo?.fullName || ''}
                        onChange={(e) => handleEditChange('guestInfo.fullName', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{selectedBooking.guestInfo?.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    {isEditMode ? (
                      <input
                        type="email"
                        value={editedBooking.guestInfo?.email || ''}
                        onChange={(e) => handleEditChange('guestInfo.email', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{selectedBooking.guestInfo?.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                    {isEditMode ? (
                      <input
                        type="tel"
                        value={editedBooking.guestInfo?.phone || ''}
                        onChange={(e) => handleEditChange('guestInfo.phone', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{selectedBooking.guestInfo?.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                    {isEditMode ? (
                      <input
                        type="text"
                        value={editedBooking.guestInfo?.country || 'India'}
                        onChange={(e) => handleEditChange('guestInfo.country', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{selectedBooking.guestInfo?.country || 'India'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Room Type</label>
                    {isEditMode ? (
                      <input
                        type="text"
                        value={editedBooking.roomType || ''}
                        onChange={(e) => handleEditChange('roomType', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{selectedBooking.roomType}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Total Amount</label>
                    {isEditMode ? (
                      <input
                        type="number"
                        value={editedBooking.totalAmount || ''}
                        onChange={(e) => handleEditChange('totalAmount', parseFloat(e.target.value))}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-indigo-600 font-bold bg-gray-50 px-4 py-2.5 rounded-lg">₹{selectedBooking.totalAmount?.toLocaleString()}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Check-in</label>
                    {isEditMode ? (
                      <input
                        type="date"
                        value={editedBooking.checkInDate?.split('T')[0] || ''}
                        onChange={(e) => handleEditChange('checkInDate', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{new Date(selectedBooking.checkInDate).toLocaleDateString()}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Check-out</label>
                    {isEditMode ? (
                      <input
                        type="date"
                        value={editedBooking.checkOutDate?.split('T')[0] || ''}
                        onChange={(e) => handleEditChange('checkOutDate', e.target.value)}
                        className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium bg-gray-50 px-4 py-2.5 rounded-lg">{new Date(selectedBooking.checkOutDate).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>

                {isEditMode ? (
                  <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                    <button
                      onClick={closeModal}
                      className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-semibold transition-all duration-200 border border-gray-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 font-semibold transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <label className="block text-sm font-bold text-gray-700 mb-3">Update Booking Status</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['Pending', 'Success', 'Failed', 'Refunded'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(selectedBooking.bookingId, status)}
                          className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                            selectedBooking.paymentStatus === status
                              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-center w-16 h-16 mx-auto bg-red-100 rounded-full mb-4">
                <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-center mb-2 text-gray-900">Delete Booking</h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to delete the booking for{' '}
                <span className="font-bold text-gray-900">{deleteTarget.guestName}</span>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-semibold transition-all duration-200 border border-gray-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 font-semibold transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Toaster position="top-right" />
    </div>
  );
};