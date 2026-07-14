const BASE_URL = "http://localhost:3000";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Error ${response.status}`);
  }

  return data;
}

// spots 
export const getSpots = () => request("/spots");
export const createSpot = (body) =>
  request("/spots", { method: "POST", body: JSON.stringify(body) });
export const updateSpotStatus = (id, status) =>
  request(`/spots/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });

// vehicles
export const getVehicles = () => request("/vehicles");
export const createVehicle = (body) =>
  request("/vehicles", { method: "POST", body: JSON.stringify(body) });
export const updateVehicleStatus = (id, status) =>
  request(`/vehicles/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });

// rates
export const getRates = () => request("/rates");
export const updateRate = (id, body) =>
  request(`/rates/${id}`, { method: "PATCH", body: JSON.stringify(body) });

// subscriptions
export const getSubscriptions = () => request("/subscriptions");
export const createSubscription = (body) =>
  request("/subscriptions", { method: "POST", body: JSON.stringify(body) });
export const completeSubscription = (id) =>
  request(`/subscriptions/${id}`, { method: "PATCH" });

// sessions
export const getSessions = () => request("/sessions");
export const checkIn = (body) =>
  request("/sessions", { method: "POST", body: JSON.stringify(body) });
export const checkOut = (id) =>
  request(`/sessions/${id}`, { method: "PATCH" });

// reports
export const getOccupancyReport = () => request("/reports/occupancy");