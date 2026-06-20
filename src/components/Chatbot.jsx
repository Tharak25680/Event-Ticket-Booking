import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User as UserIcon } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Chatbot = () => {
  const { user, adminUser } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi there! 👋 I'm your Event Assistant. How can I help you today?", isBot: true }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // If there's no logged-in user, or if an admin is logged in, don't show the chatbot
  if (!user || adminUser) {
    return null;
  }

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Add user message
    const newMessages = [...messages, { text: inputMessage, isBot: false }];
    setMessages(newMessages);
    setInputMessage("");

    // Simulate AI typing and response
    setTimeout(() => {
      const lowerInput = inputMessage.toLowerCase();
      let botResponse = "I'm sorry, I don't understand. I am still learning!";

      if (lowerInput.includes('book') || lowerInput.includes('ticket')) {
        botResponse = "To book a ticket, simply go to the Home page, click on the event you are interested in, select the number of tickets, and click 'Proceed to Checkout'.";
      } else if (lowerInput.includes('cancel') || lowerInput.includes('refund')) {
        botResponse = "You can cancel your booking from the 'My Bookings' page. Just click the 'Cancel Booking' button next to your ticket.";
      } else if (lowerInput.includes('hello') || lowerInput.includes('hi')) {
        botResponse = "Hello! I'm here to help you navigate our event platform. You can ask me how to book or cancel tickets!";
      } else if (lowerInput.includes('event') || lowerInput.includes('available')) {
        botResponse = "You can browse all available upcoming events on the Home dashboard. If an event is full, it will display 'Sold Out'.";
      } else if (lowerInput.includes('admin') || lowerInput.includes('contact')) {
        botResponse = "If you need further assistance, please contact the event organizer directly through the email provided in the event details.";
      } else if (lowerInput.includes('who are you') || lowerInput.includes('name')) {
        botResponse = "I am the DeptEvents AI Assistant! Built specifically to help students manage their event bookings easily.";
      }

      setMessages(prev => [...prev, { text: botResponse, isBot: true }]);
    }, 1000);
  };

  return (
    <>
      {/* Floating Action Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="animate-bounce"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
          color: 'white',
          border: 'none',
          boxShadow: '0 8px 32px rgba(59, 130, 246, 0.5)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div 
          className="animate-fade-in"
          style={{
            position: 'fixed',
            bottom: '6rem',
            right: '2rem',
            width: '350px',
            height: '500px',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 9998,
            overflow: 'hidden'
          }}
        >
          {/* Chat Header */}
          <div style={{
            background: 'linear-gradient(to right, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.9))',
            padding: '1.2rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '50%' }}>
              <Bot size={20} color="white" />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>AI Assistant</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span> Online
              </p>
            </div>
          </div>

          {/* Chat Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {messages.map((msg, index) => (
              <div 
                key={index}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  alignSelf: msg.isBot ? 'flex-start' : 'flex-end',
                  flexDirection: msg.isBot ? 'row' : 'row-reverse',
                  maxWidth: '85%'
                }}
              >
                <div style={{ 
                  width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                  background: msg.isBot ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {msg.isBot ? <Bot size={16} color="#3b82f6" /> : <UserIcon size={16} color="#10b981" />}
                </div>
                
                <div style={{
                  background: msg.isBot ? 'rgba(30, 41, 59, 0.8)' : 'var(--primary)',
                  color: 'white',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  borderTopLeftRadius: msg.isBot ? '4px' : '12px',
                  borderTopRightRadius: !msg.isBot ? '4px' : '12px',
                  fontSize: '0.95rem',
                  lineHeight: '1.4',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.5)' }}>
            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your question..."
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border)',
                  borderRadius: '24px',
                  padding: '0.75rem 1.25rem',
                  color: 'white',
                  outline: 'none'
                }}
              />
              <button 
                type="submit"
                style={{
                  background: 'var(--primary)',
                  border: 'none',
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                <Send size={18} style={{ transform: 'translateX(-1px)' }} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
