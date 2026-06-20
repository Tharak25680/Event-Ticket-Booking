import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Ticket, Calendar, IndianRupee } from 'lucide-react';

const MyBookings = () => {
  const { user, bookings, cancelBooking } = useAppContext();

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Ticket size={32} color="#3b82f6" /> My Bookings
      </h1>

      {bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => (
            <div key={booking.id} className="glass-panel p-6" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '0.25rem 1rem', borderBottomLeftRadius: '8px', fontWeight: '600', fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {booking.status}
              </div>
              
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', paddingRight: '4rem' }}>{booking.eventTitle}</h3>
              
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex items-center gap-2" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
                  <Calendar size={16} color="#3b82f6" />
                  <span>{booking.eventDate}</span>
                </div>
                <div className="flex items-center gap-2" style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
                  <Ticket size={16} color="#3b82f6" />
                  <span>{booking.ticketCount} Ticket(s)</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Booking ID: #{String(booking.id).substring(String(booking.id).length - 6)}</span>
                <span className="flex items-center" style={{ fontWeight: '600', color: '#10b981' }}>
                  <IndianRupee size={16} /> {booking.totalAmount}
                </span>
              </div>
              <div className="pt-4 mt-2">
                <button 
                  onClick={() => cancelBooking(booking.id)}
                  className="btn btn-outline w-full"
                  style={{ color: '#ef4444', borderColor: '#ef4444', padding: '0.5rem' }}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel p-6 text-center" style={{ padding: '4rem 2rem' }}>
          <Ticket size={48} color="#475569" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.5rem', color: '#94a3b8', marginBottom: '1rem' }}>No tickets booked yet</h3>
          <p style={{ color: '#64748b' }}>Explore events and book your first ticket!</p>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
