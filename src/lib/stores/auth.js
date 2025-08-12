import { writable } from 'svelte/store';

// User authentication store
export const user = writable(null);
export const isAuthenticated = writable(false);

// Mock user data - in a real app, this would come from your backend
const mockUsers = [
  {
    id: 1,
    username: 'devotee1',
    email: 'devotee1@example.com',
    name: 'Spiritual Seeker',
    role: 'user',
    avatar: 'https://ui-avatars.com/api/?name=Spiritual+Seeker&background=ff6b35&color=fff'
  },
  {
    id: 2,
    username: 'admin',
    email: 'admin@sanatan.com',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=2563eb&color=fff'
  }
];

// Authentication functions
export const authService = {
  // Mock login function
  async login(username, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock authentication - in real app, validate against backend
    const foundUser = mockUsers.find(u => u.username === username);
    
    if (foundUser && (password === 'password' || password === 'admin123')) {
      user.set(foundUser);
      isAuthenticated.set(true);
      
      // Store in localStorage for persistence
      if (typeof window !== 'undefined') {
        localStorage.setItem('sanatan_user', JSON.stringify(foundUser));
      }
      
      return { success: true, user: foundUser };
    }
    
    return { success: false, error: 'Invalid credentials' };
  },

  // Mock register function
  async register(userData) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.username === userData.username || u.email === userData.email);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }
    
    // Create new user
    const newUser = {
      id: mockUsers.length + 1,
      username: userData.username,
      email: userData.email,
      name: userData.name || userData.username,
      role: 'user',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || userData.username)}&background=ff6b35&color=fff`
    };
    
    mockUsers.push(newUser);
    user.set(newUser);
    isAuthenticated.set(true);
    
    // Store in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('sanatan_user', JSON.stringify(newUser));
    }
    
    return { success: true, user: newUser };
  },

  // Logout function
  logout() {
    user.set(null);
    isAuthenticated.set(false);
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sanatan_user');
    }
  },

  // Initialize auth state from localStorage
  init() {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('sanatan_user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          user.set(userData);
          isAuthenticated.set(true);
        } catch (e) {
          console.error('Error parsing stored user data:', e);
          localStorage.removeItem('sanatan_user');
        }
      }
    }
  },

  // Check if user can delete specific content
  canDeleteContent(contentUserId, currentUser) {
    if (!currentUser) return false;
    
    // Admin can delete any content
    if (currentUser.role === 'admin') return true;
    
    // Users can only delete their own content
    return contentUserId === currentUser.id;
  },

  // Check if user can edit content
  canEditContent(contentUserId, currentUser) {
    if (!currentUser) return false;
    
    // Admin can edit any content
    if (currentUser.role === 'admin') return true;
    
    // Users can only edit their own content
    return contentUserId === currentUser.id;
  }
};
