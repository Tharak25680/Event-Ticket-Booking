import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { User, Mail, Phone, Hash } from 'lucide-react';

const Profile = () => {
  const { user } = useAppContext();

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <User size={32} color="#3b82f6" /> My Profile
      </h1>

      <div className="glass-panel p-6" style={{ padding: '3rem' }}>
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)' }}>
            <User size={60} color="white" />
          </div>
          
          <div style={{ flexGrow: 1, width: '100%' }}>
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: 'white' }}>{user.name || 'User'}</h2>
              <div className="flex items-center gap-2" style={{ color: '#94a3b8' }}>
                <span className="badge badge-tech">Member</span>
                <span>User ID: #{String(user.id).padStart(4, '0')}</span>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1">
                <span style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={14} /> Username
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.username || 'Not provided'}</span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={14} /> Email Address
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.email || (user.type === 'email' ? user.identifier : 'Not provided')}</span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={14} /> Phone Number
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.phone || (user.type === 'phone' ? user.identifier : 'Not provided')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
