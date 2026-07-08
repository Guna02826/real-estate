'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '../utils/api';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // A quick check if user is logged in
    const checkAuth = async () => {
      try {
        await fetchAPI('/auth/me');
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetchAPI('/auth/logout', { method: 'POST' });
      localStorage.removeItem('accessToken');
      setIsAuthenticated(false);
      router.push('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/" className="text-2xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-700 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
          RealEstate
        </Link>
        <div className="flex items-center space-x-6 font-medium">
          <Link href="/properties" className="text-gray-600 hover:text-emerald-600 transition-colors">Properties</Link>
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="text-gray-600 hover:text-emerald-600 transition-colors">Dashboard</Link>
              <button onClick={handleLogout} className="text-red-500 hover:text-red-600 transition-colors font-semibold">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-600 hover:text-emerald-600 transition-colors">Log In</Link>
              <Link href="/register" className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
