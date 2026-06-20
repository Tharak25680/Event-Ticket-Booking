import React, { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CreditCard, Mail, Phone, Lock, CheckCircle } from 'lucide-react';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, addBooking, addToast } = useAppContext();
  const { event, ticketCount } = location.state || {};

  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, success
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: user?.name || ''
  });
  const [attendeeNames, setAttendeeNames] = useState(Array(ticketCount || 1).fill(''));

  if (!event) return <Navigate to="/" />;
  if (!user) {
    addToast('Please login to complete your booking.', 'info');
    return <Navigate to="/login" state={{ from: `/checkout`, event, ticketCount }} />;
  }

  const totalAmount = event.price * ticketCount;

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAttendeeNameChange = (index, value) => {
    const newNames = [...attendeeNames];
    newNames[index] = value;
    setAttendeeNames(newNames);
  };

  const handlePayment = (e) => {
    e.preventDefault();
    if (ticketCount > 1 && attendeeNames.some(name => name.trim() === '')) {
      addToast('Please provide names for all attendees', 'error');
      return;
    }
    setPaymentStatus('processing');
    
    // Simulate payment processing
    setTimeout(() => {
      setPaymentStatus('success');
      
      // Add booking
      const booking = {
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        ticketCount,
        attendeeNames: ticketCount > 1 ? attendeeNames : [formData.name || user.name],
        totalAmount,
        status: 'Confirmed'
      };
      
      addBooking(booking);
      
      // Simulate sending SMS/Email
      const contactMethod = user.type === 'phone' ? `SMS to ${user.identifier}` : `Email to ${user.email || user.identifier}`;
      addToast(`Payment Successful! Ticket details sent via ${contactMethod}`, 'success');
      
      // Redirect to profile after a short delay
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    }, 2000);
  };

  if (paymentStatus === 'success') {
    return (
      <div className="glass-panel p-6 text-center animate-fade-in" style={{ maxWidth: '600px', margin: '2rem auto', padding: '4rem 2rem' }}>
        <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#10b981' }}>Booking Confirmed!</h2>
        <p style={{ color: '#cbd5e1', fontSize: '1.1rem', marginBottom: '2rem' }}>
          Your payment of ₹{totalAmount} was successful. We've sent the ticket details to your {user.type === 'phone' ? 'phone' : 'email'}.
        </p>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'left' }}>
          <p style={{ marginBottom: '0.5rem' }}><strong>Event:</strong> {event.title}</p>
          <p style={{ marginBottom: '0.5rem' }}><strong>Tickets:</strong> {ticketCount}</p>
          <p style={{ marginBottom: '0.5rem' }}><strong>Date:</strong> {event.date}</p>
        </div>
        <p style={{ color: '#94a3b8' }}>Redirecting to your profile...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Checkout</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass-panel p-6" style={{ height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            Order Summary
          </h2>
          
          <div className="flex gap-4 mb-6">
            <img src={event.image} alt={event.title} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
            <div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{event.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{event.date} | {event.time}</p>
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-4 text-gray-300">
            <span>Ticket ({ticketCount}x)</span>
            <span>₹ {event.price * ticketCount}</span>
          </div>
          <div className="flex justify-between items-center mb-4 text-gray-300">
            <span>Convenience Fee</span>
            <span>₹ {totalAmount > 0 ? 50 : 0}</span>
          </div>
          
          <div className="flex justify-between items-center mt-6 pt-4" style={{ borderTop: '1px solid var(--border)', fontSize: '1.25rem', fontWeight: '700' }}>
            <span>Total to Pay</span>
            <span style={{ color: '#10b981' }}>₹ {totalAmount > 0 ? totalAmount + 50 : 0}</span>
          </div>
          
          <div className="mt-6 p-4" style={{ background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
            <div className="flex items-start gap-3">
              {user.type === 'phone' ? <Phone size={20} color="#3b82f6" /> : <Mail size={20} color="#3b82f6" />}
              <div>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Tickets will be sent to:</p>
                <p style={{ fontWeight: '600' }}>{user.identifier}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="glass-panel p-6">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={20} /> Payment Details
          </h2>
          
          {totalAmount > 0 ? (
            <form onSubmit={handlePayment}>
              <div className="input-group">
                <label>Cardholder Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required 
                  placeholder="John Doe" 
                />
              </div>

              {ticketCount > 1 && (
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#cbd5e1' }}>Attendee Details</h3>
                  {attendeeNames.map((name, idx) => (
                    <div className="input-group" key={idx} style={{ marginBottom: idx === attendeeNames.length - 1 ? 0 : '1rem' }}>
                      <label>Attendee {idx + 1} Name</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={name}
                        onChange={(e) => handleAttendeeNameChange(idx, e.target.value)}
                        required 
                        placeholder={`Attendee ${idx + 1} full name`} 
                      />
                    </div>
                  ))}
                </div>
              )}
              
              <div className="input-group">
                <label>Card Number</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="text" 
                    className="input-field" 
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    required 
                    placeholder="0000 0000 0000 0000" 
                    maxLength="19"
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  <CreditCard size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label>Expiry Date</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    name="expiry"
                    value={formData.expiry}
                    onChange={handleInputChange}
                    required 
                    placeholder="MM/YY" 
                    maxLength="5"
                  />
                </div>
                <div className="input-group">
                  <label>CVV</label>
                  <input 
                    type="password" 
                    className="input-field" 
                    name="cvv"
                    value={formData.cvv}
                    onChange={handleInputChange}
                    required 
                    placeholder="123" 
                    maxLength="4"
                  />
                </div>
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary w-full mt-6"
                disabled={paymentStatus === 'processing'}
                style={{ padding: '1rem', fontSize: '1.1rem' }}
              >
                {paymentStatus === 'processing' ? 'Processing...' : `Pay ₹${totalAmount + 50}`}
              </button>
            </form>
          ) : (
            <div className="text-center" style={{ padding: '2rem 0' }}>
              <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>This is a free event. No payment required.</p>
              <button 
                onClick={handlePayment} 
                className="btn btn-primary w-full"
                disabled={paymentStatus === 'processing'}
                style={{ padding: '1rem', fontSize: '1.1rem' }}
              >
                {paymentStatus === 'processing' ? 'Processing...' : 'Confirm Free Booking'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
