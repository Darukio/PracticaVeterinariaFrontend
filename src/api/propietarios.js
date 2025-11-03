import api from "./api";

export async function getPropietarios(options = {}) {
  try {
    const res = await api.get("/propietarios", {
      params: options.params || {}, // búsqueda en backend
    });
    return res.data;
  } catch (err) {
    throw err;
  }
}

export async function getPropietario(id) {
  try {
    const res = await api.get(`/propietarios/${id}`);
    return res.data;
  } catch (err) {
    throw err;
  }
}

export async function createPropietario(payload) {
  try {
    const res = await api.post("/propietarios", payload);
    return res.data;
  } catch (err) {
    throw err;
  }
}

export async function updatePropietario(id, payload) {
  try {
    const res = await api.put(`/propietarios/${id}`, payload);
    return res.data;
  } catch (err) {
    throw err;
  }
}

export async function deletePropietario(id) {
  try {
    const res = await api.delete(`/propietarios/${id}`);
    if (res.status === 204) return null;
    return null;
  } catch (err) {
    throw err;
  }
}
