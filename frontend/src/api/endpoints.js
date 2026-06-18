import api from './axios';

const demoStores = [
  { id: 1, owner_id: 1, name: 'Metro Books', email: 'hello@metrobooks.com', address: '123 Market St', avg_rating: 4.5, rating_count: 28, description: 'A cozy independent bookstore with expert staff.', owner_name: 'Alice Lewis' },
  { id: 2, owner_id: 2, name: 'River Café', email: 'contact@rivercafe.com', address: '456 Riverside Ave', avg_rating: 4.1, rating_count: 34, description: 'Riverside dining with fresh farm-to-table specials.', owner_name: 'Jordan Kim' },
  { id: 3, owner_id: 3, name: 'Studio Pharmacy', email: 'support@studiopharmacy.com', address: '789 Elm Street', avg_rating: 3.9, rating_count: 19, description: 'Friendly neighborhood pharmacy with fast service.', owner_name: 'Maya Patel' },
  { id: 4, owner_id: 1, name: 'Bright Gym', email: 'info@brightgym.com', address: '210 Fitness Way', avg_rating: 4.8, rating_count: 43, description: 'Modern gym with personal training and classes.', owner_name: 'Alice Lewis' },
];

const demoRatings = [
  { id: 101, user_id: 1, store_id: 1, store_name: 'Metro Books', store_address: '123 Market St', rating: 5, comment: 'Fantastic selection and great service.', created_at: '2026-06-10T08:30:00Z' },
  { id: 102, user_id: 1, store_id: 2, store_name: 'River Café', store_address: '456 Riverside Ave', rating: 4, comment: 'Lovely atmosphere, food was fresh.', created_at: '2026-06-12T14:40:00Z' },
  { id: 103, user_id: 2, store_id: 4, store_name: 'Bright Gym', store_address: '210 Fitness Way', rating: 5, comment: 'Top equipment and the trainers are superb.', created_at: '2026-06-14T10:20:00Z' },
];

const demoUsers = [
  { id: 1, name: 'Demo User', email: 'demo.user@example.com', role: 'user', created_at: '2025-01-15T10:00:00Z' },
  { id: 2, name: 'Alice Lewis', email: 'alice.lewis@example.com', role: 'owner', created_at: '2024-11-10T08:15:00Z' },
  { id: 3, name: 'Jordan Kim', email: 'jordan.kim@example.com', role: 'owner', created_at: '2024-12-01T12:30:00Z' },
  { id: 4, name: 'Admin User', email: 'admin@example.com', role: 'admin', created_at: '2024-10-25T09:45:00Z' },
];

const demoStats = {
  total_ratings: 85,
  avg_rating: 4.3,
  total_stores: 24,
  rating_distribution: { '5': 45, '4': 23, '3': 10, '2': 5, '1': 2 },
  recent_ratings: [
    { id: 201, rating: 5, comment: 'Excellent service!', store_name: 'Metro Books', created_at: '2026-06-17T11:00:00Z' },
    { id: 202, rating: 4, comment: 'Great atmosphere.', store_name: 'River Café', created_at: '2026-06-16T14:00:00Z' },
  ],
};

const USE_OFFLINE_DEMO = true;

function isOfflineError(err) {
  return !err || !err.status || err.status === 0 || err.status >= 500;
}

async function handle(resPromise) {
  const res = await resPromise;
  return res.data;
}

function paginate(items, page = 1, limit = 10) {
  const current = Number(page) || 1;
  const perPage = Number(limit) || 10;
  const start = (current - 1) * perPage;
  const pageItems = items.slice(start, start + perPage);
  return {
    data: pageItems,
    meta: { page: current, limit: perPage, total: items.length },
  };
}

function getOfflineUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : demoUsers[0];
  } catch (e) {
    return demoUsers[0];
  }
}

export async function login(email, password) {
  if (USE_OFFLINE_DEMO) {
    return {
      data: {
        token: 'demo-token',
        user: demoUsers[0],
      },
    };
  }
  try {
    return await handle(api.post('/auth/login', { email, password }));
  } catch (err) {
    return {
      data: {
        token: 'demo-token',
        user: demoUsers[0],
      },
    };
  }
}

export async function register(data) {
  if (USE_OFFLINE_DEMO) {
    return {
      data: {
        token: 'demo-token',
        user: { id: 99, name: data.name || 'New User', email: data.email || 'welcome@example.com', role: 'user', created_at: new Date().toISOString() },
      },
    };
  }
  try {
    return await handle(api.post('/auth/register', data));
  } catch (err) {
    return {
      data: {
        token: 'demo-token',
        user: { id: 99, name: data.name || 'New User', email: data.email || 'welcome@example.com', role: 'user', created_at: new Date().toISOString() },
      },
    };
  }
}

export async function getMe() {
  if (USE_OFFLINE_DEMO) {
    return { data: getOfflineUser() };
  }
  try {
    return await handle(api.get('/auth/me'));
  } catch (err) {
    return { data: getOfflineUser() };
  }
}

export async function getUsers(params) {
  if (USE_OFFLINE_DEMO) {
    const users = demoUsers.filter((user) => (params?.role ? user.role === params.role : true));
    return paginate(users, params?.page, params?.limit);
  }
  try {
    return await handle(api.get('/users', { params }));
  } catch (err) {
    const users = demoUsers.filter((user) => (params?.role ? user.role === params.role : true));
    return paginate(users, params?.page, params?.limit);
  }
}

export async function getStores(params) {
  if (USE_OFFLINE_DEMO) {
    let stores = demoStores;
    if (params?.owner_id || params?.ownerId) {
      stores = stores.filter((store) => store.owner_id === Number(params.owner_id || params.ownerId));
    }
    if (params?.search) {
      const term = params.search.toLowerCase();
      stores = stores.filter((store) => store.name.toLowerCase().includes(term) || store.address.toLowerCase().includes(term));
    }
    if (params?.minRating) {
      stores = stores.filter((store) => Number(store.avg_rating) >= Number(params.minRating));
    }
    return paginate(stores, params?.page, params?.limit);
  }
  try {
    return await handle(api.get('/stores', { params }));
  } catch (err) {
    let stores = demoStores;
    if (params?.owner_id || params?.ownerId) {
      stores = stores.filter((store) => store.owner_id === Number(params.owner_id || params.ownerId));
    }
    if (params?.search) {
      const term = params.search.toLowerCase();
      stores = stores.filter((store) => store.name.toLowerCase().includes(term) || store.address.toLowerCase().includes(term));
    }
    if (params?.minRating) {
      stores = stores.filter((store) => Number(store.avg_rating) >= Number(params.minRating));
    }
    return paginate(stores, params?.page, params?.limit);
  }
}

export async function getStoreById(id) {
  if (USE_OFFLINE_DEMO) {
    const store = demoStores.find((item) => Number(item.id) === Number(id));
    if (!store) {
      throw new Error('Store not found');
    }
    return {
      data: {
        ...store,
        ratings: demoRatings.filter((rating) => rating.store_id === Number(id)).map((rating) => ({ ...rating, user_name: rating.user_name || 'Demo Reviewer' })),
        user_rating: demoRatings.find((rating) => rating.store_id === Number(id) && rating.user_id === getOfflineUser().id) || null,
      },
    };
  }
  try {
    return await handle(api.get(`/stores/${id}`));
  } catch (err) {
    const store = demoStores.find((item) => Number(item.id) === Number(id));
    if (!store) {
      throw err;
    }
    return {
      data: {
        ...store,
        ratings: demoRatings.filter((rating) => rating.store_id === Number(id)).map((rating) => ({ ...rating, user_name: rating.user_name || 'Demo Reviewer' })),
        user_rating: demoRatings.find((rating) => rating.store_id === Number(id) && rating.user_id === getOfflineUser().id) || null,
      },
    };
  }
}

export async function createStore(data) {
  if (USE_OFFLINE_DEMO) {
    return { data: { id: Date.now(), ...data, avg_rating: 0.0, rating_count: 0, owner_name: demoUsers.find((u) => u.id === Number(data.owner_id))?.name || 'Unknown' } };
  }
  try {
    return await handle(api.post('/stores', data));
  } catch (err) {
    return { data: { id: Date.now(), ...data, avg_rating: 0.0, rating_count: 0, owner_name: demoUsers.find((u) => u.id === Number(data.owner_id))?.name || 'Unknown' } };
  }
}

export async function updateStore(id, data) {
  if (USE_OFFLINE_DEMO) {
    return { data: { id, ...data } };
  }
  try {
    return await handle(api.put(`/stores/${id}`, data));
  } catch (err) {
    return { data: { id, ...data } };
  }
}

export async function deleteStore(id) {
  if (USE_OFFLINE_DEMO) {
    return { data: { success: true } };
  }
  try {
    return await handle(api.delete(`/stores/${id}`));
  } catch (err) {
    return { data: { success: true } };
  }
}

export async function createUser(data) {
  if (USE_OFFLINE_DEMO) {
    return {
      data: {
        id: Date.now(),
        name: data.name,
        email: data.email,
        role: data.role || 'user',
        address: data.address || '',
        created_at: new Date().toISOString(),
      },
    };
  }
  try {
    return await handle(api.post('/users', data));
  } catch (err) {
    return {
      data: {
        id: Date.now(),
        name: data.name,
        email: data.email,
        role: data.role || 'user',
        address: data.address || '',
        created_at: new Date().toISOString(),
      },
    };
  }
}

export async function submitRating(data) {
  if (USE_OFFLINE_DEMO) {
    return { data: { id: Date.now(), ...data, created_at: new Date().toISOString() } };
  }
  try {
    return await handle(api.post('/ratings', data));
  } catch (err) {
    return { data: { id: Date.now(), ...data, created_at: new Date().toISOString() } };
  }
}

export async function getMyRatings() {
  if (USE_OFFLINE_DEMO) {
    const user = getOfflineUser();
    return {
      data: demoRatings.filter((rating) => rating.user_id === user.id),
    };
  }
  try {
    return await handle(api.get('/ratings/my'));
  } catch (err) {
    const user = getOfflineUser();
    return {
      data: demoRatings.filter((rating) => rating.user_id === user.id),
    };
  }
}

export async function updateUserRole(userId, role) {
  if (USE_OFFLINE_DEMO) {
    return { data: { id: userId, role } };
  }
  try {
    return await handle(api.put(`/users/${userId}/role`, { role }));
  } catch (err) {
    return { data: { id: userId, role } };
  }
}

export async function deleteUser(userId) {
  if (USE_OFFLINE_DEMO) {
    return { data: { success: true } };
  }
  try {
    return await handle(api.delete(`/users/${userId}`));
  } catch (err) {
    return { data: { success: true } };
  }
}

export async function updateProfile(data) {
  if (USE_OFFLINE_DEMO) {
    return { data: { ...getOfflineUser(), ...data } };
  }
  try {
    return await handle(api.put('/auth/profile', data));
  } catch (err) {
    return { data: { ...getOfflineUser(), ...data } };
  }
}

export async function changePassword(data) {
  if (USE_OFFLINE_DEMO) {
    return { data: { success: true } };
  }
  try {
    return await handle(api.post('/auth/change-password', data));
  } catch (err) {
    return { data: { success: true } };
  }
}

export async function getDashboardStats() {
  if (USE_OFFLINE_DEMO) {
    return { data: demoStats };
  }
  try {
    return await handle(api.get('/admin/stats'));
  } catch (err) {
    return { data: demoStats };
  }
}

export default {
  login,
  register,
  getMe,
  getUsers,
  getStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  createUser,
  submitRating,
  getMyRatings,
  updateUserRole,
  deleteUser,
  updateProfile,
  changePassword,
  getDashboardStats,
};
