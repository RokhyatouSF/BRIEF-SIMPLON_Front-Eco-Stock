/**
 * Service API pour la communication avec le backend Django.
 * Gère l'authentification par jeton JWT, les en-têtes et le rafraîchissement automatique des tokens.
 */

const BASE_URL = ''; // Chemin relatif car proxyfié par Vite (/api -> http://localhost:8000)

/**
 * Récupère les en-têtes HTTP de base avec le jeton d'autorisation si disponible.
 * @returns {Object} En-têtes HTTP.
 */
function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('access_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Tente de rafraîchir le jeton d'accès (access token) à l'aide du jeton de rafraîchissement (refresh token).
 * @returns {Promise<string|null>} Le nouveau jeton d'accès ou null en cas d'échec.
 */
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(`${BASE_URL}/api/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      console.log('Jeton d\'accès rafraîchi avec succès.');
      return data.access;
    } else {
      // Le token de rafraîchissement est probablement expiré ou invalide
      logout();
      return null;
    }
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du jeton :', error);
    logout();
    return null;
  }
}

/**
 * Wrapper autour de fetch pour injecter l'authentification et gérer le rafraîchissement en cas d'erreur 401.
 * @param {string} url Endpoint ciblé.
 * @param {Object} options Options de la requête fetch.
 * @returns {Promise<Response>} La réponse HTTP.
 */
async function request(url, options = {}) {
  // Configurer les en-têtes par défaut
  options.headers = {
    ...getHeaders(),
    ...options.headers,
  };

  try {
    let response = await fetch(`${BASE_URL}${url}`, options);

    // Si la requête échoue pour non-autorisation (Token expiré par exemple)
    if (response.status === 401) {
      console.warn(`Requête non autorisée (401) sur ${url}. Tentative de rafraîchissement du jeton...`);
      
      // Tentative de récupération d'un nouveau jeton d'accès
      const newAccessToken = await refreshAccessToken();
      
      if (newAccessToken) {
        // Mettre à jour l'en-tête Authorization avec le nouveau token et rejouer la requête
        options.headers['Authorization'] = `Bearer ${newAccessToken}`;
        response = await fetch(`${BASE_URL}${url}`, options);
      }
    }

    return response;
  } catch (error) {
    console.error(`Erreur réseau lors de la requête sur ${url} :`, error);
    throw error;
  }
}

/* --- Fonctions d'API Exportées --- */

/**
 * Connecte un utilisateur en récupérant le couple de tokens JWT.
 * @param {string} username Nom d'utilisateur.
 * @param {string} password Mot de passe.
 * @returns {Promise<Object>} Les données de connexion contenant les tokens.
 */
export async function login(username, password) {
  const response = await fetch(`${BASE_URL}/api/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.detail || 'Identifiants invalides ou erreur serveur.');
  }

  const data = await response.json();
  // Stockage des jetons dans le localStorage
  localStorage.setItem('access_token', data.access);
  localStorage.setItem('refresh_token', data.refresh);
  localStorage.setItem('username', username);
  
  return { username, access: data.access };
}

/**
 * Déconnecte l'utilisateur en nettoyant le stockage local.
 */
export function logout() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('username');
  // Dispatch d'un événement personnalisé pour informer l'application de la déconnexion
  window.dispatchEvent(new Event('auth-logout'));
}

/**
 * Récupère l'utilisateur connecté actuellement.
 * @returns {string|null} Nom de l'utilisateur ou null.
 */
export function getCurrentUser() {
  return localStorage.getItem('username');
}

/**
 * Vérifie si l'utilisateur est actuellement authentifié.
 * @returns {boolean} Vrai si un jeton est stocké.
 */
export function isAuthenticated() {
  return !!localStorage.getItem('access_token');
}

/* --- CRUD Magasins (Warehouses) --- */

export async function getWarehouses() {
  const response = await request('/api/warehouses/');
  if (!response.ok) throw new Error('Impossible de charger les magasins.');
  return response.json();
}

export async function createWarehouse(warehouseData) {
  const response = await request('/api/warehouses/', {
    method: 'POST',
    body: JSON.stringify(warehouseData),
  });
  if (!response.ok) throw new Error('Erreur lors de la création du magasin.');
  return response.json();
}

export async function updateWarehouse(id, warehouseData) {
  const response = await request(`/api/warehouses/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(warehouseData),
  });
  if (!response.ok) throw new Error('Erreur lors de la modification du magasin.');
  return response.json();
}

export async function deleteWarehouse(id) {
  const response = await request(`/api/warehouses/${id}/`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Erreur lors de la suppression du magasin.');
  return true;
}

export async function auditWarehouse(id) {
  const response = await request(`/api/warehouses/${id}/audit/`);
  if (!response.ok) throw new Error('Erreur lors de l\'audit du magasin.');
  return response.json();
}

/* --- CRUD Produits (Products) --- */

export async function getProducts() {
  const response = await request('/api/products/');
  if (!response.ok) throw new Error('Impossible de charger les produits.');
  return response.json();
}

export async function createProduct(productData) {
  const response = await request('/api/products/', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
  if (!response.ok) {
    const errMsg = await handleResponseError(response, 'Erreur lors de la création du produit.');
    throw new Error(errMsg);
  }
  return response.json();
}

export async function updateProduct(id, productData) {
  const response = await request(`/api/products/${id}/`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
  if (!response.ok) {
    const errMsg = await handleResponseError(response, 'Erreur lors de la modification du produit.');
    throw new Error(errMsg);
  }
  return response.json();
}

export async function deleteProduct(id) {
  const response = await request(`/api/products/${id}/`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Erreur lors de la suppression du produit.');
  return true;
}

/**
 * Action métier : Simule la vente d'une unité de produit (décrémente la quantité).
 * @param {number} id ID du produit.
 * @returns {Promise<Object>} Le produit mis à jour.
 */
export async function sellProduct(id) {
  const response = await request(`/api/products/${id}/vendre/`, {
    method: 'POST',
    body: JSON.stringify({}), // Le body est requis par drf-spectacular même s'il est vide
  });
  if (!response.ok) {
    const errMsg = await handleResponseError(response, 'Impossible de vendre le produit.');
    throw new Error(errMsg);
  }
  return response.json();
}

/**
 * Action métier : Transfère un produit vers un autre magasin.
 * @param {number} productId ID du produit.
 * @param {number} warehouseId ID du magasin de destination.
 * @returns {Promise<Object>} Le produit mis à jour.
 */
export async function moveProduct(productId, warehouseId) {
  const response = await request(`/api/products/${productId}/move/`, {
    method: 'POST',
    body: JSON.stringify({ warehouse_id: warehouseId }),
  });
  if (!response.ok) {
    const errMsg = await handleResponseError(response, 'Impossible de transférer le produit.');
    throw new Error(errMsg);
  }
  return response.json();
}

/**
 * Lit la réponse d'erreur de l'API et retourne un message utilisateur approprié.
 */
async function handleResponseError(response, defaultMsg) {
  try {
    const errData = await response.json();
    if (errData && typeof errData === 'object') {
      if (errData.nom) {
        return Array.isArray(errData.nom) ? errData.nom[0] : errData.nom;
      }
      if (errData.detail) {
        return errData.detail;
      }
      if (errData.message) {
        return errData.message;
      }
      const firstKey = Object.keys(errData)[0];
      if (firstKey) {
        const val = errData[firstKey];
        return `${firstKey}: ${Array.isArray(val) ? val[0] : val}`;
      }
    }
  } catch (e) {
    // Ignorer si la réponse n'est pas au format JSON
  }
  return defaultMsg;
}
