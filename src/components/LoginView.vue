<template>
  <div class="auth-layout login-page-bg">
    <div class="glass-card login-box">
      <div class="login-brand">
        <svg class="login-logo-svg" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
          <path d="M12 8.5l3.5 2-3.5 2-3.5-2z"/>
          <path d="M8.5 10.5v3l3.5 2v-3"/>
          <path d="M15.5 10.5v3l-3.5 2v-3"/>
        </svg>
        <div class="login-brand-text">
          <div class="brand-title">ECO STOCK</div>
          <div class="brand-subtitle">ACCÈS SÉCURISÉ</div>
        </div>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <input
            id="username"
            v-model="username"
            type="text"
            class="form-input login-input"
            placeholder="Nom d'utilisateur"
            required
            :disabled="loading"
            autocomplete="username"
          />
        </div>

        <div class="input-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          <input
            id="password"
            v-model="password"
            type="password"
            class="form-input login-input"
            placeholder="Mot de passe"
            required
            :disabled="loading"
            autocomplete="current-password"
          />
        </div>

        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <div style="margin-top: 1.5rem;">
          <button type="submit" class="btn btn-login-submit" :disabled="loading">
            <span v-if="loading">Connexion en cours...</span>
            <span v-else>SE CONNECTER</span>
          </button>
        </div>

        <div class="login-options">
          <label class="checkbox-label">
            <input type="checkbox" v-model="rememberMe" />
            <span class="checkbox-custom"></span>
            Rester connecté
          </label>
        </div>

        <div class="forgot-password-container">
          <a href="#" class="forgot-password-link">Mot de passe oublié?</a>
        </div>
      </form>
    </div>

    <div class="login-promo-container">
      <div class="promo-badge">L'AVENIR DE LA LOGISTIQUE</div>
      <h2 class="promo-title">La clarté au cœur de vos flux, la précision au service du Sénégal.</h2>
      <p class="promo-description">
        Eco-Stock harmonise la rigueur de la gestion industrielle et l'exigence de la préservation des ressources.
        Suivez, transférez et auditez vos stocks avec une clarté absolue,
        pour dessiner les contours d'une supply-chain responsable, agile et performante.
      </p>
      
      <div class="promo-quote">
        <svg class="icon icon-quote" viewBox="0 0 24 24" fill="currentColor">
          <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.987z"/>
        </svg>
        <span>Optimiser le présent, préserver le futur.</span>
      </div>
      <div class="promo-watermark">ECO-STOCK SÉNÉGAL</div>
      <div class="promo-decorations"></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { store } from '../store';

// États locaux réactifs pour les champs et le statut
const username = ref('');
const password = ref('');
const rememberMe = ref(false);
const error = ref('');
const loading = ref(false);

/**
 * Gère la soumission du formulaire de connexion.
 */
async function handleSubmit() {
  error.value = '';
  loading.value = true;
  
  try {
    // Appelle l'action globale de connexion du store
    await store.login(username.value, password.value);
  } catch (err) {
    // En cas d'erreur, affiche le message détaillé
    error.value = err.message || 'Une erreur inattendue est survenue lors de l\'authentification.';
  } finally {
    // Réinitialise l'état de chargement
    loading.value = false;
  }
}
</script>

<style scoped>
/* --- Page Background with Warehouse Image --- */
.login-page-bg {
  background-image: linear-gradient(135deg, rgba(11, 21, 36, 0.45) 0%, rgba(11, 21, 36, 0.25) 100%), url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=2070') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  justify-content: flex-start !important; /* Align to left */
  padding-left: 0 !important; /* No padding on the left */
  align-items: stretch !important; /* Stretch container to full height */
  height: 100vh !important;
  width: 100vw !important;
  overflow: hidden !important;
  display: flex !important;
  position: relative;
}

/* --- Full-height Split-Screen Login Box --- */
.login-box {
  width: 100%;
  max-width: 480px; /* Slightly wider for better text flow */
  height: 100vh !important; /* Full page height */
  background: rgba(255, 255, 255, 0.15) !important; /* More transparent glass */
  backdrop-filter: blur(40px) saturate(150%) !important;
  -webkit-backdrop-filter: blur(40px) saturate(150%) !important;
  border: none !important;
  border-right: 1px solid rgba(255, 255, 255, 0.25) !important;
  box-shadow: none !important;
  border-radius: 0 40px 40px 0 !important; /* Rounded corners on right edge only */
  padding: 6rem 4rem !important;
  color: #111827 !important; /* High-contrast dark text */
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  transform: none !important;
  margin: 0 !important;
  position: relative;
  z-index: 3;
}

/* --- Brand Logo and Titles --- */
.login-brand {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 4rem;
  justify-content: flex-start;
}

.login-logo-svg {
  width: 64px;
  width: 54px;
  height: 54px;
  stroke: #111827;
  stroke-width: 2;
  fill: none;
}

.login-brand-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.brand-title {
  font-size: 1.9rem;
  font-weight: 900;
  letter-spacing: 0.05em;
  color: #111827;
  line-height: 1.1;
}

.brand-subtitle {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #111827;
  opacity: 0.9;
  margin-top: 0.25rem;
}

/* --- Conteneurs d'Inputs avec Icônes Internes --- */
.input-wrapper {
  position: relative;
  margin-bottom: 1.5rem;
}

.input-icon {
  position: absolute;
  left: 1.15rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.2rem;
  height: 1.2rem;
  stroke: #1f2937;
  stroke-width: 2;
  pointer-events: none;
}

.login-input {
  padding-left: 3.25rem !important; /* Place pour l'icône */
  background-color: rgba(255, 255, 255, 0.65) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #111827 !important;
  font-weight: 600 !important;
  font-size: 0.95rem !important;
  border-radius: 8px !important;
  height: 3rem !important;
}

.login-input::placeholder {
  color: rgba(31, 41, 55, 0.6);
  font-weight: 500;
}

.login-input:focus {
  background-color: rgba(255, 255, 255, 0.85) !important;
  border-color: var(--accent-yellow) !important; /* Jaune de sécurité */
  box-shadow: none !important;
}

/* --- Bouton SE CONNECTER --- */
.btn-login-submit {
  width: 100%;
  padding: 0.95rem !important;
  background-color: #f3f4f6 !important; /* Couleur blanche/gris clair solide */
  color: #111827 !important;
  font-weight: 700 !important;
  font-size: 0.95rem !important;
  letter-spacing: 0.08em;
  border-radius: 8px !important;
  border: none !important;
  box-shadow: none !important;
  transition: all 0.2s ease-in-out;
  height: 3.2rem !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-login-submit:hover {
  background-color: #ffffff !important;
  transform: translateY(-1px);
  box-shadow: none !important;
}

/* --- Options et Liens Additionnels --- */
.login-options {
  margin-top: 1.25rem;
  display: flex;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
  cursor: pointer;
  user-select: none;
}

/* Style de checkbox standard propre */
.checkbox-label input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--accent-primary);
  cursor: pointer;
}

.forgot-password-container {
  text-align: center;
  margin-top: 2rem;
}

.forgot-password-link {
  color: #111827;
  text-decoration: underline;
  font-size: 0.85rem;
  font-weight: 600;
  opacity: 0.95;
  transition: opacity 0.2s;
}

.forgot-password-link:hover {
  opacity: 1;
  color: var(--accent-light);
}

.error-message {
  color: #b91c1c;
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 1rem;
  padding: 0.6rem 0.8rem;
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 6px;
  text-align: center;
}

/* --- Zone promotionnelle de droite --- */
.login-promo-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 4rem 6rem;
  color: #ffffff;
  flex: 1;
  text-align: left;
  z-index: 2;
  font-family: var(--font-sans) !important;
}

.promo-badge {
  background: rgba(245, 158, 11, 0.18);
  border: 1px solid var(--accent-yellow);
  color: var(--accent-yellow);
  padding: 0.45rem 1rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  width: fit-content;
  margin-bottom: 1.5rem;
  text-transform: uppercase;
  font-family: var(--font-sans) !important;
}

.promo-title {
  font-size: 3rem;
  font-weight: 900;
  line-height: 1.15;
  margin-bottom: 1.5rem;
  color: #ffffff;
  text-shadow: none;
  font-family: var(--font-sans) !important;
}

.promo-description {
  font-size: 1.15rem;
  color: rgba(255, 255, 255, 0.88);
  max-width: 620px;
  line-height: 1.6;
  margin-bottom: 3rem;
  text-shadow: none;
  font-family: var(--font-sans) !important;
}

.promo-quote {
  display: flex;
  align-items: center;
  gap: 1.15rem;
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--accent-yellow);
  margin-top: 1rem;
  background: rgba(11, 21, 36, 0.45);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  padding: 0.95rem 1.65rem;
  border-radius: 8px;
  border-left: 3px solid var(--accent-yellow);
  width: fit-content;
  box-shadow: none;
}

.icon-quote {
  width: 1.4rem;
  height: 1.4rem;
  opacity: 0.95;
  flex-shrink: 0;
}

/* --- Adaptabilité mobile --- */
@media (max-width: 992px) {
  .login-promo-container {
    display: none !important; /* Cacher le panneau texte de droite sur tablette et mobile */
  }
}

/* --- Adaptabilité mobile --- */
@media (max-width: 768px) {
  .login-page-bg {
    justify-content: center !important;
    padding-left: 0 !important;
    padding: 1.5rem !important;
  }
}
</style>
