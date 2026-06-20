import React from 'react';
import { useAppContext } from '../context/AppContext';
import { CheckCircle, Info, AlertCircle } from 'lucide-react';

const ToastContainer = () => {
  const { toasts } = useAppContext();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className="toast" style={{
          borderLeftColor: toast.type === 'success' ? '#10b981' : toast.type === 'error' ? '#ef4444' : '#3b82f6'
        }}>
          {toast.type === 'success' && <CheckCircle size={20} color="#10b981" />}
          {toast.type === 'error' && <AlertCircle size={20} color="#ef4444" />}
          {toast.type === 'info' && <Info size={20} color="#3b82f6" />}
          
          <span style={{ fontSize: '0.95rem', fontWeight: '500' }}>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
