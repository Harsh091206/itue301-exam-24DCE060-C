const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function request(path, options = {}) {
  const { token, headers = {}, ...rest } = options;

  const finalHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.message || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return {
    data,
    xCache: response.headers.get('X-Cache'),
  };
}

export const api = {
  register(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getHubs() {
    return request('/hubs');
  },

  toggleHub(hubId, token) {
    return request(`/hubs/${hubId}`, {
      method: 'PATCH',
      token,
    });
  },

  bookParcel(payload, token) {
    return request('/parcels', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  getMyParcels(token) {
    return request('/parcels/my', {
      token,
    });
  },

  getAllParcels(token) {
    return request('/parcels', {
      token,
    });
  },

  cancelParcel(parcelId, token) {
    return request(`/parcels/${parcelId}/cancel`, {
      method: 'PATCH',
      token,
    });
  },

  updateParcelStatus(parcelId, status, token) {
    return request(`/parcels/${parcelId}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    });
  },
};
