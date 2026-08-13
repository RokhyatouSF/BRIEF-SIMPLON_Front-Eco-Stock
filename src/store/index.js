import { reactive, readonly } from 'vue';
import * as api from '../services/api';

// État privé réactif de l'application
const state = reactive({
  user: api.getCurrentUser(),         // Nom d'utilisateur connecté
  warehouses: [],                     // Liste des magasins
  products: [],                       // Liste des produits en stock
  notifications: [],                  // Liste des notifications Toast actives
  loading: false,                     // Indicateur global de chargement
});

/* --- Actions pour modifier l'état réactif --- */

/**
 * Ajoute une notification Toast temporaire à l'écran.
 * @param {string} message Le texte à afficher.
 * @param {'success'|'error'|'info'} type Le type de toast pour la coloration.
 */
function addNotification(message, type = 'info') {
  const id = Date.now() + Math.random();
  state.notifications.push({ id, message, type });
  
  // Auto-suppression de la notification après 3,5 secondes
  setTimeout(() => {
    state.notifications = state.notifications.filter(n => n.id !== id);
  }, 3500);
}

/**
 * Charge l'ensemble des données (magasins et produits) depuis l'API.
 */
async function loadData() {
  if (!api.isAuthenticated()) return;
  
  state.loading = true;
  try {
    const [warehousesData, productsData] = await Promise.all([
      api.getWarehouses(),
      api.getProducts()
    ]);
    state.warehouses = warehousesData;
    state.products = productsData;
  } catch (error) {
    console.error('Erreur lors du chargement des données :', error);
    addNotification(error.message || 'Erreur réseau lors de la récupération des données.', 'error');
  } finally {
    state.loading = false;
  }
}

/**
 * Action de connexion de l'utilisateur.
 * @param {string} username Nom d'utilisateur.
 * @param {string} password Mot de passe.
 */
async function loginUser(username, password) {
  state.loading = true;
  try {
    const result = await api.login(username, password);
    state.user = result.username;
    addNotification(`Bienvenue, ${result.username} ! Connexion réussie.`, 'success');
    await loadData();
    return true;
  } catch (error) {
    addNotification(error.message || 'Identifiants incorrects.', 'error');
    throw error;
  } finally {
    state.loading = false;
  }
}

/**
 * Action de déconnexion.
 */
function logoutUser() {
  api.logout();
  state.user = null;
  state.warehouses = [];
  state.products = [];
  addNotification('Vous avez été déconnecté.', 'info');
}

/* --- Actions CRUD Magasins --- */

async function createNewWarehouse(warehouseData) {
  try {
    const newWarehouse = await api.createWarehouse(warehouseData);
    state.warehouses.push(newWarehouse);
    addNotification(`Le magasin "${newWarehouse.nom}" a été créé avec succès !`, 'success');
    return newWarehouse;
  } catch (error) {
    addNotification(error.message || 'Impossible de créer le magasin.', 'error');
    throw error;
  }
}

async function updateExistingWarehouse(id, warehouseData) {
  try {
    const updated = await api.updateWarehouse(id, warehouseData);
    const index = state.warehouses.findIndex(w => w.id === id);
    if (index !== -1) {
      state.warehouses[index] = updated;
    }
    addNotification(`Le magasin "${updated.nom}" a été modifié.`, 'success');
    return updated;
  } catch (error) {
    addNotification(error.message || 'Impossible de modifier le magasin.', 'error');
    throw error;
  }
}

async function deleteExistingWarehouse(id) {
  try {
    // Vérifier si des produits sont dans ce magasin avant de supprimer
    const hasProducts = state.products.some(p => p.warehouse === id);
    if (hasProducts) {
      throw new Error('Ce magasin contient des produits. Transférez ou supprimez-les d\'abord.');
    }

    await api.deleteWarehouse(id);
    state.warehouses = state.warehouses.filter(w => w.id !== id);
    addNotification('Le magasin a été supprimé.', 'success');
    return true;
  } catch (error) {
    addNotification(error.message || 'Impossible de supprimer le magasin.', 'error');
    throw error;
  }
}

/* --- Actions CRUD Produits --- */

async function createNewProduct(productData) {
  try {
    const newProduct = await api.createProduct(productData);
    await loadData();
    addNotification(`Le produit "${newProduct.nom}" a été ajouté au stock.`, 'success');
    return newProduct;
  } catch (error) {
    addNotification(error.message || 'Impossible de créer le produit.', 'error');
    throw error;
  }
}

async function updateExistingProduct(id, productData) {
  try {
    const updated = await api.updateProduct(id, productData);
    await loadData();
    addNotification(`Le produit "${updated.nom}" a été mis à jour.`, 'success');
    return updated;
  } catch (error) {
    addNotification(error.message || 'Impossible de modifier le produit.', 'error');
    throw error;
  }
}

async function deleteExistingProduct(id) {
  try {
    await api.deleteProduct(id);
    state.products = state.products.filter(p => p.id !== id);
    addNotification('Le produit a été retiré du stock.', 'success');
    return true;
  } catch (error) {
    addNotification(error.message || 'Impossible de supprimer le produit.', 'error');
    throw error;
  }
}

/**
 * Vend une unité du produit spécifié (diminue la quantité).
 */
async function sellProductUnit(id) {
  try {
    const result = await api.sellProduct(id);
    const index = state.products.findIndex(p => p.id === id);
    let prodNom = 'Produit';
    if (index !== -1) {
      prodNom = state.products[index].nom;
      state.products[index].quantite = result.quantite;
    }
    addNotification(`Une unité de "${prodNom}" a été vendue. (Restant: ${result.quantite})`, 'success');
    return result;
  } catch (error) {
    addNotification(error.message || 'Impossible de réaliser la vente.', 'error');
    throw error;
  }
}

/**
 * Transfère un produit vers un autre magasin.
 */
async function moveProductToWarehouse(productId, warehouseId) {
  try {
    const result = await api.moveProduct(productId, warehouseId);
    const index = state.products.findIndex(p => p.id === productId);
    if (index !== -1) {
      state.products[index].warehouse = result.nouveau_magasin_id;
    }
    const destWarehouse = state.warehouses.find(w => w.id === warehouseId);
    addNotification(`Produit transféré vers "${destWarehouse ? destWarehouse.nom : 'le magasin de destination'}".`, 'success');
    return result;
  } catch (error) {
    addNotification(error.message || 'Impossible de transférer le produit.', 'error');
    throw error;
  }
}

// Écoute de l'événement global de déconnexion pour réinitialiser le store
window.addEventListener('auth-logout', () => {
  state.user = null;
  state.warehouses = [];
  state.products = [];
});

// Exportation de l'état en lecture seule pour la sécurité, et des actions de modification
export const store = {
  state: readonly(state),
  addNotification,
  loadData,
  login: loginUser,
  logout: logoutUser,
  createWarehouse: createNewWarehouse,
  updateWarehouse: updateExistingWarehouse,
  deleteWarehouse: deleteExistingWarehouse,
  createProduct: createNewProduct,
  updateProduct: updateExistingProduct,
  deleteProduct: deleteExistingProduct,
  sellProduct: sellProductUnit,
  moveProduct: moveProductToWarehouse,
};
