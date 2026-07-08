'use client';

import { useState } from 'react';
import { API_URL } from '../utils/api';

export default function ContactForm({ propertyId }) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const res = await fetch(`${API_URL}/inquiries/${propertyId}/inquire`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sender_name: formData.name,
          sender_email: formData.email,
          message: formData.message
        })
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          throw new Error(data.errors.map(e => e.message).join(' | '));
        }
        throw new Error(data.message || 'Failed to send inquiry');
      }

      setStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-emerald-50 text-emerald-700 p-6 rounded-2xl border border-emerald-100 text-center shadow-sm">
        <svg className="w-12 h-12 mx-auto text-emerald-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <h3 className="text-lg font-bold mb-1">Inquiry Sent Successfully!</h3>
        <p className="text-sm">The owner has received your message and will contact you soon.</p>
        <button onClick={() => setStatus('idle')} className="mt-4 text-emerald-600 font-bold hover:underline text-sm">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {status === 'error' && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-semibold border border-red-100">
          {errorMessage}
        </div>
      )}
      <div>
        <input 
          type="text" 
          placeholder="Your Full Name" 
          className="w-full border border-gray-200 p-3 rounded-xl text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-gray-50 hover:bg-white transition-colors" 
          required 
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
        />
      </div>
      <div>
        <input 
          type="email" 
          placeholder="Your Email Address" 
          className="w-full border border-gray-200 p-3 rounded-xl text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-gray-50 hover:bg-white transition-colors" 
          required 
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
        />
      </div>
      <div>
        <textarea 
          placeholder="I'm interested in this property..." 
          className="w-full border border-gray-200 p-3 rounded-xl h-32 text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-gray-50 hover:bg-white transition-colors resize-none" 
          required
          value={formData.message}
          onChange={e => setFormData({...formData, message: e.target.value})}
        ></textarea>
      </div>
      <button 
        type="submit" 
        disabled={status === 'loading'}
        className="w-full bg-emerald-600 text-white font-bold text-lg py-4 rounded-xl shadow-md hover:bg-emerald-700 hover:shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
      >
        {status === 'loading' ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
