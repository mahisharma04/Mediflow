const API_BASE = 'http://localhost:5000/api';

export const fetchMedicines = async () => {
  const response = await fetch(`${API_BASE}/medicines`);
  if (!response.ok) throw new Error('Failed to fetch medicines');
  return response.json();
};

export const createMedicine = async (medicine) => {
  const response = await fetch(`${API_BASE}/medicines`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(medicine)
  });
  if (!response.ok) throw new Error('Failed to add medicine');
  return response.json();
};

export const updateMedicineApi = async (id, medicine) => {
  const response = await fetch(`${API_BASE}/medicines/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(medicine)
  });
  if (!response.ok) throw new Error('Failed to update medicine');
  return response.json();
};

export const deleteMedicineApi = async (id) => {
  const response = await fetch(`${API_BASE}/medicines/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete medicine');
  return response.json();
};

export const fetchActivity = async () => {
  const response = await fetch(`${API_BASE}/activity`);
  if (!response.ok) throw new Error('Failed to fetch activity');
  return response.json();
};

export const createActivity = async (activity) => {
  const response = await fetch(`${API_BASE}/activity`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(activity)
  });
  if (!response.ok) throw new Error('Failed to log activity');
  return response.json();
};
