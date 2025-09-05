const API_BASE = 'http://localhost:8000';

export const apiCall = async (endpoint, method = 'GET', body = null) => {
  try {
    const config = {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(body && { body: JSON.stringify(body) })
    };
    
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();
    
    console.log(`API call to ${endpoint}:`, data);
    
    return data;
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    return { error: error.message };
  }
};

export const fetchStatus = async () => {
  const result = await apiCall('/status');
  console.log('Status result:', result);
  return result;
};