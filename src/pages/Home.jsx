import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import EventCard from '../components/EventCard';
import { Search, Filter } from 'lucide-react';

const Home = () => {
  const { events } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || event.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="animate-entrance">
      <div className="glass-panel text-center" style={{ padding: '4rem 2rem', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>
          Discover <span className="gradient-text">Department Events</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto', lineHeight: '1.6' }}>
          Explore, register, and experience the best technical fests, seminars, and workshops in one place.
        </p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <div className="glass-panel flex items-center gap-3" style={{ borderRadius: '16px', padding: '0.75rem 1.5rem', flex: 1, maxWidth: '500px' }}>
          <Search size={22} color="var(--primary)" />
          <input 
            type="text" 
            placeholder="Search events by title..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'white', width: '100%', fontSize: '1.1rem', outline: 'none' }}
          />
        </div>

        <div className="glass-panel flex items-center gap-3" style={{ borderRadius: '16px', padding: '0.75rem 1.5rem', minWidth: '220px' }}>
          <Filter size={22} color="var(--primary)" />
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.1rem', width: '100%', outline: 'none' }}
          >
            <option value="all" style={{ background: '#0f172a' }}>All Event Types</option>
            <option value="tech" style={{ background: '#0f172a' }}>Technical Fest</option>
            <option value="seminar" style={{ background: '#0f172a' }}>Seminar</option>
            <option value="workshop" style={{ background: '#0f172a' }}>Workshop</option>
            <option value="cultural" style={{ background: '#0f172a' }}>Cultural Fest</option>
          </select>
        </div>
      </div>

      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-card gap-8">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="glass-panel text-center" style={{ padding: '6rem 2rem' }}>
          <h3 style={{ fontSize: '1.5rem', color: '#64748b' }}>No events found. Try a different search!</h3>
        </div>
      )}
    </div>
  );
};

export default Home;
