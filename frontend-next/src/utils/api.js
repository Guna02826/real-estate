export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const fetchAPI = async (endpoint, options = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const defaultOptions = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
    // Required to send/receive HTTP-only cookies
    credentials: 'include', 
  };

  // If we are sending FormData (for image uploads), don't set Content-Type manually
  if (options.body instanceof FormData) {
    delete defaultOptions.headers['Content-Type'];
  }

  const response = await fetch(`${API_URL}${endpoint}`, defaultOptions);

  let data;
  try {
    data = await response.json();
  } catch (e) {
    data = { message: 'Failed to parse response' };
  }

  if (!response.ok) {
    throw { status: response.status, data };
  }

  return data;
};
