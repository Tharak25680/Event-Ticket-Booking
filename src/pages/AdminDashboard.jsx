import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { events, createEvent, updateEvent, deleteEvent, adminUser, adminLogout, adminBookings } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [activeTab, setActiveTab] = useState('events'); // 'events' or 'history'
  
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    type: 'tech',
    date: '',
    time: '',
    location: '',
    price: 0,
    totalSeats: 100,
    description: '',
    image: '',
    organizer: ''
  });

  const handleOpenModal = (event = null) => {
    if (event) {
      setFormData(event);
      setEditingEventId(event.id);
    } else {
      setFormData({
        id: `e${Date.now()}`,
        title: '',
        type: 'tech',
        date: '',
        time: '',
        location: '',
        price: 0,
        totalSeats: 100,
        description: '',
        image: '',
        organizer: ''
      });
      setEditingEventId(null);
    }
    setIsModalOpen(true);
  };

  const getFilledSeats = (eventId) => {
    return adminBookings
      .filter(b => String(b.event_id) === String(eventId))
      .reduce((sum, b) => sum + b.ticket_count, 0);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: (name === 'price' || name === 'totalSeats') ? parseInt(value) || 0 : value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingEventId) {
      await updateEvent(editingEventId, formData);
    } else {
      await createEvent(formData);
    }
    handleCloseModal();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(id);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <div className="admin-actions">
          <span className="admin-greeting">Welcome, {adminUser?.name || adminUser?.username}</span>
          <button className="btn btn-outline" onClick={adminLogout}>Logout</button>
        </div>
      </div>

      <div className="admin-profile-card" style={{ background: 'var(--glass-bg)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
          {(adminUser?.name || adminUser?.username || 'A')[0].toUpperCase()}
        </div>
        <div>
          <h3 style={{ margin: '0 0 0.5rem 0', color: 'white' }}>{adminUser?.name || 'Admin'} <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 'normal' }}>({adminUser?.username})</span></h3>
          <div style={{ display: 'flex', gap: '1.5rem', color: '#cbd5e1', fontSize: '0.95rem' }}>
            {adminUser?.email && <span>📧 {adminUser.email}</span>}
            {adminUser?.phone && <span>📱 {adminUser.phone}</span>}
          </div>
        </div>
      </div>

      <div className="flex mb-6" style={{ borderBottom: '1px solid var(--border)' }}>
        <button 
          className="flex-1 py-3"
          style={{ 
            borderBottom: activeTab === 'events' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'events' ? 'var(--primary)' : '#94a3b8',
            transition: 'all 0.3s',
            fontWeight: activeTab === 'events' ? '600' : '400'
          }}
          onClick={() => setActiveTab('events')}
        >
          Manage Events
        </button>
        <button 
          className="flex-1 py-3"
          style={{ 
            borderBottom: activeTab === 'history' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'history' ? 'var(--primary)' : '#94a3b8',
            transition: 'all 0.3s',
            fontWeight: activeTab === 'history' ? '600' : '400'
          }}
          onClick={() => setActiveTab('history')}
        >
          Booking History
        </button>
      </div>

      <div className="admin-content animate-fade-in">
        {activeTab === 'events' ? (
          <>
            <div className="section-header">
              <h3>Manage Events</h3>
              <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                <Plus size={18} /> Add New Event
              </button>
            </div>

            <div className="events-table-container">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Date & Time</th>
                    <th>Seats (Filled/Total)</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map(event => {
                    const filled = getFilledSeats(event.id);
                    const total = event.total_seats || 100;
                    return (
                    <tr key={event.id}>
                      <td>
                        <img src={event.image || 'https://via.placeholder.com/50'} alt={event.title} className="event-thumbnail" />
                      </td>
                      <td>{event.title}</td>
                      <td>{event.date} at {event.time}</td>
                      <td>
                        <span style={{ color: filled >= total ? '#ef4444' : '#22c55e', fontWeight: 'bold' }}>{filled}</span> / {total}
                      </td>
                      <td>₹{event.price}</td>
                      <td><span className={`event-type-badge ${event.type}`}>{event.type}</span></td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon edit" onClick={() => handleOpenModal(event)} title="Edit Event">
                            <Edit2 size={18} />
                          </button>
                          <button className="btn-icon delete" onClick={() => handleDelete(event.id)} title="Delete Event">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="section-header">
              <h3>Booking History</h3>
            </div>
            
            <div className="events-table-container">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>User</th>
                    <th>Event</th>
                    <th>Tickets</th>
                    <th>Attendees</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {adminBookings.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No bookings found</td>
                    </tr>
                  ) : (
                    adminBookings.map(booking => {
                      let parsedNames = [];
                      try {
                        if (booking.attendee_names) {
                          parsedNames = JSON.parse(booking.attendee_names);
                        }
                      } catch (e) {}
                      return (
                        <tr key={booking.id}>
                          <td style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{String(booking.id).substring(0, 8)}...</td>
                          <td>
                            <div>{booking.user_name}</div>
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{booking.user_email}</div>
                          </td>
                          <td>{booking.event_title}</td>
                          <td>{booking.ticket_count}</td>
                          <td>
                            {parsedNames.length > 0 ? (
                              <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.9rem' }}>
                                {parsedNames.map((name, i) => <li key={i}>{name}</li>)}
                              </ul>
                            ) : (
                              <span style={{ color: '#94a3b8' }}>-</span>
                            )}
                          </td>
                          <td>₹{booking.total_amount}</td>
                          <td>{new Date(booking.created_at).toLocaleDateString()}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content admin-modal">
            <div className="modal-header">
              <h3>{editingEventId ? 'Edit Event' : 'Create New Event'}</h3>
              <button className="close-btn" onClick={handleCloseModal}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" name="title" value={formData.title} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select name="type" value={formData.type} onChange={handleChange} required>
                    <option value="tech">Tech</option>
                    <option value="cultural">Cultural</option>
                    <option value="sports">Sports</option>
                    <option value="workshop">Workshop</option>
                    <option value="seminar">Seminar</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date (e.g., Oct 15, 2026)</label>
                  <input type="text" name="date" value={formData.date} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Time (e.g., 10:00 AM - 5:00 PM)</label>
                  <input type="text" name="time" value={formData.time} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input type="text" name="location" value={formData.location} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Seats</label>
                  <input type="number" name="totalSeats" value={formData.totalSeats || formData.total_seats || 100} onChange={handleChange} required min="1" />
                </div>
                <div className="form-group">
                  <label>Organizer</label>
                  <input type="text" name="organizer" value={formData.organizer} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Image URL</label>
                  <input type="text" name="image" value={formData.image} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-group full-width">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows="4"></textarea>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingEventId ? 'Save Changes' : 'Publish Event'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
