<template>
  <div>
    <!-- En-tête de section avec bouton d'ajout -->
    <div class="section-header">
      <h3>Inventaire des Produits Alimentaires</h3>
      <button @click="openCreateModal" class="btn btn-primary btn-sm">
        <svg class="icon icon-sm" viewBox="0 0 24 24" style="stroke: var(--text-dark);"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nouveau Produit
      </button>
    </div>

    <!-- Barre de filtres et recherche -->
    <div class="glass-card search-filter-row" style="padding: 1.25rem; margin-bottom: 1.5rem;">
      <!-- Recherche textuelle -->
      <div class="search-input-wrapper">
        <label for="search-nom" class="form-label">Rechercher un produit</label>
        <input
          id="search-nom"
          v-model="searchQuery"
          type="text"
          class="form-input"
          placeholder="Entrez le nom du produit..."
        />
      </div>

      <!-- Filtre par magasin -->
      <div class="filter-select-wrapper">
        <label for="filter-warehouse" class="form-label">Filtrer par Magasin</label>
        <select id="filter-warehouse" v-model="filterWarehouse" class="form-input">
          <option value="">Tous les magasins</option>
          <option
            v-for="w in store.state.warehouses"
            :key="w.id"
            :value="w.id"
          >
            {{ w.nom }}
          </option>
        </select>
      </div>

      <!-- Filtre par état du produit -->
      <div class="filter-select-wrapper">
        <label for="filter-etat" class="form-label">Filtrer par État</label>
        <select id="filter-etat" v-model="filterEtat" class="form-input">
          <option value="">Tous les états</option>
          <option value="disponible">Disponible</option>
          <option value="reserve">Réservé</option>
          <option value="perime">Périmé</option>
        </select>
      </div>
    </div>

    <!-- Tableau d'inventaire des produits -->
    <div v-if="filteredProducts.length === 0" class="glass-card" style="text-align: center; padding: 4rem 2rem;">
      <p style="color: var(--text-muted);">Aucun produit ne correspond à vos critères de recherche.</p>
    </div>

    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Magasin</th>
            <th>Quantité</th>
            <th>Date d'expiration</th>
            <th>État</th>
            <th style="text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in filteredProducts" :key="product.id">
            <!-- Nom du produit -->
            <td style="font-weight: 600;">{{ product.nom }}</td>
            
            <!-- Magasin associé -->
            <td>{{ getWarehouseName(product.warehouse) }}</td>
            
            <!-- Quantité physique (Monospace) -->
            <td>
              <span class="tech-data" :style="{ fontWeight: 'bold', color: product.quantite === 0 ? 'var(--state-perime)' : 'inherit' }">
                {{ product.quantite }}
              </span>
            </td>
            
            <!-- Date d'expiration formatée (Monospace) -->
            <td class="tech-data">{{ formatDate(product.date_expiration) }}</td>
            
            <!-- État (Badge sémantique) -->
            <td>
              <span :class="['badge', `badge-${product.etat}`]">
                {{ translateEtat(product.etat) }}
              </span>
            </td>
            
            <!-- Cellule d'actions rapides -->
            <td>
              <div class="actions-cell" style="justify-content: flex-end;">
                <!-- Vente rapide (-1 quantité) -->
                <button
                  @click="handleSell(product)"
                  class="btn btn-secondary btn-sm"
                  title="Vendre 1 unité"
                  :disabled="product.quantite <= 0 || product.etat === 'perime'"
                >
                  <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                  Vendre
                </button>
                
                <!-- Transfert de magasin -->
                <button
                  @click="openMoveModal(product)"
                  class="btn btn-secondary btn-sm"
                  title="Transférer le produit"
                >
                  <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="22 2 11 13"></polyline><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  Transférer
                </button>
                
                <!-- Modification -->
                <button
                  @click="openEditModal(product)"
                  class="btn btn-secondary btn-sm"
                  title="Modifier"
                >
                  <svg class="icon icon-sm" viewBox="0 0 24 24" style="margin: 0;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                
                <!-- Suppression -->
                <button
                  @click="handleDelete(product)"
                  class="btn btn-danger btn-sm"
                  title="Retirer du stock"
                >
                  <svg class="icon icon-sm" viewBox="0 0 24 24" style="margin: 0;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- MODAL : Création / Modification d'un produit -->
    <div v-if="showFormModal" class="modal-overlay">
      <div class="glass-card modal-container">
        <div class="modal-header">
          <h3>{{ isEditing ? 'Modifier le Produit' : 'Ajouter un Produit' }}</h3>
          <button @click="closeFormModal" class="modal-close">&times;</button>
        </div>
        
        <form @submit.prevent="saveProduct">
          <!-- Nom du produit -->
          <div class="form-group">
            <label for="p-nom" class="form-label">Nom du produit / Aliment</label>
            <input
              id="p-nom"
              v-model="form.nom"
              type="text"
              class="form-input"
              placeholder="Ex: Yaourt Bio"
              required
            />
          </div>

          <!-- Magasin d'accueil -->
          <div class="form-group">
            <label for="p-warehouse" class="form-label">Magasin de stockage</label>
            <select id="p-warehouse" v-model="form.warehouse" class="form-input" required>
              <option value="" disabled>Sélectionnez un magasin</option>
              <option
                v-for="w in store.state.warehouses"
                :key="w.id"
                :value="w.id"
              >
                {{ w.nom }} (Localisation: {{ w.localisation }})
              </option>
            </select>
          </div>

          <!-- Quantité initiale -->
          <div class="form-group">
            <label for="p-quantite" class="form-label">Quantité en stock</label>
            <input
              id="p-quantite"
              v-model.number="form.quantite"
              type="number"
              min="0"
              class="form-input"
              placeholder="Ex: 50"
              required
            />
          </div>

          <!-- Date d'expiration -->
          <div class="form-group">
            <label for="p-date" class="form-label">Date limite d'expiration</label>
            <input
              id="p-date"
              v-model="form.date_expiration"
              type="date"
              class="form-input"
              required
            />
          </div>

          <!-- État du stock -->
          <div class="form-group">
            <label for="p-etat" class="form-label">État du stock</label>
            <select id="p-etat" v-model="form.etat" class="form-input" required>
              <option value="disponible">Disponible</option>
              <option value="reserve">Réservé</option>
              <option value="perime">Périmé</option>
            </select>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeFormModal" class="btn btn-secondary btn-sm">
              Annuler
            </button>
            <button type="submit" class="btn btn-primary btn-sm">
              {{ isEditing ? 'Mettre à jour' : 'Ajouter au stock' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL : Transfert d'un produit (Changement de magasin) -->
    <div v-if="showMoveModal" class="modal-overlay">
      <div class="glass-card modal-container">
        <div class="modal-header">
          <h3>
            <svg class="icon icon-lg" viewBox="0 0 24 24" style="color: var(--accent-primary); margin-right: 0.5rem;"><polyline points="22 2 11 13"></polyline><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            Transférer le produit
          </h3>
          <button @click="showMoveModal = false" class="modal-close">&times;</button>
        </div>
        
        <div v-if="movingProduct" style="margin-bottom: 1.5rem;">
          <p>Transférer le produit <strong>{{ movingProduct.nom }}</strong> (Actuellement à : <em>{{ getWarehouseName(movingProduct.warehouse) }}</em>)</p>
        </div>

        <form @submit.prevent="saveMove">
          <div class="form-group">
            <label for="move-dest" class="form-label">Magasin de destination cible</label>
            <select id="move-dest" v-model="targetWarehouseId" class="form-input" required>
              <option value="" disabled>Sélectionnez le magasin destinataire</option>
              <option
                v-for="w in availableDestinations"
                :key="w.id"
                :value="w.id"
              >
                {{ w.nom }} ({{ w.localisation }})
              </option>
            </select>
            <p v-if="availableDestinations.length === 0" style="color: var(--state-perime); font-size: 0.85rem; margin-top: 0.5rem;">
              Aucun autre magasin n'est disponible pour le transfert.
            </p>
          </div>

          <div class="modal-footer">
            <button type="button" @click="showMoveModal = false" class="btn btn-secondary btn-sm">
              Annuler
            </button>
            <button type="submit" class="btn btn-primary btn-sm" :disabled="!targetWarehouseId">
              Confirmer le transfert
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL : Confirmation de Suppression de Produit -->
    <div v-if="deleteConfirmOpen" class="modal-overlay">
      <div class="glass-card modal-container" style="border-top: 5px solid var(--state-perime);">
        <div class="modal-header">
          <h3>Confirmation de Retrait</h3>
          <button @click="closeDeleteModal" class="modal-close">&times;</button>
        </div>
        
        <div style="padding: 1.5rem 0; text-align: left;">
          <p style="font-size: 1.05rem; font-weight: 500;">
            Voulez-vous vraiment retirer le produit 
            <strong style="color: var(--state-perime);">"{{ selectedProductForDelete?.nom }}"</strong> de l'inventaire ?
          </p>
          <p style="margin-top: 0.75rem; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.4;">
            Cette action retirera définitivement l'article et ses quantités physiques associées de la base de données.
          </p>
        </div>

        <div class="modal-footer">
          <button @click="closeDeleteModal" class="btn btn-secondary btn-sm">Annuler</button>
          <button @click="confirmDeleteProduct" class="btn btn-danger btn-sm">Retirer du stock</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { store } from '../store';

// États pour les filtres et recherches
const searchQuery = ref('');
const filterWarehouse = ref('');
const filterEtat = ref('');

// États pour les modaux
const showFormModal = ref(false);
const showMoveModal = ref(false);
const isEditing = ref(false);
const editingId = ref(null);
const movingProduct = ref(null);
const targetWarehouseId = ref('');

// Modal de confirmation de suppression de produit
const deleteConfirmOpen = ref(false);
const selectedProductForDelete = ref(null);

// Modèle de données pour le formulaire
const form = reactive({
  nom: '',
  warehouse: '',
  quantite: 0,
  date_expiration: '',
  etat: 'disponible',
});

/**
 * Traduit les valeurs d'état techniques pour l'affichage en français.
 * @param {string} etat État technique.
 * @returns {string} État lisible en français.
 */
function translateEtat(etat) {
  switch (etat) {
    case 'disponible': return 'Disponible';
    case 'reserve': return 'Réservé';
    case 'perime': return 'Périmé';
    default: return etat;
  }
}

/**
 * Résout le nom du magasin à partir de son ID.
 * @param {number} warehouseId ID du magasin.
 * @returns {string} Nom du magasin.
 */
function getWarehouseName(warehouseId) {
  const warehouse = store.state.warehouses.find(w => w.id === warehouseId);
  return warehouse ? warehouse.nom : `Inconnu (ID: ${warehouseId})`;
}

/**
 * Formate une date ISO en format lisible localisé.
 * @param {string} dateString Chaîne de date.
 * @returns {string} Date au format DD/MM/YYYY.
 */
function formatDate(dateString) {
  if (!dateString) return '-';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

// Liste de tous les magasins SAUF celui où le produit se trouve déjà
const availableDestinations = computed(() => {
  if (!movingProduct.value) return [];
  return store.state.warehouses.filter(w => w.id !== movingProduct.value.warehouse);
});

// Filtrage en cascade dynamique des produits selon la recherche et les listes déroulantes
const filteredProducts = computed(() => {
  return store.state.products.filter(product => {
    // 1. Filtrage par recherche de nom (insensible à la casse)
    const matchesSearch = product.nom.toLowerCase().includes(searchQuery.value.toLowerCase());
    
    // 2. Filtrage par magasin
    const matchesWarehouse = !filterWarehouse.value || product.warehouse === parseInt(filterWarehouse.value);
    
    // 3. Filtrage par état
    const matchesEtat = !filterEtat.value || product.etat === filterEtat.value;
    
    return matchesSearch && matchesWarehouse && matchesEtat;
  });
});

/* --- Actions de formulaire et de CRUD --- */

function openCreateModal() {
  isEditing.value = false;
  editingId.value = null;
  form.nom = '';
  form.warehouse = store.state.warehouses.length > 0 ? store.state.warehouses[0].id : '';
  form.quantite = 1;
  form.date_expiration = new Date().toISOString().split('T')[0]; // Date du jour par défaut
  form.etat = 'disponible';
  showFormModal.value = true;
}

function openEditModal(product) {
  isEditing.value = true;
  editingId.value = product.id;
  form.nom = product.nom;
  form.warehouse = product.warehouse;
  form.quantite = product.quantite;
  form.date_expiration = product.date_expiration;
  form.etat = product.etat;
  showFormModal.value = true;
}

function closeFormModal() {
  showFormModal.value = false;
}

/**
 * Crée ou met à jour le produit via le store global.
 */
async function saveProduct() {
  try {
    const payload = {
      nom: form.nom,
      warehouse: parseInt(form.warehouse),
      quantite: parseInt(form.quantite),
      date_expiration: form.date_expiration,
      etat: form.etat,
    };

    if (isEditing.value) {
      await store.updateProduct(editingId.value, payload);
    } else {
      await store.createProduct(payload);
    }
    closeFormModal();
  } catch (err) {
    // L'erreur est notifiée automatiquement par le store
  }
}

/**
 * Supprime un produit après confirmation.
 */
/**
 * Gère le déclenchement du modal de confirmation de suppression d'un produit.
 */
function handleDelete(product) {
  selectedProductForDelete.value = product;
  deleteConfirmOpen.value = true;
}

/**
 * Ferme le modal de confirmation de suppression de produit.
 */
function closeDeleteModal() {
  deleteConfirmOpen.value = false;
  selectedProductForDelete.value = null;
}

/**
 * Confirme et exécute la suppression du produit sélectionné.
 */
async function confirmDeleteProduct() {
  if (selectedProductForDelete.value) {
    try {
      await store.deleteProduct(selectedProductForDelete.value.id);
    } catch (err) {
      // Géré par le store
    } finally {
      closeDeleteModal();
    }
  }
}

/**
 * Simule la vente d'une unité de produit.
 */
async function handleSell(product) {
  try {
    await store.sellProduct(product.id);
  } catch (err) {
    // Géré par le store
  }
}

/* --- Transfert de produit --- */

function openMoveModal(product) {
  movingProduct.value = product;
  targetWarehouseId.value = '';
  showMoveModal.value = true;
}

/**
 * Lance le transfert du produit dans le nouveau magasin.
 */
async function saveMove() {
  if (!movingProduct.value || !targetWarehouseId.value) return;
  try {
    await store.moveProduct(movingProduct.value.id, parseInt(targetWarehouseId.value));
    showMoveModal.value = false;
  } catch (err) {
    // Géré par le store
  }
}
</script>

<style scoped>
/* Styles spécifiques pour le tableau et badges produits */
</style>
