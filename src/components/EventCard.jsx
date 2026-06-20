import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, IndianRupee } from 'lucide-react';

const EventCard = ({ event }) => {
  return (
    <div className="glass-panel animate-entrance float-animation" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', borderRadius: '24px' }}>
      <div style={{ height: '220px', overflow: 'hidden', position: 'relative' }}>
        <img 
          src={event.image} 
          alt={event.title} 
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s cubic-bezier(0.33, 1, 0.68, 1)' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
          <span className={`badge badge-${event.type}`} style={{ padding: '0.4rem 1rem', borderRadius: '12px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>{event.type}</span>
        </div>
      </div>
      
      <div className="p-8 flex flex-col justify-between" style={{ flexGrow: 1 }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '0.75rem', fontWeight: '700' }}>{event.title}</h3>
          
          <div className="flex items-center gap-2 mb-2" style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            <Calendar size={18} color="var(--primary)" />
            <span>{event.date}</span>
          </div>
          
          <div className="flex items-center gap-2 mb-4" style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            <MapPin size={18} color="var(--primary)" />
            <span>{event.location}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center gap-1" style={{ fontWeight: '700', color: 'var(--accent)', fontSize: '1.2rem' }}>
            {event.price > 0 ? (
              <>
                <IndianRupee size={20} />
                <span>{event.price}</span>
              </>
            ) : (
              <span style={{ color: '#10b981' }}>FREE</span>
            )}
          </div>
          
          <Link to={`/event/${event.id}`} className="btn btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.95rem', borderRadius: '14px' }}>
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
