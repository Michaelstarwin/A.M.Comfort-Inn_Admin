import React from 'react';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/solid';

export const RoomInventoryList = ({ rooms, isLoading, onEdit, onDelete }) => {

  if (isLoading) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-xl shadow-lg text-center">
        <div className="flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-4 border-blue-600 mb-4"></div>
          <p className="text-gray-600 font-semibold text-base sm:text-lg">Loading inventory...</p>
        </div>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-xl shadow-lg text-center">
        <div className="flex flex-col items-center justify-center">
          <div className="bg-gray-100 p-4 sm:p-6 rounded-full mb-4">
            <svg className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium text-base sm:text-lg">No room types found</p>
          <p className="text-gray-400 text-sm mt-1">Create one to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Grid View for Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {rooms.map((room) => (
          <div key={room.roomId} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100">
            {/* Room Image */}
            <div className="relative overflow-hidden">
              <img
                src={
                  room.imageUrl?.startsWith('http')
                    ? room.imageUrl
                    : '/deluxe-room-am-comfort-inn-pondicherry.jpeg'
                }
                alt={room.roomType}
                className="w-full h-48 sm:h-56 object-cover"
                onError={(e) => {
                  e.currentTarget.src = '/deluxe-room-am-comfort-inn-pondicherry.jpeg';
                }}
              />
            </div>

            {/* Room Details */}
            <div className="p-4 sm:p-5">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{room.roomType}</h3>

              {room.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{room.description}</p>
              )}

              <div className="grid grid-cols-3 gap-3 mb-5 text-sm">
                <div>
                  <p className="text-gray-600 text-xs sm:text-sm mb-1 font-medium">Rate</p>
                  <p className="font-bold text-gray-900 text-sm sm:text-base">₹{room.currentRate.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs sm:text-sm mb-1 font-medium">Total</p>
                  <p className="font-bold text-gray-900 text-sm sm:text-base">{room.totalRooms}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs sm:text-sm mb-1 font-medium">Status</p>
                  <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                    room.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {room.status}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => onEdit(room)}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 sm:py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold text-sm sm:text-base shadow-md hover:shadow-lg cursor-pointer"
                >
                  <PencilIcon className="h-4 w-4" />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(room.roomId)}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2.5 sm:py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 font-semibold text-sm sm:text-base shadow-md hover:shadow-lg cursor-pointer"
                >
                  <TrashIcon className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alternative Table View */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden hidden lg:block border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 xl:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Image</th>
              <th className="px-4 xl:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Room Type</th>
              <th className="px-4 xl:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Rate</th>
              <th className="px-4 xl:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Total</th>
              <th className="px-4 xl:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
              <th className="relative px-4 xl:px-6 py-3 sm:py-4 text-right"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rooms.map((room) => (
              <tr key={room.roomId} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap">
                  <img
                    src={room.imageUrl || (room.roomType.toLowerCase().includes('standard') ? "https://www.amcinn.in/standard-room-am-comfort-inn-pondicherry.jpeg" : "https://www.amcinn.in/deluxe-room-am-comfort-inn-pondicherry.jpeg")}
                    alt={room.roomType}
                    className="h-12 w-12 rounded-lg object-cover shadow-sm"
                    onError={(e) => {
                      if (e.target.src !== "https://www.amcinn.in/deluxe-room-am-comfort-inn-pondicherry.jpeg") {
                        e.target.src = "https://www.amcinn.in/deluxe-room-am-comfort-inn-pondicherry.jpeg";
                      }
                    }}
                  />
                </td>
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-gray-900">{room.roomType}</div>
                </td>
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">₹{room.currentRate.toLocaleString()}</div>
                </td>
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">{room.totalRooms}</div>
                </td>
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    room.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {room.status}
                  </span>
                </td>
                <td className="px-4 xl:px-6 py-3 sm:py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end gap-2 sm:gap-3">
                    <button 
                      onClick={() => onEdit(room)} 
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-150 cursor-pointer" 
                      title="Edit"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => onDelete(room.roomId)} 
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150 cursor-pointer" 
                      title="Delete"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};