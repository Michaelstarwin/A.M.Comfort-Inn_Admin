// Mocked API client utility for standalone frontend
const API_BASE_URL = 'MOCK_API';

// Helper to simulate network delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Data
let mockRooms = [
  { roomId: '1', roomType: 'Standard', totalRooms: 10, currentRate: 2500, status: 'Active', description: 'Cozy standard room with basic amenities.', imageUrl: null },
  { roomId: '2', roomType: 'Deluxe', totalRooms: 5, currentRate: 4500, status: 'Active', description: 'Spacious deluxe room with premium view.', imageUrl: null }
];

let mockBookings = [
  {
    bookingId: 'BK001',
    guestInfo: { fullName: 'John Doe', email: 'john@example.com', phone: '9876543210', country: 'India' },
    checkInDate: '2026-03-20T10:00:00Z',
    checkOutDate: '2026-03-22T10:00:00Z',
    roomType: 'Deluxe',
    roomCount: 1,
    totalAmount: 9000,
    paymentStatus: 'Success',
    createdAt: '2026-03-15T08:30:00Z'
  },
  {
    bookingId: 'BK002',
    guestInfo: { fullName: 'Jane Smith', email: 'jane@example.com', phone: '9123456789', country: 'India' },
    checkInDate: '2026-04-01T10:00:00Z',
    checkOutDate: '2026-04-05T10:00:00Z',
    roomType: 'Standard',
    roomCount: 2,
    totalAmount: 20000,
    paymentStatus: 'Pending',
    createdAt: '2026-03-16T12:45:00Z'
  }
];

let mockFestivalPrices = [];
let mockHotelClosures = [];

const mockAnalytics = {
  totalRevenue: 150000,
  totalBookings: 45,
  averageRating: 4.8,
  successfulBookings: 38,
  failedBookings: 2,
  pendingBookings: 3,
  refundedBookings: 2,
  bookingsByStatus: {
    pending: 3,
    success: 38,
    failed: 2,
    refunded: 2
  }
};

const mockRevenueChart = {
  chartData: [
    { date: '2026-03-13', revenue: 4000 },
    { date: '2026-03-14', revenue: 3000 },
    { date: '2026-03-15', revenue: 2000 },
    { date: '2026-03-16', revenue: 2780 },
    { date: '2026-03-17', revenue: 1890 },
    { date: '2026-03-18', revenue: 2390 },
    { date: '2026-03-19', revenue: 3490 },
  ]
};

const mockOccupancyStats = {
  occupancyRate: 75.5,
  data: [
    { name: 'Occupied', value: 75.5 },
    { name: 'Available', value: 24.5 },
  ]
};

const mockTopRoomTypes = [
  { roomType: 'Deluxe', bookings: 25 },
  { roomType: 'Standard', bookings: 15 },
  { roomType: 'Suite', bookings: 5 },
];


export const adminApi = {
  // Authentication
  login: async (credentials) => {
    await delay(800);
    const { username, password } = credentials;
    // Accept multiple valid credentials for convenience
    const validUsers = [
      { email: 'booking.amcinn@gmail.com', password: 'AMC@2025' },
      { email: 'BoldVizByte', password: 'BoldVizByte@2025' }
    ];
    
    const isValid = validUsers.some(u => u.email === username && u.password === password);
    
    if (isValid) {
      return {
        success: true,
        data: {
          token: 'mock-jwt-token-' + Date.now(),
          user: { id: 'admin-1', email: username, name: 'Super Admin', role: 'ADMIN' }
        }
      };
    }
    throw new Error('Invalid username or password');
  },

  // Room Management
  getRooms: async () => {
    await delay();
    return { success: true, data: mockRooms };
  },
  createRoom: async (data) => {
    await delay();
    const newRoom = { ...data, roomId: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    mockRooms.push(newRoom);
    return { success: true, data: newRoom };
  },
  updateRoom: async (roomId, data) => {
    await delay();
    mockRooms = mockRooms.map(r => r.roomId === roomId ? { ...r, ...data } : r);
    return { success: true, data: mockRooms.find(r => r.roomId === roomId) };
  },
  deleteRoom: async (roomId) => {
    await delay();
    mockRooms = mockRooms.filter(r => r.roomId !== roomId);
    return { success: true };
  },

  // Festival Price Management
  getFestivalPrices: async () => {
    await delay();
    return { success: true, data: mockFestivalPrices };
  },
  createFestivalPrice: async (data) => {
    await delay();
    const newPrice = { ...data, id: Math.random().toString(36).substr(2, 9) };
    mockFestivalPrices.push(newPrice);
    return { success: true, data: newPrice };
  },
  updateFestivalPrice: async (id, data) => {
    await delay();
    mockFestivalPrices = mockFestivalPrices.map(p => p.id === id ? { ...p, ...data } : p);
    return { success: true };
  },
  deleteFestivalPrice: async (id) => {
    await delay();
    mockFestivalPrices = mockFestivalPrices.filter(p => p.id !== id);
    return { success: true };
  },

  // Hotel Closure Management
  getHotelClosures: async () => {
    await delay();
    return { success: true, data: mockHotelClosures };
  },
  createHotelClosure: async (data) => {
    await delay();
    const newClosure = { ...data, id: Math.random().toString(36).substr(2, 9) };
    mockHotelClosures.push(newClosure);
    return { success: true, data: newClosure };
  },
  deleteHotelClosure: async (id) => {
    await delay();
    mockHotelClosures = mockHotelClosures.filter(c => c.id !== id);
    return { success: true };
  },

  // Booking Management
  getBookings: async (filters = {}) => {
    await delay();
    let filtered = [...mockBookings];
    if (filters.status && filters.status !== 'All') {
      filtered = filtered.filter(b => b.paymentStatus === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(b => 
        b.guestInfo.fullName.toLowerCase().includes(q) || 
        b.guestInfo.email.toLowerCase().includes(q)
      );
    }
    return { success: true, data: { data: filtered } };
  },
  createBooking: async (data) => {
    await delay();
    const newBooking = { 
      ...data, 
      bookingId: 'BK' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
      paymentStatus: 'Pending',
      createdAt: new Date().toISOString()
    };
    mockBookings.push(newBooking);
    return { success: true, data: newBooking };
  },
  updateBookingStatus: async (id, status) => {
    await delay();
    mockBookings = mockBookings.map(b => b.bookingId === id ? { ...b, paymentStatus: status } : b);
    return { success: true };
  },
  updateBooking: async (id, data) => {
    await delay();
    mockBookings = mockBookings.map(b => b.bookingId === id ? { ...b, ...data } : b);
    return { success: true };
  },
  deleteBooking: async (id) => {
    await delay();
    mockBookings = mockBookings.filter(b => b.bookingId !== id);
    return { success: true };
  },

  // Analytics
  getAnalytics: async () => {
    await delay();
    return { success: true, data: mockAnalytics };
  },
  getRevenue: async () => {
    await delay();
    return { success: true, data: mockRevenueChart };
  },
  getOccupancyStats: async () => {
    await delay();
    return { success: true, data: mockOccupancyStats };
  },
  getTopRoomTypes: async () => {
    await delay();
    return { success: true, data: mockTopRoomTypes };
  },

  // Admin user management
  createAdmin: async (data) => {
    await delay();
    return { success: true, data: { email: data.email, name: data.name, role: 'ADMIN' } };
  },
};

// Mock other APIs just in case they are referenced
export const bookingApi = {
  checkClosure: async () => ({ success: true, closed: false }),
  checkAvailability: async () => ({ success: true, available: true }),
};

export const roomApi = {
  getRooms: async () => ({ success: true, data: mockRooms }),
};

export default { adminApi, bookingApi, roomApi };