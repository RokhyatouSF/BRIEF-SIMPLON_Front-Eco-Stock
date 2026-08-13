<template>
  <!-- Disposition en deux colonnes : Sidebar et Zone de Contenu -->
  <div class="app-layout">
    <!-- BARRE LATÉRALE (SIDEBAR) : Style industriel Marine & Jaune Sécurité -->
    <aside class="sidebar">
      <!-- Identité de l'application -->
      <div class="sidebar-brand">
        <svg class="icon icon-lg" viewBox="0 0 24 24">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
        <span>Eco-Stock</span>
      </div>
      
      <!-- Fiche Profil de l'utilisateur connecté -->
      <div class="sidebar-user">
        <svg class="icon" viewBox="0 0 24 24">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <div class="user-details">
          <span class="user-role">Opérateur</span>
          <span class="user-name-text">{{ store.state.user }}</span>
        </div>
      </div>

      <!-- Menu de navigation vertical (Fiches d'onglets) -->
      <nav class="sidebar-nav">
        <!-- Bouton Magasins -->
        <button
          @click="activeTab = 'warehouses'"
          :class="['nav-item', { active: activeTab === 'warehouses' }]"
        >
          <svg class="icon" viewBox="0 0 24 24">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Magasins</span>
        </button>

        <!-- Bouton Produits -->
        <button
          @click="activeTab = 'products'"
          :class="['nav-item', { active: activeTab === 'products' }]"
        >
          <svg class="icon" viewBox="0 0 24 24">
            <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline>
            <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
          </svg>
          <span>Produits</span>
        </button>
      </nav>

      <!-- Bouton de déconnexion ancré en bas de la barre latérale -->
      <button @click="store.logout" class="btn-logout-sidebar">
        <svg class="icon" viewBox="0 0 24 24">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        <span>Se déconnecter</span>
      </button>
    </aside>

    <!-- ZONE DE CONTENU PRINCIPAL (Blanche avec détails de sécurité jaunes) -->
    <main class="content-area">
      <!-- En-tête de contenu avec titre et indicateurs clés rapides -->
      <header class="content-header">
        <div class="header-title">
          <h1>{{ activeTab === 'warehouses' ? 'Gestion des Magasins' : 'Inventaire des Produits' }}</h1>
          <p class="breadcrumb">Eco-Stock / {{ activeTab === 'warehouses' ? 'Magasins' : 'Produits' }}</p>
        </div>

        <!-- Indicateurs logistiques rapides (metrics) -->
        <div class="quick-metrics">
          <div class="metric-item">
            <span class="metric-val tech-data">{{ store.state.warehouses.length }}</span>
            <span class="metric-lbl">Magasins</span>
          </div>
          <div class="metric-item">
            <span class="metric-val tech-data">{{ store.state.products.length }}</span>
            <span class="metric-lbl">Produits</span>
          </div>
          <div class="metric-item">
            <span class="metric-val tech-data">{{ totalQuantity }}</span>
            <span class="metric-lbl">Total Stock</span>
          </div>
          <div class="metric-item warning-metric" v-if="expiredCount > 0">
            <span class="metric-val tech-data">{{ expiredCount }}</span>
            <span class="metric-lbl">Périmés</span>
          </div>
        </div>
      </header>

      <!-- Contenu actif selon l'onglet -->
      <div v-if="store.state.loading && store.state.warehouses.length === 0" style="text-align: center; margin: 4rem 0;">
        <p style="color: var(--accent-yellow-hover); font-weight: 700;">Chargement des données logistiques...</p>
      </div>
      <div v-else class="tab-content">
        <transition name="fade" mode="out-in">
          <WarehouseSection v-if="activeTab === 'warehouses'" />
          <ProductSection v-else />
        </transition>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { store } from '../store';
import WarehouseSection from './WarehouseSection.vue';
import ProductSection from './ProductSection.vue';

// Onglet actif par défaut
const activeTab = ref('warehouses');

// Quantité physique totale en stock
const totalQuantity = computed(() => {
  return store.state.products.reduce((acc, p) => acc + p.quantite, 0);
});

// Nombre de produits périmés
const expiredCount = computed(() => {
  return store.state.products.filter(p => p.etat === 'perime').length;
});
</script>

<style scoped>
/* Les styles spécifiques de disposition du cockpit sont intégrés globalement dans style.css */
</style>
