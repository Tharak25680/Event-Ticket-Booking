import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Calendar, MapPin, Clock, IndianRupee, Users } from 'lucide-react';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events } = useAppContext();
  const [ticketCount, setTicketCount] = useState(1);
  
  const event = events.find(e => e.id === id);

  if (!event) {
    return (
      <div className="glass-panel p-6 text-center animate-fade-in" style={{ padding: '4rem 2rem', marginTop: '2rem' }}>
        <h2>Event not found</h2>
        <button onClick={() => navigate('/')} className="btn btn-primary mt-4">Back to Home</button>
      </div>
    );
  }

  const handleBooking = () => {
    navigate('/checkout', { state: { event, ticketCount } });
  };

  return (
    <div className="animate-fade-in">
      <div className="glass-panel" style={{ overflow: 'hidden', marginBottom: '2rem' }}>
        <div style={{ height: '300px', position: 'relative' }}>
          <img 
            src={event.image} 
            alt={event.title} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15, 23, 42, 1), transparent)' }}></div>
          <div style={{ position: 'absolute', bottom: '2rem', left: '2rem' }}>
            <span className={`badge badge-${event.type} mb-2`}>{event.type}</span>
            <h1 style={{ fontSize: '2.5rem', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>{event.title}</h1>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 p-6">
          <div className="md:col-span-2">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>About this event</h3>
            <p style={{ lineHeight: '1.6', color: '#cbd5e1', marginBottom: '2rem' }}>
              {event.description}
            </p>
            
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Event Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                  <Calendar color="#3b82f6" />
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Date</p>
                  <p style={{ fontWeight: '500' }}>{event.date}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                  <Clock color="#3b82f6" />
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Time</p>
                  <p style={{ fontWeight: '500' }}>{event.time}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                  <MapPin color="#3b82f6" />
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Location</p>
                  <p style={{ fontWeight: '500' }}>{event.location}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                  <Users color="#3b82f6" />
                </div>
                <div>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Organizer</p>
                  <p style={{ fontWeight: '500' }}>{event.organizer}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <div className="glass-panel p-6" style={{ background: 'rgba(30, 41, 59, 0.9)' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', textAlign: 'center' }}>Book Tickets</h3>
              
              <div className="flex justify-between items-center mb-4" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <span>Price per ticket</span>
                <span className="flex items-center" style={{ fontWeight: '600', color: '#10b981', fontSize: '1.2rem' }}>
                  {event.price > 0 ? <><IndianRupee size={18} /> {event.price}</> : 'Free'}
                </span>
              </div>

              {(() => {
                const filledSeats = parseInt(event.filled_seats) || 0;
                const totalSeats = parseInt(event.total_seats) || 100;
                const remainingSeats = Math.max(0, totalSeats - filledSeats);
                const isSoldOut = remainingSeats === 0;

                return (
                  <>
                    <div className="flex justify-between items-center mb-6" style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: '#94a3b8' }}>Available Seats</span>
                      <span style={{ fontWeight: '600', color: isSoldOut ? '#ef4444' : '#e2e8f0' }}>
                        {isSoldOut ? 'Sold Out' : remainingSeats}
                      </span>
                    </div>

                    <div className="mb-6">
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8' }}>Quantity</label>
                      <div className="flex items-center justify-between" style={{ background: 'var(--input-bg)', padding: '0.5rem', borderRadius: '8px', opacity: isSoldOut ? 0.5 : 1 }}>
                        <button 
                          onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                          disabled={isSoldOut || ticketCount <= 1}
                          style={{ background: 'var(--card-bg)', color: 'white', width: '36px', height: '36px', borderRadius: '4px', fontSize: '1.2rem', cursor: (isSoldOut || ticketCount <= 1) ? 'not-allowed' : 'pointer' }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '1.2rem', fontWeight: '600' }}>{isSoldOut ? 0 : ticketCount}</span>
                        <button 
                          onClick={() => setTicketCount(Math.min(remainingSeats, ticketCount + 1))}
                          disabled={isSoldOut || ticketCount >= remainingSeats}
                          style={{ background: 'var(--card-bg)', color: 'white', width: '36px', height: '36px', borderRadius: '4px', fontSize: '1.2rem', cursor: (isSoldOut || ticketCount >= remainingSeats) ? 'not-allowed' : 'pointer' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center mb-6" style={{ fontSize: '1.1rem', fontWeight: '700' }}>
                      <span>Total Amount</span>
                      <span className="flex items-center" style={{ color: '#10b981' }}>
                        <IndianRupee size={20} /> {isSoldOut ? 0 : event.price * ticketCount}
                      </span>
                    </div>
                    
                    <button 
                      onClick={handleBooking} 
                      className="btn btn-primary w-full"
                      disabled={isSoldOut}
                      style={{ padding: '1rem', fontSize: '1.1rem', opacity: isSoldOut ? 0.5 : 1, cursor: isSoldOut ? 'not-allowed' : 'pointer' }}
                    >
                      {isSoldOut ? 'Sold Out' : 'Proceed to Checkout'}
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
