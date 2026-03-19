import React, { useState, useEffect } from "react";
import { adminApi } from "../../utils/api";
import { toast } from "react-hot-toast";

export const FestivalPriceModal = ({ onClose }) => {
  // Tab state: 'open' or 'closed'
  const [activeTab, setActiveTab] = useState('open');
  
  // Festival Price state (Open tab)
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [roomType, setRoomType] = useState("Standard");
  const [amount, setAmount] = useState("");
  const [festivalPrices, setFestivalPrices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null, type: null });

  // Hotel Closure state (Close tab)
  const [closureStartDate, setClosureStartDate] = useState("");
  const [closureEndDate, setClosureEndDate] = useState("");
  const [hotelClosures, setHotelClosures] = useState([]);
  const [isClosureLoading, setIsClosureLoading] = useState(false);

  useEffect(() => {
    fetchFestivalPrices();
    fetchHotelClosures();
  }, []);

  const fetchFestivalPrices = async () => {
    try {
      const response = await adminApi.getFestivalPrices();
      if (response.success) {
        setFestivalPrices(response.data);
      }
    } catch (err) {
      console.error("Error fetching festival prices:", err);
    }
  };

  const fetchHotelClosures = async () => {
    try {
      const response = await adminApi.getHotelClosures();
      if (response.success) {
        setHotelClosures(response.data);
      }
    } catch (err) {
      console.error("Error fetching hotel closures:", err);
    }
  };

  // Festival Price handlers
  const handleSaveFestivalPrice = async () => {
    if (!startDate || !endDate || !amount) {
      toast.error("All fields are required");
      return;
    }

    const amountNum = Number(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("Amount must be a valid positive number");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      toast.error("End date must be after start date");
      return;
    }

    setIsLoading(true);
    try {
      const response = await adminApi.createFestivalPrice({
        startDate,
        endDate,
        roomType,
        amount: amountNum,
      });

      if (response.success) {
        toast.success("Festival price saved successfully!");
        setStartDate("");
        setEndDate("");
        setAmount("");
        fetchFestivalPrices();
      } else {
        toast.error(response.message || "Failed to save festival price");
      }
    } catch (err) {
      toast.error(err.message || "Error saving festival price");
    } finally {
      setIsLoading(false);
    }
  };

  // Hotel Closure handlers
  const handleSaveHotelClosure = async () => {
    if (!closureStartDate || !closureEndDate) {
      toast.error("Start date and end date are required");
      return;
    }

    const start = new Date(closureStartDate);
    const end = new Date(closureEndDate);
    if (end < start) {
      toast.error("End date must be after start date");
      return;
    }

    setIsClosureLoading(true);
    try {
      const response = await adminApi.createHotelClosure({
        startDate: closureStartDate,
        endDate: closureEndDate,
        reason: "Admin Closure"
      });

      if (response.success) {
        toast.success("Hotel closure dates saved successfully!");
        setClosureStartDate("");
        setClosureEndDate("");
        fetchHotelClosures();
      } else {
        toast.error(response.message || "Failed to save closure dates");
      }
    } catch (err) {
      toast.error(err.message || "Error saving closure dates");
    } finally {
      setIsClosureLoading(false);
    }
  };

  const handleDelete = async (id, type) => {
    setDeleteConfirm({ show: true, id, type });
  };

  const confirmDelete = async () => {
    const { id, type } = deleteConfirm;
    setDeleteConfirm({ show: false, id: null, type: null });

    try {
      if (type === 'festival') {
        const response = await adminApi.deleteFestivalPrice(id);
        if (response.success) {
          toast.success("Festival price removed");
          fetchFestivalPrices();
        } else {
          toast.error(response.message || "Failed to delete");
        }
      } else if (type === 'closure') {
        const response = await adminApi.deleteHotelClosure(id);
        if (response.success) {
          toast.success("Closure period removed");
          fetchHotelClosures();
        } else {
          toast.error(response.message || "Failed to delete");
        }
      }
    } catch (err) {
      toast.error(err.message || "Error deleting entry");
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, id: null, type: null });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn mt-20">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">A.M.Comfort-Inn</h2>
            <p className="text-orange-100 text-sm mt-1">Manage pricing and availability</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center transition-all duration-200 hover:rotate-90 cursor-pointer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b-2 border-gray-200 bg-gray-50">
          <button
            onClick={() => setActiveTab('open')}
            className={`flex-1 px-6 py-4 font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'open'
                ? 'text-orange-600 border-b-4 border-orange-600 bg-white'
                : 'text-gray-600 hover:text-orange-500 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Open - Festival Prices
            </div>
          </button>
          <button
            onClick={() => setActiveTab('closed')}
            className={`flex-1 px-6 py-4 font-semibold transition-all duration-200 cursor-pointer ${
              activeTab === 'closed'
                ? 'text-red-600 border-b-4 border-red-600 bg-white'
                : 'text-gray-600 hover:text-red-500 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              Closed - Block Dates
            </div>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-8 py-6">
          {/* OPEN TAB - Festival Prices */}
          {activeTab === 'open' && (
            <>
              {/* Add Festival Price Form */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-2 border-orange-200 rounded-xl p-6 mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <h3 className="text-lg font-bold text-gray-800">Add Festival Price</h3>
                </div>
                
                <div className="space-y-4">
                  {/* Date Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all outline-none bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all outline-none bg-white"
                      />
                    </div>
                  </div>

                  {/* Room Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Room Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all outline-none bg-white cursor-pointer"
                    >
                      <option value="Standard">Standard Room</option>
                      <option value="Deluxe">Deluxe Room</option>
                    </select>
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Festival Amount <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-lg">₹</span>
                      <input
                        type="number"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full border-2 border-gray-300 pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all outline-none bg-white"
                        min="0"
                        step="100"
                      />
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end mt-6">
                  <button
                    onClick={handleSaveFestivalPrice}
                    disabled={isLoading}
                    className="px-8 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white font-semibold rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-200 shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Festival Price
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Festival Prices List */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h3 className="text-lg font-bold text-gray-800">Active Festival Prices</h3>
                  {festivalPrices.length > 0 && (
                    <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {festivalPrices.length}
                    </span>
                  )}
                </div>
                
                {festivalPrices.length === 0 ? (
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-500 font-medium">No festival prices set</p>
                    <p className="text-gray-400 text-sm mt-1">Add your first festival price above</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {festivalPrices.map((price) => (
                      <div
                        key={price.id}
                        className="group border-2 border-gray-200 rounded-xl p-5 hover:border-orange-300 hover:shadow-md transition-all duration-200 bg-white"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-bold">
                                {price.roomType}
                              </span>
                              <span className="text-2xl font-bold text-orange-600">₹{price.amount}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="font-medium">{formatDate(price.startDate)}</span>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                              </svg>
                              <span className="font-medium">{formatDate(price.endDate)}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(price.id, 'festival')}
                            className="text-red-600 hover:text-white hover:bg-red-600 px-4 py-2 border-2 border-red-600 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* CLOSED TAB - Hotel Closures */}
          {activeTab === 'closed' && (
            <>
              {/* Add Hotel Closure Form */}
              <div className="bg-gradient-to-br from-red-50 to-red-100/50 border-2 border-red-200 rounded-xl p-6 mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h3 className="text-lg font-bold text-gray-800">Block Hotel Dates</h3>
                </div>
                
                <div className="space-y-4">
                  {/* Date Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={closureStartDate}
                        onChange={(e) => setClosureStartDate(e.target.value)}
                        className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={closureEndDate}
                        onChange={(e) => setClosureEndDate(e.target.value)}
                        className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none bg-white"
                      />
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-sm text-red-800">
                      <strong>Note:</strong> During these dates, all bookings will be disabled. 
                      Users will see "Hotel is closed on the selected dates" message.
                    </p>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end mt-6">
                  <button
                    onClick={handleSaveHotelClosure}
                    disabled={isClosureLoading}
                    className="px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-200 shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    {isClosureLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Closure Dates
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Hotel Closures List */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                  <h3 className="text-lg font-bold text-gray-800">Blocked Dates</h3>
                  {hotelClosures.length > 0 && (
                    <span className="bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      {hotelClosures.length}
                    </span>
                  )}
                </div>
                
                {hotelClosures.length === 0 ? (
                  <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-500 font-medium">No closure dates set</p>
                    <p className="text-gray-400 text-sm mt-1">Block dates when hotel is closed</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hotelClosures.map((closure) => (
                      <div
                        key={closure.id}
                        className="group border-2 border-gray-200 rounded-xl p-5 hover:border-red-300 hover:shadow-md transition-all duration-200 bg-white"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
                                Hotel Closed
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="font-medium">{formatDate(closure.startDate)}</span>
                              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                              </svg>
                              <span className="font-medium">{formatDate(closure.endDate)}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(closure.id, 'closure')}
                            className="text-red-600 hover:text-white hover:bg-red-600 px-4 py-2 border-2 border-red-600 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-gray-200 px-8 py-4 bg-gray-50">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-[60] p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-scaleIn">
            <div className="p-6">
              <div className="flex items-center justify-center w-16 h-16 mx-auto bg-red-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                {deleteConfirm.type === 'festival' ? 'Remove Festival Price?' : 'Remove Closure Period?'}
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to remove this entry? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={cancelDelete}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};