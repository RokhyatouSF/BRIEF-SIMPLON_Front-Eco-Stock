<template>
  <div class="app-container">
    <!-- Transition fluide entre la connexion et le tableau de bord -->
    <transition name="fade" mode="out-in">
      <!-- Si l'utilisateur n'est pas connecté, afficher la vue de connexion -->
      <LoginView v-if="!store.state.user" />
      
      <!-- Sinon, afficher le tableau de bord principal -->
      <DashboardView v-else />
    </transition>

    <!-- Conteneur global de notifications (Toasts) en bas à droite -->
    <div class="notification-container">
      <div
        v-for="toast in store.state.notifications"
        :key="toast.id"
        :class="['notification-toast', `toast-${toast.type}`]"
      >
        <!-- Icône selon le type de toast (SVG sans émojis) -->
        <span class="toast-icon">
          <!-- Icône Succès (Cercle avec coche) -->
          <svg v-if="toast.type === 'success'" class="icon" style="color: var(--state-disponible);" viewBox="0 0 24 24">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <!-- Icône Erreur (Cercle avec croix) -->
          <svg v-else-if="toast.type === 'error'" class="icon" style="color: var(--state-perime);" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
          <!-- Icône Info (Cercle avec point d'information) -->
          <svg v-else class="icon" style="color: var(--accent-primary);" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
        </span>
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { store } from './store';
import LoginView from './components/LoginView.vue';
import DashboardView from './components/DashboardView.vue';

// Au montage de l'application
onMounted(() => {
  // Si l'utilisateur est déjà connecté localement (jeton présent)
  if (store.state.user) {
    // Charger immédiatement ses données (produits et entrepôts) depuis le serveur
    store.loadData();
  }
});
</script>

<style>
/* Les styles globaux sont chargés depuis style.css importé dans main.js */
</style>
