/**
 * DataBot - Posts Module
 * Handles post creation with multi-file support, display, and management
 */

const Posts = {
    // Temporary files storage for current post being created
    currentFiles: [],

    /**
     * Initialize posts module
     */
    init() {
        this.bindEvents();
        console.log('📝 Posts module initialized');
    },

    /**
     * Bind events
     */
    bindEvents() {
        // Create form
        document.getElementById('createForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreatePost();
        });

        // Cancel create
        document.getElementById('cancelCreate')?.addEventListener('click', () => {
            this.currentFiles = [];
            this.renderFilesList();
            App.navigateTo('explore');
        });

        // Search input
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.filterPosts(e.target.value.toLowerCase());
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filterByLanguage(btn.dataset.filter);
            });
        });

        // Back button on post detail
        document.getElementById('backToExplore')?.addEventListener('click', () => {
            App.navigateTo('explore');
        });

        // File upload area
        this.initFileUpload();
    },

    /**
     * Initialize file upload functionality
     */
    initFileUpload() {
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        if (!uploadZone) return;

        // Method tab switching
        document.querySelectorAll('.upload-method-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const method = tab.dataset.method;

                // Update tabs
                document.querySelectorAll('.upload-method-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Update content
                document.querySelectorAll('.upload-method-content').forEach(c => c.classList.remove('active'));
                document.getElementById(method + 'Method')?.classList.add('active');
            });
        });

        // Click to upload
        uploadZone.addEventListener('click', () => {
            fileInput?.click();
        });

        // File input change
        fileInput?.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files);
            fileInput.value = ''; // Reset for next upload
        });

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });

        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            this.handleFileUpload(e.dataTransfer.files);
        });

        // Inline paste add button
        document.getElementById('addPasteFile')?.addEventListener('click', () => {
            this.handlePasteFileAdd();
        });
    },

    /**
     * Handle file upload from input or drag/drop
     */
    handleFileUpload(fileList) {
        const files = Array.from(fileList);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                // Check for duplicates
                const exists = this.currentFiles.some(f => f.name === file.name);
                if (exists) {
                    App.showToast(`Le fichier "${file.name}" existe déjà`, 'error');
                    return;
                }

                this.currentFiles.push({
                    name: file.name,
                    content: e.target.result,
                    size: file.size,
                    language: this.getLanguageFromExtension(file.name)
                });

                this.renderFilesList();
                App.showToast(`Fichier "${file.name}" ajouté`, 'success');
            };
            reader.readAsText(file);
        });
    },

    /**
     * Handle paste file add (inline form)
     */
    handlePasteFileAdd() {
        const nameInput = document.getElementById('pasteFileName');
        const contentInput = document.getElementById('pasteFileContent');

        const name = nameInput.value.trim();
        const content = contentInput.value;

        if (!name || !content) {
            App.showToast('Veuillez remplir le nom du fichier et le code', 'error');
            return;
        }

        // Check for duplicates
        const exists = this.currentFiles.some(f => f.name === name);
        if (exists) {
            App.showToast(`Le fichier "${name}" existe déjà`, 'error');
            return;
        }

        this.currentFiles.push({
            name: name,
            content: content,
            size: new Blob([content]).size,
            language: this.getLanguageFromExtension(name)
        });

        this.renderFilesList();
        nameInput.value = '';
        contentInput.value = '';
        App.showToast(`Fichier "${name}" ajouté`, 'success');
    },

    /**
     * Get language from file extension
     */
    getLanguageFromExtension(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const mapping = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'py': 'python',
            'json': 'json',
            'md': 'markdown',
            'css': 'css',
            'html': 'html',
            'yml': 'yaml',
            'yaml': 'yaml',
            'txt': 'text',
            'env': 'bash'
        };
        return mapping[ext] || 'text';
    },

    /**
     * Render files list
     */
    renderFilesList() {
        const container = document.getElementById('filesList');
        if (!container) return;

        if (this.currentFiles.length === 0) {
            container.innerHTML = '';
            return;
        }

        const formatSize = (bytes) => {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        };

        container.innerHTML = `
            <div class="files-count">${this.currentFiles.length} fichier(s)</div>
            ${this.currentFiles.map((file, index) => `
                <div class="file-item" data-index="${index}">
                    <div class="file-item-icon">
                        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.75 1.5a.25.25 0 0 0-.25.25v11.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25V6H9.75A1.75 1.75 0 0 1 8 4.25V1.5Zm5.75.56v2.19c0 .138.112.25.25.25h2.19L9.5 2.06ZM2 1.75C2 .784 2.784 0 3.75 0h5.086c.464 0 .909.184 1.237.513l3.414 3.414c.329.328.513.773.513 1.237v8.086A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25Z"/></svg>
                    </div>
                    <div class="file-item-info">
                        <div class="file-item-name">${this.escapeHtml(file.name)}</div>
                        <div class="file-item-size">${formatSize(file.size)} • ${file.language}</div>
                    </div>
                    <div class="file-item-actions">
                        <button type="button" class="file-item-btn" title="Voir" onclick="Posts.previewFile(${index})">
                            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.831.88 9.577.43 8.899a1.62 1.62 0 0 1 0-1.798c.45-.678 1.367-1.932 2.637-3.023C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.622 1.241 1.75 2.366 2.717C5.176 11.758 6.527 12.5 8 12.5c1.473 0 2.825-.742 3.955-1.715 1.124-.967 1.954-2.096 2.366-2.717a.12.12 0 0 0 0-.136c-.412-.621-1.242-1.75-2.366-2.717C10.824 4.242 9.473 3.5 8 3.5c-1.473 0-2.824.742-3.955 1.715-1.124.967-1.954 2.096-2.366 2.717ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z"/></svg>
                        </button>
                        <button type="button" class="file-item-btn delete" title="Supprimer" onclick="Posts.removeFile(${index})">
                            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM6.5 1.75v1.25h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25ZM4.997 6.178a.75.75 0 0 1 0 1.06l-2.575 2.566a.75.75 0 0 1-1.06-1.06l2.574-2.566a.75.75 0 0 1 1.061 0ZM14.72 6.178a.75.75 0 0 0 0 1.06l-2.575 2.566a.75.75 0 1 0 1.06-1.06l2.574-2.566a.75.75 0 0 0-1.061 0Z"/><path d="M3.75 6.5a.75.75 0 0 1 .75.75v6c0 .138.112.25.25.25h6.5a.25.25 0 0 0 .25-.25v-6a.75.75 0 0 1 1.5 0v6A1.75 1.75 0 0 1 11.25 15h-6.5A1.75 1.75 0 0 1 3 13.25v-6a.75.75 0 0 1 .75-.75Z"/></svg>
                        </button>
                    </div>
                </div>
            `).join('')}
        `;
    },

    /**
     * Preview file content
     */
    previewFile(index) {
        const file = this.currentFiles[index];
        if (!file) return;

        alert(`📄 ${file.name}\n${'─'.repeat(30)}\n\n${file.content.substring(0, 500)}${file.content.length > 500 ? '\n...(tronqué)' : ''}`);
    },

    /**
     * Remove file from list
     */
    removeFile(index) {
        const file = this.currentFiles[index];
        if (file && confirm(`Supprimer "${file.name}" ?`)) {
            this.currentFiles.splice(index, 1);
            this.renderFilesList();
            App.showToast('Fichier supprimé', 'info');
        }
    },

    /**
     * Handle create post
     */
    handleCreatePost() {
        const name = document.getElementById('botName').value.trim();
        const description = document.getElementById('botDescription').value.trim();
        const language = document.getElementById('botLanguage').value;
        const version = document.getElementById('botVersion').value.trim() || '1.0.0';
        const features = document.getElementById('botFeatures').value.trim();
        const inviteLink = document.getElementById('botInvite').value.trim();

        // Validate files
        if (this.currentFiles.length === 0) {
            App.showToast('Veuillez ajouter au moins un fichier', 'error');
            return;
        }

        try {
            const post = DataStore.createPost({
                name,
                description,
                language,
                version,
                features,
                files: this.currentFiles,
                inviteLink
            });

            App.showToast('Bot publié avec succès !', 'success');
            this.currentFiles = [];
            this.renderFilesList();
            document.getElementById('createForm').reset();
            App.navigateTo('explore');
            this.loadAllPosts();
        } catch (error) {
            App.showToast(error.message, 'error');
        }
    },

    /**
     * Reset create form
     */
    resetCreateForm() {
        this.currentFiles = [];
        this.renderFilesList();
        document.getElementById('createForm')?.reset();
    },

    /**
     * Load recent posts for home page
     */
    loadRecentPosts() {
        const container = document.getElementById('recentPosts');
        if (!container) return;

        const posts = DataStore.getPosts().slice(0, 6);
        this.renderPosts(container, posts);
    },

    /**
     * Load all posts for explore page
     */
    loadAllPosts() {
        const container = document.getElementById('allPosts');
        if (!container) return;

        const posts = DataStore.getPosts();
        this.renderPosts(container, posts);
    },

    /**
     * Load user's posts
     */
    loadUserPosts(userId, containerId = 'userPosts') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const posts = DataStore.getPostsByAuthor(userId);
        this.renderPosts(container, posts);
    },

    /**
     * Render posts to container
     */
    renderPosts(container, posts) {
        if (posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🤖</div>
                    <div class="empty-state-title">Aucun bot trouvé</div>
                    <div class="empty-state-text">Soyez le premier à partager un bot !</div>
                </div>
            `;
            return;
        }

        container.innerHTML = posts.map(post => this.createPostCard(post)).join('');

        // Add click events
        container.querySelectorAll('.post-card').forEach(card => {
            card.addEventListener('click', () => {
                this.showPostDetail(card.dataset.postId);
            });
        });
    },

    /**
     * Create post card HTML
     */
    createPostCard(post) {
        const date = new Date(post.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short'
        });

        // Count files - handle legacy posts with single 'code' field
        const filesCount = post.files ? post.files.length : (post.code ? 1 : 0);

        return `
            <div class="post-card" data-post-id="${post.id}">
                <div class="post-header">
                    <div>
                        <h3 class="post-title">${this.escapeHtml(post.name)}</h3>
                        <div class="post-author">
                            par <span>${this.escapeHtml(post.authorName)}</span>
                        </div>
                    </div>
                    <span class="post-lang-badge ${post.language}">${post.language}</span>
                </div>
                <p class="post-description">${this.escapeHtml(post.description)}</p>
                <div class="post-footer">
                    <span class="post-stat">
                        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.75 1.5a.25.25 0 0 0-.25.25v11.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25V6H9.75A1.75 1.75 0 0 1 8 4.25V1.5Zm5.75.56v2.19c0 .138.112.25.25.25h2.19Z"/></svg>
                        ${filesCount} fichier${filesCount > 1 ? 's' : ''}
                    </span>
                    <span class="post-stat">
                        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M2 2.75A2.75 2.75 0 0 1 4.75 0h8.5A2.75 2.75 0 0 1 16 2.75v10.5A2.75 2.75 0 0 1 13.25 16h-8.5A2.75 2.75 0 0 1 2 13.25Zm2.75-1.25c-.69 0-1.25.56-1.25 1.25v10.5c0 .69.56 1.25 1.25 1.25h8.5c.69 0 1.25-.56 1.25-1.25V2.75c0-.69-.56-1.25-1.25-1.25Z"/></svg>
                        v${this.escapeHtml(post.version || '1.0.0')}
                    </span>
                    <span class="post-stat">
                        <svg viewBox="0 0 16 16" fill="currentColor"><path d="M5.75 0a.75.75 0 0 1 .75.75V2h3V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V3.75C1 2.784 1.784 2 2.75 2H4V.75A.75.75 0 0 1 4.75 0ZM2.5 7.5v6.75c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V7.5Zm10.75-4H2.75a.25.25 0 0 0-.25.25V6h11V3.75a.25.25 0 0 0-.25-.25Z"/></svg>
                        ${date}
                    </span>
                </div>
            </div>
        `;
    },

    /**
     * Show post detail with tabbed files
     */
    showPostDetail(postId) {
        const post = DataStore.getPost(postId);
        if (!post) {
            App.showToast('Post introuvable', 'error');
            return;
        }

        const container = document.getElementById('postDetailContent');
        const date = new Date(post.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        // Handle legacy posts with single 'code' field
        const files = post.files || (post.code ? [{ name: 'main.' + (post.language === 'python' ? 'py' : 'js'), content: post.code, language: post.language }] : []);

        container.innerHTML = `
            <div class="post-detail-top">
                <h1 class="post-detail-title">${this.escapeHtml(post.name)}</h1>
                <div class="post-detail-meta">
                    <span class="post-lang-badge ${post.language}">${post.language}</span>
                    <span>v${this.escapeHtml(post.version || '1.0.0')}</span>
                    <span>par ${this.escapeHtml(post.authorName)}</span>
                    <span>${date}</span>
                    <span>${files.length} fichier${files.length > 1 ? 's' : ''}</span>
                </div>
            </div>
            <div class="post-detail-body">
                <div class="post-detail-section">
                    <h3>Description</h3>
                    <p>${this.escapeHtml(post.description)}</p>
                </div>
                ${post.features ? `
                    <div class="post-detail-section">
                        <h3>Fonctionnalités</h3>
                        <p>${this.escapeHtml(post.features).replace(/\n/g, '<br>')}</p>
                    </div>
                ` : ''}
                <div class="post-detail-section">
                    <h3>Fichiers</h3>
                    <div class="files-panel">
                        <div class="files-tabs" id="filesTabs">
                            ${files.map((file, i) => `
                                <button class="file-tab ${i === 0 ? 'active' : ''}" data-file-index="${i}">
                                    ${this.escapeHtml(file.name)}
                                </button>
                            `).join('')}
                        </div>
                        <div id="filesContent">
                            ${files.map((file, i) => `
                                <div class="file-content ${i === 0 ? 'active' : ''}" data-file-index="${i}">
                                    <div class="post-code-header" style="display: flex; justify-content: flex-end; padding: 8px 16px; background: var(--bg-tertiary);">
                                        <button class="btn btn-sm btn-secondary" onclick="Posts.copyFileCode('${postId}', ${i})">
                                            <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>
                                            Copier
                                        </button>
                                    </div>
                                    <pre class="file-code-content"><code class="language-${file.language || post.language}">${this.escapeHtml(file.content)}</code></pre>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                ${post.inviteLink ? `
                    <div class="post-detail-section">
                        <h3>Lien d'invitation</h3>
                        <a href="${this.escapeHtml(post.inviteLink)}" target="_blank" class="btn btn-primary">
                            <svg viewBox="0 0 16 16" fill="currentColor" width="16" height="16"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>
                            Ajouter ce bot
                        </a>
                    </div>
                ` : ''}
            </div>
        `;

        // Highlight code
        if (typeof hljs !== 'undefined') {
            container.querySelectorAll('pre code').forEach(block => {
                hljs.highlightElement(block);
            });
        }

        // Bind file tabs
        container.querySelectorAll('.file-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const index = tab.dataset.fileIndex;

                // Update tabs
                container.querySelectorAll('.file-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Update content
                container.querySelectorAll('.file-content').forEach(c => c.classList.remove('active'));
                container.querySelector(`.file-content[data-file-index="${index}"]`)?.classList.add('active');
            });
        });

        App.navigateTo('postDetail');
    },

    /**
     * Copy file code to clipboard
     */
    copyFileCode(postId, fileIndex) {
        const post = DataStore.getPost(postId);
        if (!post) return;

        const files = post.files || (post.code ? [{ content: post.code }] : []);
        const file = files[fileIndex];

        if (!file) return;

        navigator.clipboard.writeText(file.content).then(() => {
            App.showToast('Code copié !', 'success');
        }).catch(() => {
            App.showToast('Erreur lors de la copie', 'error');
        });
    },

    /**
     * Copy code to clipboard (legacy)
     */
    copyCode(postId) {
        this.copyFileCode(postId, 0);
    },

    /**
     * Filter posts by search term
     */
    filterPosts(searchTerm) {
        const posts = DataStore.getPosts().filter(post => {
            return post.name.toLowerCase().includes(searchTerm) ||
                post.description.toLowerCase().includes(searchTerm) ||
                post.authorName.toLowerCase().includes(searchTerm);
        });

        const container = document.getElementById('allPosts');
        this.renderPosts(container, posts);
    },

    /**
     * Filter by language
     */
    filterByLanguage(language) {
        const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
        let posts = DataStore.getPosts();

        if (language !== 'all') {
            posts = posts.filter(p => p.language === language);
        }

        if (searchTerm) {
            posts = posts.filter(post => {
                return post.name.toLowerCase().includes(searchTerm) ||
                    post.description.toLowerCase().includes(searchTerm) ||
                    post.authorName.toLowerCase().includes(searchTerm);
            });
        }

        const container = document.getElementById('allPosts');
        this.renderPosts(container, posts);
    },

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};
