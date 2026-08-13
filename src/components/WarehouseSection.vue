<template>
  <div>
    <!-- En-tête de section avec bouton d'ajout -->
    <div class="section-header">
      <h3>Magasins de Stockage</h3>
      <button @click="openCreateModal" class="btn btn-primary btn-sm">
        <svg class="icon icon-sm" viewBox="0 0 24 24" style="stroke: var(--text-dark);"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nouveau Magasin
      </button>
    </div>

    <!-- Message si aucun magasin n'existe -->
    <div v-if="store.state.warehouses.length === 0" class="glass-card" style="text-align: center; padding: 3rem;">
      <p style="color: var(--text-muted);">Aucun magasin configuré pour le moment. Cliquez sur "Nouveau Magasin" pour commencer.</p>
    </div>

    <!-- Grille des cartes de magasin -->
    <div v-else class="warehouses-grid">
      <div
        v-for="warehouse in store.state.warehouses"
        :key="warehouse.id"
        class="glass-card warehouse-card"
      >
        <!-- Détails du magasin -->
        <div class="warehouse-info">
          <h4 class="warehouse-title">{{ warehouse.nom }}</h4>
          <div class="warehouse-meta">
            <span>
              <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              {{ warehouse.localisation }}
            </span>
          </div>
          
          <!-- Barre de progression de la capacité occupée -->
          <div class="progress-container">
            <div class="progress-labels">
              <span>Capacité occupée</span>
              <span>{{ getOccupiedCapacity(warehouse.id) }} / {{ warehouse.capacite }} units ({{ getPercentage(warehouse) }}%)</span>
            </div>
            <div class="progress-bar-bg">
              <div
                class="progress-bar-fill"
                :class="{
                  critical: getPercentage(warehouse) >= 80,
                  full: getPercentage(warehouse) >= 100
                }"
                :style="{
                  width: `${getPercentage(warehouse)}%`
                }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Actions de la carte magasin -->
        <div class="warehouse-actions">
          <!-- Bouton d'audit -->
          <button @click="handleAudit(warehouse.id)" class="btn btn-secondary btn-sm" style="flex: 1;">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
            Auditer
          </button>
          
          <!-- Bouton de modification -->
          <button @click="openEditModal(warehouse)" class="btn btn-secondary btn-sm" style="flex: 1;">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            Modifier
          </button>
          
          <!-- Bouton de suppression -->
          <button @click="handleDelete(warehouse)" class="btn btn-danger btn-sm" title="Supprimer le magasin">
            <svg class="icon icon-sm" viewBox="0 0 24 24" style="margin: 0;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL : Création / Modification d'un magasin -->
    <div v-if="showFormModal" class="modal-overlay">
      <div class="glass-card modal-container">
        <div class="modal-header">
          <h3>{{ isEditing ? 'Modifier le Magasin' : 'Ajouter un Magasin' }}</h3>
          <button @click="closeFormModal" class="modal-close">&times;</button>
        </div>
        
        <form @submit.prevent="saveWarehouse">
          <!-- Nom du magasin -->
          <div class="form-group">
            <label for="w-nom" class="form-label">Nom du magasin</label>
            <input
              id="w-nom"
              v-model="form.nom"
              type="text"
              class="form-input"
              placeholder="Ex: Magasin Nord"
              required
            />
          </div>

          <!-- Localisation -->
          <div class="form-group">
            <label for="w-localisation" class="form-label">Localisation / Adresse</label>
            <input
              id="w-localisation"
              v-model="form.localisation"
              type="text"
              class="form-input"
              placeholder="Ex: Paris 75010"
              required
            />
          </div>

          <!-- Capacité maximale -->
          <div class="form-group">
            <label for="w-capacite" class="form-label">Capacité physique maximale (unités)</label>
            <input
              id="w-capacite"
              v-model.number="form.capacite"
              type="number"
              min="1"
              class="form-input"
              placeholder="Ex: 500"
              required
            />
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeFormModal" class="btn btn-secondary btn-sm">
              Annuler
            </button>
            <button type="submit" class="btn btn-primary btn-sm">
              {{ isEditing ? 'Mettre à jour' : 'Créer le magasin' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL : Affichage de l'Audit détaillé -->
    <div v-if="showAuditModal" class="modal-overlay">
      <div class="glass-card modal-container" style="max-width: 600px;">
        <div class="modal-header">
          <h3>
            <svg class="icon icon-lg" viewBox="0 0 24 24" style="color: var(--accent-primary); margin-right: 0.5rem;"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
            Rapport d'Audit
          </h3>
          <button @click="showAuditModal = false" class="modal-close">&times;</button>
        </div>
        
        <div v-if="auditData" style="display: flex; flex-direction: column; gap: 1rem;">
          <p><strong>Magasin :</strong> {{ auditData.magasin_nom }} (ID: {{ auditData.magasin_id }})</p>
          <hr style="border: 0; border-top: 1px solid var(--card-border);" />
          
          
          
          <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
            <span style="color: var(--text-muted);">Somme totale des quantités en stock :</span>
            <span style="font-weight: 600; color: var(--accent-mint);">{{ auditData.quantite_totale }} unités</span>
          </div>

          <!-- Détails des produits en stock -->
          <div style="margin-top: 1rem;">
            <h4 style="margin-bottom: 0.75rem; font-size: 1rem; color: var(--text-primary);">Contenu du Magasin :</h4>
            <div v-if="!auditData.produits || auditData.produits.length === 0" style="text-align: center; padding: 1.5rem; color: var(--text-muted);">
              Aucun produit stocké dans ce magasin.
            </div>
            <div v-else style="max-height: 250px; overflow-y: auto; border: 1px solid var(--card-border); border-radius: var(--radius-md); box-shadow: none;">
              <table class="data-table" style="width: 100%; margin-bottom: 0; font-size: 0.9rem;">
                <thead>
                  <tr style="position: sticky; top: 0; background: #ffffff; z-index: 1;">
                    <th style="padding: 0.5rem 0.75rem; text-align: left;">Produit</th>
                    <th style="padding: 0.5rem 0.75rem; text-align: left;">Date d'expiration</th>
                    <th style="padding: 0.5rem 0.75rem; text-align: left;">Quantité</th>
                    <th style="padding: 0.5rem 0.75rem; text-align: left;">État</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="product in auditData.produits" :key="product.id">
                    <td style="padding: 0.5rem 0.75rem; font-weight: 600;">{{ product.nom }}</td>
                    <td style="padding: 0.5rem 0.75rem;" class="tech-data">{{ formatDate(product.date_expiration) }}</td>
                    <td style="padding: 0.5rem 0.75rem;" class="tech-data">{{ product.quantite }}</td>
                    <td style="padding: 0.5rem 0.75rem;">
                      <span :class="['badge', `badge-${product.etat}`]" style="font-size: 0.75rem; padding: 0.15rem 0.4rem;">
                        {{ translateEtat(product.etat) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <p style="font-size: 0.85rem; color: var(--text-muted); font-style: italic; margin-top: 1rem; text-align: center;">
            Données d'audit calculées en temps réel par le serveur.
          </p>
        </div>
        <div v-else style="text-align: center; padding: 2rem;">
          <p>Chargement du rapport d'audit...</p>
        </div>

        <div class="modal-footer">
          <button @click="showAuditModal = false" class="btn btn-primary btn-sm">
            Fermer le rapport
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL : Confirmation de Suppression de Magasin -->
    <div v-if="deleteConfirmOpen" class="modal-overlay">
      <div class="glass-card modal-container" style="border-top: 5px solid var(--state-perime);">
        <div class="modal-header">
          <h3>Confirmation de la Suppression</h3>
          <button @click="closeDeleteModal" class="modal-close">&times;</button>
        </div>
        
        <div style="padding: 1.5rem 0; text-align: left;">
          <p style="font-size: 1.05rem; font-weight: 500;">
            Êtes-vous sûr de vouloir supprimer le magasin 
            <strong style="color: var(--state-perime);">"{{ selectedWarehouseForDelete?.nom }}"</strong> ?
          </p>
          <p style="margin-top: 0.75rem; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.4;">
            Cette action est définitive. Les produits associés seront détachés ou devront être réassignés.
          </p>
        </div>

        <div class="modal-footer">
          <button @click="closeDeleteModal" class="btn btn-secondary btn-sm">Annuler</button>
          <button @click="confirmDeleteWarehouse" class="btn btn-danger btn-sm">Supprimer le magasin</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { store } from '../store';
import { auditWarehouse } from '../services/api';

// États pour les modaux
const showFormModal = ref(false);
const showAuditModal = ref(false);
const isEditing = ref(false);
const editingId = ref(null);
const auditData = ref(null);

// Modal de confirmation de suppression
const deleteConfirmOpen = ref(false);
const selectedWarehouseForDelete = ref(null);

// Modèle de données pour le formulaire
const form = reactive({
  nom: '',
  localisation: '',
  capacite: 100,
});

/**
 * Calcule dynamiquement le stock total actuel stocké dans un magasin.
 * @param {number} warehouseId ID du magasin.
 * @returns {number} Somme des quantités des produits.
 */
function getOccupiedCapacity(warehouseId) {
  return store.state.products
    .filter(p => p.warehouse === warehouseId)
    .reduce((sum, p) => sum + p.quantite, 0);
}

/**
 * Calcule le pourcentage de remplissage d'un magasin.
 * @param {Object} warehouse Magasin concerné.
 * @returns {number} Pourcentage entre 0 et 100.
 */
function getPercentage(warehouse) {
  if (!warehouse.capacite) return 0;
  const occupied = getOccupiedCapacity(warehouse.id);
  const percent = Math.round((occupied / warehouse.capacite) * 100);
  return Math.min(percent, 100);
}

/* --- Fonctions du formulaire --- */

function openCreateModal() {
  isEditing.value = false;
  editingId.value = null;
  form.nom = '';
  form.localisation = '';
  form.capacite = 100;
  showFormModal.value = true;
}

function openEditModal(warehouse) {
  isEditing.value = true;
  editingId.value = warehouse.id;
  form.nom = warehouse.nom;
  form.localisation = warehouse.localisation;
  form.capacite = warehouse.capacite;
  showFormModal.value = true;
}

function closeFormModal() {
  showFormModal.value = false;
}

/**
 * Enregistre (crée ou met à jour) un magasin via les actions du store.
 */
async function saveWarehouse() {
  try {
    const payload = {
      nom: form.nom,
      localisation: form.localisation,
      capacite: parseInt(form.capacite),
    };

    if (isEditing.value) {
      await store.updateWarehouse(editingId.value, payload);
    } else {
      await store.createWarehouse(payload);
    }
    closeFormModal();
  } catch (err) {
    // L'erreur est déjà notifiée par le store
  }
}

/**
 * Gère la suppression d'un magasin après validation de l'utilisateur.
 */
/**
 * Gère le déclenchement du modal de confirmation de suppression d'un magasin.
 */
function handleDelete(warehouse) {
  selectedWarehouseForDelete.value = warehouse;
  deleteConfirmOpen.value = true;
}

/**
 * Ferme le modal de confirmation de suppression de magasin.
 */
function closeDeleteModal() {
  deleteConfirmOpen.value = false;
  selectedWarehouseForDelete.value = null;
}

/**
 * Confirme et exécute la suppression du magasin sélectionné.
 */
async function confirmDeleteWarehouse() {
  if (selectedWarehouseForDelete.value) {
    try {
      await store.deleteWarehouse(selectedWarehouseForDelete.value.id);
    } catch (err) {
      // L'erreur est gérée et affichée par le store
    } finally {
      closeDeleteModal();
    }
  }
}

/**
 * Lance l'audit en appelant l'API spécifique du backend et affiche les résultats.
 */
async function handleAudit(id) {
  auditData.value = null;
  showAuditModal.value = true;
  try {
    const data = await auditWarehouse(id);
    auditData.value = data;
  } catch (err) {
    showAuditModal.value = false;
    store.addNotification(err.message || 'Impossible de récupérer l\'audit.', 'error');
  }
}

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
 * Formate une date au format YYYY-MM-DD en format français DD/MM/YYYY.
 * @param {string} dateStr Date brute renvoyée par l'API.
 * @returns {string} Date formatée.
 */
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}
</script>

<style scoped>
/* Styles additionnels pour la section magasin */
</style>
