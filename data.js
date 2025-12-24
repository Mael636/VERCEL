/**
 * DataBot - Data Management Module
 * Handles localStorage operations for users, posts, and roles
 */

const DataStore = {
    // Storage keys
    KEYS: {
        USERS: 'databot_users',
        POSTS: 'databot_posts',
        SESSION: 'databot_session'
    },

    // Role hierarchy with permission levels
    ROLES: {
        superadmin: { level: 100, name: 'Super Admin', color: 'superadmin' },
        owner: { level: 80, name: 'Owner', color: 'owner' },
        coowner: { level: 70, name: 'Co-Owner', color: 'coowner' },
        moderator: { level: 50, name: 'Moderator', color: 'moderator' },
        staff: { level: 40, name: 'Staff', color: 'staff' },
        dev: { level: 20, name: 'Dev', color: 'dev' },
        reader: { level: 10, name: 'Reader', color: 'reader' }
    },

    // Permissions by role
    PERMISSIONS: {
        superadmin: ['all'],
        owner: ['manage_posts', 'manage_users', 'view_stats', 'moderate'],
        coowner: ['manage_posts', 'manage_users', 'moderate'],
        moderator: ['moderate', 'delete_posts', 'warn_users'],
        staff: ['view_reports', 'assist_moderation'],
        dev: ['create_posts', 'edit_own_posts', 'delete_own_posts'],
        reader: ['view_posts']
    },

    // Super Admin credentials (hardcoded)
    SUPER_ADMIN: {
        id: '0KeeZo0',
        password: 'Mael201322',
        username: 'Admin',
        role: 'superadmin',
        createdAt: new Date().toISOString()
    },

    /**
     * Initialize the data store with default values
     */
    init() {
        // Initialize users if not exists
        if (!localStorage.getItem(this.KEYS.USERS)) {
            const users = {};
            // Add Super Admin
            users[this.SUPER_ADMIN.id] = {
                id: this.SUPER_ADMIN.id,
                username: this.SUPER_ADMIN.username,
                password: this.SUPER_ADMIN.password,
                role: this.SUPER_ADMIN.role,
                createdAt: this.SUPER_ADMIN.createdAt
            };
            localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        } else {
            // Ensure Super Admin always exists with correct credentials
            const users = this.getUsers();
            if (!users[this.SUPER_ADMIN.id]) {
                users[this.SUPER_ADMIN.id] = {
                    id: this.SUPER_ADMIN.id,
                    username: this.SUPER_ADMIN.username,
                    password: this.SUPER_ADMIN.password,
                    role: this.SUPER_ADMIN.role,
                    createdAt: this.SUPER_ADMIN.createdAt
                };
                localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
            }
        }

        // Initialize posts if not exists
        if (!localStorage.getItem(this.KEYS.POSTS)) {
            localStorage.setItem(this.KEYS.POSTS, JSON.stringify([]));
        }

        console.log('📦 DataStore initialized');
    },

    // =====================
    // User Operations
    // =====================

    /**
     * Get all users
     */
    getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '{}');
    },

    /**
     * Get user by ID
     */
    getUser(id) {
        const users = this.getUsers();
        return users[id] || null;
    },

    /**
     * Create new user
     */
    createUser(id, username, password) {
        const users = this.getUsers();
        
        if (users[id]) {
            throw new Error('Cet identifiant est déjà utilisé');
        }

        // Check if username is taken
        const usernames = Object.values(users).map(u => u.username.toLowerCase());
        if (usernames.includes(username.toLowerCase())) {
            throw new Error('Ce nom d\'utilisateur est déjà pris');
        }

        users[id] = {
            id,
            username,
            password,
            role: 'reader', // Default role
            createdAt: new Date().toISOString()
        };

        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        return users[id];
    },

    /**
     * Update user role
     */
    updateUserRole(userId, newRole) {
        const users = this.getUsers();
        
        if (!users[userId]) {
            throw new Error('Utilisateur introuvable');
        }

        // Cannot change Super Admin role
        if (userId === this.SUPER_ADMIN.id) {
            throw new Error('Impossible de modifier le rôle du Super Admin');
        }

        // Cannot set superadmin role
        if (newRole === 'superadmin') {
            throw new Error('Impossible d\'attribuer le rôle Super Admin');
        }

        users[userId].role = newRole;
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        return users[userId];
    },

    /**
     * Delete user
     */
    deleteUser(userId) {
        const users = this.getUsers();
        
        if (userId === this.SUPER_ADMIN.id) {
            throw new Error('Impossible de supprimer le Super Admin');
        }

        if (!users[userId]) {
            throw new Error('Utilisateur introuvable');
        }

        delete users[userId];
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));

        // Also delete user's posts
        const posts = this.getPosts().filter(p => p.authorId !== userId);
        localStorage.setItem(this.KEYS.POSTS, JSON.stringify(posts));
    },

    /**
     * Authenticate user
     */
    authenticate(id, password) {
        const user = this.getUser(id);
        
        if (!user) {
            throw new Error('Identifiant ou mot de passe incorrect');
        }

        if (user.password !== password) {
            throw new Error('Identifiant ou mot de passe incorrect');
        }

        return user;
    },

    // =====================
    // Session Operations
    // =====================

    /**
     * Set current session
     */
    setSession(user) {
        const sessionData = {
            id: user.id,
            username: user.username,
            role: user.role,
            loginAt: new Date().toISOString()
        };
        localStorage.setItem(this.KEYS.SESSION, JSON.stringify(sessionData));
    },

    /**
     * Get current session
     */
    getSession() {
        const session = localStorage.getItem(this.KEYS.SESSION);
        if (!session) return null;

        const sessionData = JSON.parse(session);
        // Get fresh user data
        const user = this.getUser(sessionData.id);
        if (!user) {
            this.clearSession();
            return null;
        }

        return {
            ...sessionData,
            role: user.role // Get updated role
        };
    },

    /**
     * Clear session
     */
    clearSession() {
        localStorage.removeItem(this.KEYS.SESSION);
    },

    // =====================
    // Post Operations
    // =====================

    /**
     * Get all posts
     */
    getPosts() {
        return JSON.parse(localStorage.getItem(this.KEYS.POSTS) || '[]');
    },

    /**
     * Get post by ID
     */
    getPost(postId) {
        const posts = this.getPosts();
        return posts.find(p => p.id === postId) || null;
    },

    /**
     * Get posts by author
     */
    getPostsByAuthor(authorId) {
        return this.getPosts().filter(p => p.authorId === authorId);
    },

    /**
     * Create new post
     */
    createPost(data) {
        const posts = this.getPosts();
        const session = this.getSession();

        if (!session) {
            throw new Error('Vous devez être connecté pour créer un post');
        }

        const user = this.getUser(session.id);
        const userRole = this.ROLES[user.role];

        // Check permission
        if (userRole.level < this.ROLES.dev.level) {
            throw new Error('Vous n\'avez pas la permission de créer des posts');
        }

        const post = {
            id: 'post_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            ...data,
            authorId: session.id,
            authorName: session.username,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        posts.unshift(post); // Add to beginning
        localStorage.setItem(this.KEYS.POSTS, JSON.stringify(posts));
        return post;
    },

    /**
     * Update post
     */
    updatePost(postId, data) {
        const posts = this.getPosts();
        const index = posts.findIndex(p => p.id === postId);

        if (index === -1) {
            throw new Error('Post introuvable');
        }

        const session = this.getSession();
        const post = posts[index];
        const user = this.getUser(session.id);
        const userRole = this.ROLES[user.role];

        // Check permission (owner of post or moderator+)
        if (post.authorId !== session.id && userRole.level < this.ROLES.moderator.level) {
            throw new Error('Vous n\'avez pas la permission de modifier ce post');
        }

        posts[index] = {
            ...post,
            ...data,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(this.KEYS.POSTS, JSON.stringify(posts));
        return posts[index];
    },

    /**
     * Delete post
     */
    deletePost(postId) {
        const posts = this.getPosts();
        const index = posts.findIndex(p => p.id === postId);

        if (index === -1) {
            throw new Error('Post introuvable');
        }

        const session = this.getSession();
        const post = posts[index];
        const user = this.getUser(session.id);
        const userRole = this.ROLES[user.role];

        // Check permission (owner of post or moderator+)
        if (post.authorId !== session.id && userRole.level < this.ROLES.moderator.level) {
            throw new Error('Vous n\'avez pas la permission de supprimer ce post');
        }

        posts.splice(index, 1);
        localStorage.setItem(this.KEYS.POSTS, JSON.stringify(posts));
    },

    // =====================
    // Permission Checks
    // =====================

    /**
     * Check if user has permission
     */
    hasPermission(userId, permission) {
        const user = this.getUser(userId);
        if (!user) return false;

        const permissions = this.PERMISSIONS[user.role] || [];
        return permissions.includes('all') || permissions.includes(permission);
    },

    /**
     * Check if user can manage another user
     */
    canManageUser(managerId, targetId) {
        if (targetId === this.SUPER_ADMIN.id) return false; // Cannot manage Super Admin
        
        const manager = this.getUser(managerId);
        const target = this.getUser(targetId);

        if (!manager || !target) return false;

        const managerLevel = this.ROLES[manager.role]?.level || 0;
        const targetLevel = this.ROLES[target.role]?.level || 0;

        return managerLevel > targetLevel;
    },

    /**
     * Check if current user is Super Admin
     */
    isSuperAdmin(userId) {
        return userId === this.SUPER_ADMIN.id;
    },

    // =====================
    // Statistics
    // =====================

    /**
     * Get statistics
     */
    getStats() {
        const users = this.getUsers();
        const posts = this.getPosts();
        const userArray = Object.values(users);

        return {
            totalUsers: userArray.length,
            totalPosts: posts.length,
            devCount: userArray.filter(u => this.ROLES[u.role]?.level >= this.ROLES.dev.level).length,
            staffCount: userArray.filter(u => this.ROLES[u.role]?.level >= this.ROLES.staff.level).length,
            roleBreakdown: this.getRoleBreakdown(userArray)
        };
    },

    /**
     * Get role breakdown
     */
    getRoleBreakdown(users) {
        const breakdown = {};
        for (const role of Object.keys(this.ROLES)) {
            breakdown[role] = users.filter(u => u.role === role).length;
        }
        return breakdown;
    }
};

// Initialize on load
DataStore.init();
