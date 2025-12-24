/**
 * DataBot - Authentication Module
 * Handles login, register, and session management
 */

const Auth = {
    // Current user data
    currentUser: null,

    /**
     * Initialize authentication
     */
    init() {
        this.checkSession();
        this.bindEvents();
        console.log('🔐 Auth module initialized');
    },

    /**
     * Check existing session
     */
    checkSession() {
        const session = DataStore.getSession();
        if (session) {
            const user = DataStore.getUser(session.id);
            if (user) {
                this.currentUser = user;
                this.updateUI(true);
                return true;
            }
        }
        this.updateUI(false);
        return false;
    },

    /**
     * Bind authentication events
     */
    bindEvents() {
        // Login Button
        document.getElementById('loginBtn')?.addEventListener('click', () => {
            this.showModal('loginModal');
        });

        // Register Button
        document.getElementById('registerBtn')?.addEventListener('click', () => {
            this.showModal('registerModal');
        });

        // Hero Register Button
        document.getElementById('heroRegisterBtn')?.addEventListener('click', () => {
            this.showModal('registerModal');
        });

        // Login Form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register Form
        document.getElementById('registerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Logout Button
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleLogout();
        });

        // Switch to Register
        document.getElementById('switchToRegister')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('loginModal');
            setTimeout(() => this.showModal('registerModal'), 200);
        });

        // Switch to Login
        document.getElementById('switchToLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('registerModal');
            setTimeout(() => this.showModal('loginModal'), 200);
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                const modalId = btn.dataset.close;
                this.hideModal(modalId);
            });
        });

        // Modal overlay close
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', () => {
                const modal = overlay.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // User menu dropdown
        document.getElementById('userMenuBtn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelector('.user-dropdown')?.classList.toggle('open');
        });

        // Close dropdown on outside click
        document.addEventListener('click', () => {
            document.querySelector('.user-dropdown')?.classList.remove('open');
        });
    },

    /**
     * Handle login
     */
    handleLogin() {
        const id = document.getElementById('loginId').value.trim();
        const password = document.getElementById('loginPassword').value;
        const errorEl = document.getElementById('loginError');

        try {
            const user = DataStore.authenticate(id, password);
            DataStore.setSession(user);
            this.currentUser = user;
            this.updateUI(true);
            this.hideModal('loginModal');
            document.getElementById('loginForm').reset();
            App.showToast('Connexion réussie !', 'success');
        } catch (error) {
            errorEl.textContent = error.message;
            errorEl.classList.add('show');
        }
    },

    /**
     * Handle register
     */
    handleRegister() {
        const username = document.getElementById('registerUsername').value.trim();
        const id = document.getElementById('registerId').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirm = document.getElementById('registerConfirm').value;
        const errorEl = document.getElementById('registerError');

        // Validation
        if (password !== confirm) {
            errorEl.textContent = 'Les mots de passe ne correspondent pas';
            errorEl.classList.add('show');
            return;
        }

        if (password.length < 6) {
            errorEl.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
            errorEl.classList.add('show');
            return;
        }

        if (id.length < 3) {
            errorEl.textContent = 'L\'identifiant doit contenir au moins 3 caractères';
            errorEl.classList.add('show');
            return;
        }

        try {
            const user = DataStore.createUser(id, username, password);
            DataStore.setSession(user);
            this.currentUser = user;
            this.updateUI(true);
            this.hideModal('registerModal');
            document.getElementById('registerForm').reset();
            App.showToast('Compte créé avec succès !', 'success');
        } catch (error) {
            errorEl.textContent = error.message;
            errorEl.classList.add('show');
        }
    },

    /**
     * Handle logout
     */
    handleLogout() {
        DataStore.clearSession();
        this.currentUser = null;
        this.updateUI(false);
        App.navigateTo('home');
        App.showToast('Déconnexion réussie', 'info');
    },

    /**
     * Update UI based on auth state
     */
    updateUI(isLoggedIn) {
        const navAuth = document.getElementById('navAuth');
        const navUser = document.getElementById('navUser');
        const userOnlyLinks = document.querySelectorAll('.user-only');
        const adminOnlyItems = document.querySelectorAll('.admin-only');

        if (isLoggedIn && this.currentUser) {
            // Show user menu, hide auth buttons
            navAuth.style.display = 'none';
            navUser.style.display = 'block';

            // Update user info
            document.getElementById('userAvatar').textContent = this.currentUser.username.charAt(0).toUpperCase();
            document.getElementById('userName').textContent = this.currentUser.username;

            // Show user-only links based on role
            const roleLevel = DataStore.ROLES[this.currentUser.role]?.level || 0;

            userOnlyLinks.forEach(link => {
                if (link.dataset.page === 'create') {
                    // Only show create button for Dev+
                    link.style.display = roleLevel >= DataStore.ROLES.dev.level ? 'flex' : 'none';
                } else {
                    link.style.display = 'flex';
                }
            });

            // Show admin panel for Super Admin only
            adminOnlyItems.forEach(item => {
                item.style.display = DataStore.isSuperAdmin(this.currentUser.id) ? 'flex' : 'none';
            });

        } else {
            // Show auth buttons, hide user menu
            navAuth.style.display = 'flex';
            navUser.style.display = 'none';

            // Hide user-only elements
            userOnlyLinks.forEach(link => {
                link.style.display = 'none';
            });
            adminOnlyItems.forEach(item => {
                item.style.display = 'none';
            });
        }
    },

    /**
     * Show modal
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            // Clear errors
            modal.querySelector('.form-error')?.classList.remove('show');
        }
    },

    /**
     * Hide modal
     */
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    },

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    },

    /**
     * Check if logged in
     */
    isLoggedIn() {
        return this.currentUser !== null;
    },

    /**
     * Check if user is Super Admin
     */
    isSuperAdmin() {
        return this.currentUser && DataStore.isSuperAdmin(this.currentUser.id);
    },

    /**
     * Get user's role level
     */
    getRoleLevel() {
        if (!this.currentUser) return 0;
        return DataStore.ROLES[this.currentUser.role]?.level || 0;
    },

    /**
     * Check if can create posts
     */
    canCreatePosts() {
        return this.getRoleLevel() >= DataStore.ROLES.dev.level;
    },

    /**
     * Check if can moderate
     */
    canModerate() {
        return this.getRoleLevel() >= DataStore.ROLES.moderator.level;
    }
};
