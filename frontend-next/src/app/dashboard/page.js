'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '../../utils/api';
import PropertyCard from '../../components/PropertyCard';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', property_type: 'apartment', city: '', price: '', bedrooms: '' });
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const userData = await fetchAPI('/auth/me');
        setUser(userData);
        const myProps = await fetchAPI('/properties/my');
        setProperties(myProps.properties || []);
        
        try {
          const inquiriesData = await fetchAPI('/inquiries');
          setInquiries(inquiriesData.inquiries || []);
        } catch (inqErr) {
          console.error("Failed to load inquiries", inqErr);
        }
      } catch (err) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [router]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    try {
      await fetchAPI(`/properties/${id}`, { method: 'DELETE' });
      setProperties(properties.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete property');
    }
  };

  const handleEditClick = (p) => {
    setEditingId(p.id);
    setFormData({ title: p.title, description: p.description, property_type: p.property_type, city: p.city, price: p.price, bedrooms: p.bedrooms || '' });
    setIsCreating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (imageFile) data.append('image', imageFile);

    try {
      if (editingId) {
        const res = await fetchAPI(`/properties/${editingId}`, { method: 'PUT', body: data });
        setProperties(properties.map(p => p.id === editingId ? res.property : p));
      } else {
        const res = await fetchAPI('/properties', { method: 'POST', body: data });
        setProperties([res.property, ...properties]);
      }
      setIsCreating(false);
      setEditingId(null);
      setFormData({ title: '', description: '', property_type: 'apartment', city: '', price: '', bedrooms: '' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      alert(editingId ? 'Failed to update property' : 'Failed to create property');
    }
  };

  if (loading) return <div className="text-center py-20">Loading dashboard...</div>;

  return (
    <div className="py-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {user?.name}</h1>
        <button 
          onClick={() => {
            setIsCreating(!isCreating);
            if (isCreating) setEditingId(null);
          }}
          className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-emerald-700 transition-colors"
        >
          {isCreating ? 'Cancel' : '+ Add Property'}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 space-y-4">
          <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Listing' : 'Create New Listing'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Title" required className="border p-3 rounded-xl bg-gray-50 text-gray-900" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            <input type="text" placeholder="City" required className="border p-3 rounded-xl bg-gray-50 text-gray-900" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            <input type="number" placeholder="Price (₹)" required className="border p-3 rounded-xl bg-gray-50 text-gray-900" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
            <input type="number" placeholder="Bedrooms" className="border p-3 rounded-xl bg-gray-50 text-gray-900" value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} />
            <select className="border p-3 rounded-xl bg-gray-50 text-gray-900" value={formData.property_type} onChange={e => setFormData({...formData, property_type: e.target.value})}>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="villa">Villa</option>
              <option value="plot">Plot / Land</option>
              <option value="commercial">Commercial</option>
            </select>
            <input type="file" ref={fileInputRef} onChange={e => setImageFile(e.target.files[0])} className="border p-3 rounded-xl bg-gray-50 text-gray-900" accept="image/*" />
          </div>
          <textarea placeholder="Description" required className="w-full border p-3 rounded-xl bg-gray-50 text-gray-900 h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold w-full md:w-auto hover:bg-emerald-700">{editingId ? 'Update Listing' : 'Publish Listing'}</button>
        </form>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Your Properties</h2>
        {properties.length === 0 ? (
          <p className="text-gray-500">You haven&apos;t listed any properties yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map(p => (
              <PropertyCard key={p.id} property={p} isOwner={true} onEdit={handleEditClick} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-4 text-slate-800">Inquiries Received</h2>
        {inquiries.length === 0 ? (
          <p className="text-gray-500 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">You have not received any inquiries yet.</p>
        ) : (
          <div className="space-y-4">
            {inquiries.map(inq => (
              <div key={inq.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-900">{inq.sender_name}</h3>
                  <span className="text-sm text-gray-400">{new Date(inq.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-emerald-600 font-medium mb-3 text-sm">
                  <a href={`mailto:${inq.sender_email}`}>{inq.sender_email}</a>
                  <span className="mx-2 text-gray-300">|</span>
                  <span className="text-gray-500">Property: </span>
                  <a href={`/properties/${inq.property_id}`} className="text-emerald-600 hover:underline">{inq.property?.title}</a>
                </p>
                <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-xl text-sm">{inq.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
