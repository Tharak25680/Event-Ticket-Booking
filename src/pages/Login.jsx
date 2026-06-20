import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Phone, Mail, User, Lock, Shield } from 'lucide-react';

const Login = () => {
  const [role, setRole] = useState('user'); // 'user' or 'admin'
  const [isLogin, setIsLogin] = useState(true);
  const [loginMethod, setLoginMethod] = useState('phone'); // phone or email
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: enter identifier, 2: enter otp
  
  // Admin state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  
  const [adminRegData, setAdminRegData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: ''
  });

  // Registration state
  const [regData, setRegData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: ''
  });
  
  const [userPassword, setUserPassword] = useState('');
  
  const { login, register, adminLogin, adminRegister, addToast } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from || '/';
  const event = location.state?.event;
  const ticketCount = location.state?.ticketCount;

  const handleUserLogin = async (e) => {
    e.preventDefault();
    if (!identifier || !userPassword) {
      addToast('Please enter your credentials', 'error');
      return;
    }
    
    const success = await login(identifier, userPassword);
    if (success) {
      if (from === '/checkout') {
        navigate('/checkout', { state: { event, ticketCount } });
      } else {
        navigate(from);
      }
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regData.name || !regData.username || !regData.email || !regData.phone || !regData.password) {
      addToast('Please fill all fields', 'error');
      return;
    }
    
    const success = await register({ ...regData });
    if (success) {
      if (from === '/checkout') {
        navigate('/checkout', { state: { event, ticketCount } });
      } else {
        navigate(from);
      }
    }
  };

  const handleAdminAuth = async (e) => {
    e.preventDefault();
    let success;
    if (isLogin) {
      success = await adminLogin(adminUsername, adminPassword);
    } else {
      if (!adminRegData.name || !adminRegData.username || !adminRegData.email || !adminRegData.phone || !adminRegData.password) {
        addToast('Please fill all fields', 'error');
        return;
      }
      success = await adminRegister(adminRegData);
    }
    
    if (success) {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '90vh', padding: '4rem 0' }}>
      <div className="glass-panel animate-entrance" style={{ 
        width: '100%', 
        maxWidth: '480px', 
        padding: '3rem',
        boxShadow: '0 20px 60px -15px rgba(99, 102, 241, 0.2), var(--glass-shadow)'
      }}>
        <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '0.5rem', fontWeight: '800' }}>
          {isLogin ? 'Welcome' : 'Join Us'}
        </h2>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
          {role === 'admin' ? (isLogin ? 'Admin Portal Access' : 'Create Admin Account') : (isLogin ? 'Student Event Portal' : 'Register for Events')}
        </p>

        {/* ROLE TOGGLE - Modern Segmented Control */}
        <div className="flex mb-8 p-1.5" style={{ background: 'rgba(2, 6, 23, 0.5)', borderRadius: '16px', border: '1px solid var(--border)' }}>
          <button 
            className="flex-1 py-3"
            style={{ 
              background: role === 'user' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: role === 'user' ? 'white' : '#64748b',
              border: role === 'user' ? '1.5px solid rgba(99, 102, 241, 0.3)' : '1.5px solid transparent',
              borderRadius: '12px', transition: 'all 0.4s ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
              fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer'
            }}
            onClick={() => { setRole('user'); setIsLogin(true); setStep(1); }}
          >
            <User size={22} color={role === 'user' ? 'var(--primary)' : '#64748b'} /> Student
          </button>
          <button 
            className="flex-1 py-3"
            style={{ 
              background: role === 'admin' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: role === 'admin' ? 'white' : '#64748b',
              border: role === 'admin' ? '1.5px solid rgba(99, 102, 241, 0.3)' : '1.5px solid transparent',
              borderRadius: '12px', transition: 'all 0.4s ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
              fontSize: '1.1rem', fontWeight: '600', cursor: 'pointer'
            }}
            onClick={() => { setRole('admin'); setIsLogin(true); }}
          >
            <Shield size={22} color={role === 'admin' ? 'var(--primary)' : '#64748b'} /> Admin
          </button>
        </div>

        {/* LOGIN/SIGNUP TABS */}
        <div className="flex mb-8" style={{ borderBottom: '1px solid var(--border)', gap: '2rem' }}>
          <button 
            className="py-3"
            style={{ 
              borderBottom: isLogin ? '3px solid var(--primary)' : '3px solid transparent',
              color: isLogin ? 'white' : '#64748b',
              transition: 'all 0.3s',
              fontSize: '1.1rem', fontWeight: isLogin ? '700' : '500',
              background: 'none', border: 'none', cursor: 'pointer'
            }}
            onClick={() => { setIsLogin(true); setStep(1); }}
          >
            Log In
          </button>
          <button 
            className="py-3"
            style={{ 
              borderBottom: !isLogin ? '3px solid var(--primary)' : '3px solid transparent',
              color: !isLogin ? 'white' : '#64748b',
              transition: 'all 0.3s',
              fontSize: '1.1rem', fontWeight: !isLogin ? '700' : '500',
              background: 'none', border: 'none', cursor: 'pointer'
            }}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        {/* AUTH FORMS */}
        {role === 'admin' ? (
          /* ADMIN LOGIN/REGISTER FLOW */
          <form onSubmit={handleAdminAuth} className="animate-fade-in">
            {!isLogin && (
              <>
                <div className="input-group">
                  <label>Admin Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                      <User size={18} />
                    </span>
                    <input 
                      type="text" 
                      className="input-field" 
                      style={{ paddingLeft: '3rem' }}
                      placeholder="Admin Name"
                      value={adminRegData.name}
                      onChange={(e) => setAdminRegData({...adminRegData, name: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="input-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label>Username</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="admin_id"
                      value={adminRegData.username}
                      onChange={(e) => setAdminRegData({...adminRegData, username: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label>Phone</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="123..."
                      value={adminRegData.phone}
                      onChange={(e) => setAdminRegData({...adminRegData, phone: e.target.value})}
                      required
                    />
                  </div>
                </div>
              </>
            )}
            
            <div className="input-group">
              <label>{isLogin ? 'Email, Phone, or Username' : 'Work Email'}</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                  <Mail size={18} />
                </span>
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '3rem' }}
                  placeholder="admin@dept.edu"
                  value={isLogin ? adminUsername : adminRegData.email}
                  onChange={(e) => isLogin ? setAdminUsername(e.target.value) : setAdminRegData({...adminRegData, email: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                  <Lock size={18} />
                </span>
                <input 
                  type="password" 
                  className="input-field" 
                  style={{ paddingLeft: '3rem' }}
                  placeholder="••••••••"
                  value={isLogin ? adminPassword : adminRegData.password}
                  onChange={(e) => isLogin ? setAdminPassword(e.target.value) : setAdminRegData({...adminRegData, password: e.target.value})}
                  required
                />
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary w-full mt-4 py-4" style={{ fontSize: '1.1rem' }}>
              {isLogin ? 'Access Admin Portal' : 'Create Admin Account'}
            </button>
          </form>
        ) : (
          /* STUDENT AUTH FLOW */
          isLogin ? (
            <form onSubmit={handleUserLogin} className="animate-fade-in">
              <div className="input-group">
                <label>Email, Phone, or Username</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                    <Mail size={18} />
                  </span>
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ paddingLeft: '3rem' }}
                    placeholder="Enter identifier"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label>Password</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                    <Lock size={18} />
                  </span>
                  <input 
                    type="password" 
                    className="input-field" 
                    style={{ paddingLeft: '3rem' }}
                    placeholder="••••••••"
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary w-full mt-4 py-4" style={{ fontSize: '1.1rem' }}>
                Log In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label>Full Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="John Doe"
                  value={regData.name}
                  onChange={(e) => setRegData({...regData, name: e.target.value})}
                  required
                />
              </div>
              <div className="input-group">
                <label>Username</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="johndoe"
                  value={regData.username}
                  onChange={(e) => setRegData({...regData, username: e.target.value})}
                  required
                />
              </div>
              <div className="input-group">
                <label>Phone</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="9876543210"
                  value={regData.phone}
                  onChange={(e) => setRegData({...regData, phone: e.target.value})}
                  required
                />
              </div>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="input-field" 
                  placeholder="john@example.com"
                  value={regData.email}
                  onChange={(e) => setRegData({...regData, email: e.target.value})}
                  required
                />
              </div>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label>Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder="••••••••"
                  value={regData.password}
                  onChange={(e) => setRegData({...regData, password: e.target.value})}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full mt-4 py-4" style={{ gridColumn: 'span 2', fontSize: '1.1rem' }}>
                Create Account
              </button>
            </form>
          )
        )}
      </div>
    </div>
  );
};

export default Login;
