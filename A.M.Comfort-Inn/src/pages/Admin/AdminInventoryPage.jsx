import React, { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { adminApi } from '../../utils/api';
import { RoomInventoryForm } from './RoomInventoryForm';

export const AdminInventoryPage = () => {
  const [rooms, setRooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');

  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.getRooms();
      if (res.success) setRooms(res.data || []);
      else throw new Error(res.message || 'Failed to fetch rooms');
    } catch (err) {
      toast.error(`Error loading rooms: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const openCreate = () => { setSelectedRoom(null); setShowModal(true); };
  const openEdit = (room) => { setSelectedRoom(room); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setSelectedRoom(null); };

  const handleFormSuccess = () => { toast.success('Room saved'); closeModal(); fetchRooms(); };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Deactivate this room type?')) return;
    try { await adminApi.deleteRoom(roomId); toast.success('Deactivated'); fetchRooms(); }
    catch (err) { toast.error(`Error: ${err.message}`); }
  };

  const filtered = rooms.filter(r => !search || (r.roomType || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4 md:p-6 lg:p-8">
      <Toaster position="top-right" />
      
      {/* Main Container */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          
          {/* Header Section */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Room Inventory</h2>
                <p className="text-indigo-100 text-sm mt-1">Manage your hotel room types and availability</p>
              </div>
              <button 
                onClick={openCreate} 
                className="bg-white text-indigo-600 px-5 py-2.5 rounded-lg hover:bg-indigo-50 transition-all duration-200 font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full sm:w-auto"
              >
                + Create Room
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-gray-200 bg-gray-50">
            <div className="relative max-w-md">
              <input
                type="search"
                placeholder="Search room type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-sm"
              />
              <svg className="absolute left-3 top-3 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Room Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Rate</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Rooms</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                        <p className="text-gray-500 font-medium">Loading rooms...</p>
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <svg className="h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p className="text-gray-500 font-medium text-lg">No room types found</p>
                        <p className="text-gray-400 text-sm mt-1">Create your first room to get started</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.roomId} className="hover:bg-indigo-50 transition-colors duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img 
                            src={r.imageUrl || '/standard-room-am-comfort-inn-pondicherry.jpeg'} 
                            alt={r.roomType} 
                            className="h-16 w-24 object-cover rounded-lg shadow-sm" 
                          />
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{r.roomType}</div>
                            <div className="text-sm text-gray-500 mt-0.5 line-clamp-1">{r.description || 'No description'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-lg font-semibold text-gray-900">₹{Number(r.currentRate).toLocaleString()}</span>
                        <span className="text-sm text-gray-500 ml-1">/night</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-900 font-medium">{r.totalRooms}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${
                          r.status === 'Active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          onClick={() => openEdit(r)} 
                          className="text-indigo-600 hover:text-indigo-900 font-semibold mr-4 transition-colors duration-150"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(r.roomId)} 
                          className="text-red-600 hover:text-red-900 font-semibold transition-colors duration-150"
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="lg:hidden p-4 sm:p-6 space-y-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading rooms...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <svg className="h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-gray-500 font-medium text-lg">No room types found</p>
                <p className="text-gray-400 text-sm mt-1">Create your first room to get started</p>
              </div>
            ) : (
              filtered.map((r) => (
                <div key={r.roomId} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                  <div className="relative">
                    <img 
                      src={r.imageUrl || '/standard-room-am-comfort-inn-pondicherry.jpeg'} 
                      alt={r.roomType} 
                      className="w-full h-48 sm:h-56 object-cover" 
                    />
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full shadow-lg ${
                        r.status === 'Active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {r.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4 sm:p-5">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{r.roomType}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{r.description || 'No description available'}</p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Rate per Night</p>
                        <p className="text-xl sm:text-2xl font-bold text-indigo-600">₹{Number(r.currentRate).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Rooms</p>
                        <p className="text-xl sm:text-2xl font-bold text-gray-900">{r.totalRooms}</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <button 
                        onClick={() => openEdit(r)} 
                        className="flex-1 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-all duration-200 font-semibold text-sm"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(r.roomId)} 
                        className="flex-1 bg-red-50 text-red-600 px-4 py-2.5 rounded-lg hover:bg-red-100 transition-all duration-200 font-semibold text-sm border border-red-200"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col animate-fade-in">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-600 to-indigo-700">
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {selectedRoom ? 'Edit Room Type' : 'Create New Room Type'}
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
              <RoomInventoryForm
                selectedRoom={selectedRoom}
                onSuccess={handleFormSuccess}
                onClear={closeModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventoryPage;