/**
 * DataBot - Main Application Module
 * Central controller for navigation and initialization
 */

const App = {
    currentPage: 'home',

    /**
     * Initialize application
     */
    init() {
        console.log('🚀 DataBot initializing...');

        // Initialize modules
        Auth.init();
        Posts.init();
        Admin.init();

        // Bind navigation
        this.bindNavigation();

        // Load initial data
        this.loadInitialData();

        // Apply syntax highlighting
        this.initHighlighting();

        console.log('✅ DataBot ready!');
    },

    /**
     * Bind navigation events
     */
    bindNavigation() {
        // Nav links
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.navigateTo(page);

                // Close dropdown if open
                document.querySelector('.user-dropdown')?.classList.remove('open');
            });
        });

        // Brand click = home
        document.querySelector('.nav-brand')?.addEventListener('click', () => {
            this.navigateTo('home');
        });

        // Hero explore button
        document.getElementById('heroExploreBtn')?.addEventListener('click', () => {
            this.navigateTo('explore');
        });
    },

    /**
     * Navigate to page
     */
    navigateTo(pageName) {
        // Check permissions
        if (pageName === 'admin' && !Auth.isSuperAdmin()) {
            this.showToast('Accès refusé', 'error');
            return;
        }

        if (pageName === 'create' && !Auth.canCreatePosts()) {
            this.showToast('Vous n\'avez pas la permission de créer des posts', 'error');
            return;
        }

        if (['profile', 'my-posts', 'create'].includes(pageName) && !Auth.isLoggedIn()) {
            Auth.showModal('loginModal');
            return;
        }

        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Map page names to IDs
        const pageMap = {
            'home': 'homePage',
            'explore': 'explorePage',
            'create': 'createPage',
            'profile': 'profilePage',
            'my-posts': 'myPostsPage',
            'admin': 'adminPage',
            'postDetail': 'postDetailPage'
        };

        const pageId = pageMap[pageName] || 'homePage';
        document.getElementById(pageId)?.classList.add('active');

        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.page === pageName);
        });

        this.currentPage = pageName;

        // Load page-specific data
        this.loadPageData(pageName);

        // Scroll to top
        window.scrollTo(0, 0);
    },

    /**
     * Load page-specific data
     */
    loadPageData(pageName) {
        switch (pageName) {
            case 'home':
                Posts.loadRecentPosts();
                this.updateHomeStats();
                break;
            case 'explore':
                Posts.loadAllPosts();
                break;
            case 'profile':
                this.loadProfilePage();
                break;
            case 'my-posts':
                this.loadMyPostsPage();
                break;
            case 'admin':
                Admin.loadAdminPanel();
                break;
        }
    },

    /**
     * Load initial data
     */
    loadInitialData() {
        Posts.loadRecentPosts();
        this.updateHomeStats();
    },

    /**
     * Update home stats
     */
    updateHomeStats() {
        const stats = DataStore.getStats();
        document.getElementById('statUsers').textContent = stats.totalUsers;
        document.getElementById('statBots').textContent = stats.totalPosts;
        document.getElementById('statDevs').textContent = stats.devCount;
    },

    /**
     * Load profile page
     */
    loadProfilePage() {
        const user = Auth.getCurrentUser();
        if (!user) return;

        const roleInfo = DataStore.ROLES[user.role];
        const date = new Date(user.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        document.getElementById('profileAvatar').textContent = user.username.charAt(0).toUpperCase();
        document.getElementById('profileName').textContent = user.username;
        document.getElementById('profileRole').textContent = roleInfo?.name || user.role;
        document.getElementById('profileRole').className = `role-badge ${roleInfo?.color || 'reader'}`;
        document.getElementById('profileDate').textContent = date;

        const userPosts = DataStore.getPostsByAuthor(user.id);
        document.getElementById('profilePosts').textContent = userPosts.length;
        Posts.loadUserPosts(user.id, 'userPosts');
    },

    /**
     * Load my posts page
     */
    loadMyPostsPage() {
        const user = Auth.getCurrentUser();
        if (!user) return;
        Posts.loadUserPosts(user.id, 'myPostsList');
    },

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;

        container.appendChild(toast);

        // Remove after 4 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    },

    /**
     * Initialize syntax highlighting
     */
    initHighlighting() {
        if (typeof hljs !== 'undefined') {
            hljs.highlightAll();
        }
    }
};

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
