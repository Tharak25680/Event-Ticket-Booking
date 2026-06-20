import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [toasts, setToasts] = useState([]);
  
  const API_URL = 'http://localhost:5000/api';

  // Load from local storage
  // Load initial data
  useEffect(() => {
    // Check local storage for persistent session
    const savedUser = localStorage.getItem('dept_event_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Fetch Events from DB
    fetch(`${API_URL}/events`)
      .then(res => res.json())
      .then(data => setEvents(data))
      .catch(err => console.error("Error fetching events:", err));
  }, []);

  // Fetch bookings when user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('dept_event_user', JSON.stringify(user));
      
      // Fetch this user's bookings from DB
      fetch(`${API_URL}/bookings/${user.id}`)
        .then(res => res.json())
        .then(data => setBookings(data))
        .catch(err => console.error("Error fetching bookings:", err));
    } else {
      localStorage.removeItem('dept_event_user');
      setBookings([]);
    }
  }, [user]);

  const register = async (userData) => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        addToast(data.message || 'Registration failed', 'error');
        return false;
      }
      
      setUser(data);
      localStorage.setItem('dept_event_user', JSON.stringify(data));
      addToast('Account created successfully!', 'success');
      return true;
    } catch (error) {
      addToast('Network error. Is the server running?', 'error');
      return false;
    }
  };

  const login = async (identifier, password) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        addToast(data.message || 'Login failed', 'error');
        return false;
      }
      
      setUser(data);
      addToast(`Logged in successfully!`, 'success');
      return true;
    } catch (error) {
      addToast('Network error. Is the server running?', 'error');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    addToast('Logged out successfully.', 'info');
  };

  const addBooking = async (bookingDetails) => {
    const bookingData = { ...bookingDetails, id: Date.now().toString(), userId: user.id };
    
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });
      
      if (response.ok) {
        setBookings(prev => [bookingData, ...prev]);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error adding booking:", error);
      return false;
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setBookings(prev => prev.filter(b => b.id !== bookingId));
        addToast('Booking cancelled successfully', 'info');
      }
    } catch (error) {
      addToast('Error cancelling booking', 'error');
    }
  };

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // --- Admin Logic ---
  const [adminUser, setAdminUser] = useState(null);
  const [adminBookings, setAdminBookings] = useState([]);

  useEffect(() => {
    const savedAdmin = localStorage.getItem('dept_event_admin');
    if (savedAdmin) {
      setAdminUser(JSON.parse(savedAdmin));
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      fetch(`${API_URL}/admin/bookings`)
        .then(res => res.json())
        .then(data => setAdminBookings(data))
        .catch(err => console.error("Error fetching admin bookings:", err));
    } else {
      setAdminBookings([]);
    }
  }, [adminUser]);

  const adminRegister = async (adminData) => {
    try {
      const response = await fetch(`${API_URL}/admin/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData)
      });
      const data = await response.json();
      if (!response.ok) {
        addToast(data.message || 'Admin registration failed', 'error');
        return false;
      }
      setAdminUser(data);
      localStorage.setItem('dept_event_admin', JSON.stringify(data));
      addToast('Admin account created successfully!', 'success');
      return true;
    } catch (error) {
      addToast('Network error.', 'error');
      return false;
    }
  };

  const adminLogin = async (identifier, password) => {
    try {
      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await response.json();
      if (!response.ok) {
        addToast(data.message || 'Admin login failed', 'error');
        return false;
      }
      setAdminUser(data);
      localStorage.setItem('dept_event_admin', JSON.stringify(data));
      addToast('Admin logged in successfully!', 'success');
      return true;
    } catch (error) {
      addToast('Network error.', 'error');
      return false;
    }
  };

  const adminLogout = () => {
    setAdminUser(null);
    localStorage.removeItem('dept_event_admin');
    addToast('Admin logged out.', 'info');
  };

  const createEvent = async (eventData) => {
    try {
      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });
      if (response.ok) {
        setEvents(prev => [...prev, eventData]);
        addToast('Event created successfully', 'success');
        return true;
      }
      return false;
    } catch (error) {
      addToast('Error creating event', 'error');
      return false;
    }
  };

  const updateEvent = async (id, eventData) => {
    try {
      const response = await fetch(`${API_URL}/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });
      if (response.ok) {
        setEvents(prev => prev.map(e => e.id === id ? { ...eventData, id } : e));
        addToast('Event updated successfully', 'success');
        return true;
      }
      return false;
    } catch (error) {
      addToast('Error updating event', 'error');
      return false;
    }
  };

  const deleteEvent = async (id) => {
    try {
      const response = await fetch(`${API_URL}/events/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setEvents(prev => prev.filter(e => e.id !== id));
        addToast('Event deleted successfully', 'success');
        return true;
      }
      return false;
    } catch (error) {
      addToast('Error deleting event', 'error');
      return false;
    }
  };

  return (
    <AppContext.Provider value={{ 
      user, register, login, logout, 
      events, bookings, addBooking, cancelBooking, 
      toasts, addToast,
      adminUser, adminBookings, adminLogin, adminRegister, adminLogout, createEvent, updateEvent, deleteEvent
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
