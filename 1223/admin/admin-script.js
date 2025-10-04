// Админ-панель Mistify Shop с системой пользователей
class AdminPanel {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('mistifyProducts')) || [];
        this.orders = JSON.parse(localStorage.getItem('mistifyOrders')) || [];
        this.users = JSON.parse(localStorage.getItem('mistifyUsers')) || [];
        this.settings = JSON.parse(localStorage.getItem('mistifySettings')) || {
            managerTelegram: '@smurfhard',
            deliveryRegion: 'Великопольское воеводство'
        };
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        
        this.init();
    }

    init() {
        // Автоматически создаем первого администратора если пользователей нет
        if (this.users.length === 0) {
            this.createDefaultAdmin();
        }

        this.setupEventListeners();
        
        // Проверка авторизации для защищенных страниц
        if (window.location.pathname.includes('dashboard.html') && !this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        if ((window.location.pathname.includes('login.html') || 
             window.location.pathname.includes('register.html')) && 
            this.currentUser) {
            window.location.href = 'dashboard.html';
            return;
        }

        if (this.currentUser) {
            this.loadData();
        }
    }

    createDefaultAdmin() {
        const defaultAdmin = {
            id: 1,
            username: 'admin',
            email: 'admin@mistify.pl',
            password: this.hashPassword('admin123'),
            role: 'admin',
            createdAt: new Date().toISOString(),
            isActive: true
        };
        this.users.push(defaultAdmin);
        this.saveUsers();
    }

    setupEventListeners() {
        // Форма входа
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Форма регистрации
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Форма товара
        const productForm = document.getElementById('productFormElement');
        if (productForm) {
            productForm.addEventListener('submit', (e) => this.handleProductSubmit(e));
        }

        // Форма пользователя
        const userForm = document.getElementById('userFormElement');
        if (userForm) {
            userForm.addEventListener('submit', (e) => this.handleUserSubmit(e));
        }
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const user = this.users.find(u => 
            u.username === username && 
            u.password === this.hashPassword(password) &&
            u.isActive
        );

        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            window.location.href = 'dashboard.html';
        } else {
            alert('Неверный логин или пароль!');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        // Валидация
        if (password !== confirmPassword) {
            alert('Пароли не совпадают!');
            return;
        }

        if (this.users.find(u => u.username === username)) {
            alert('Пользователь с таким логином уже существует!');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            alert('Пользователь с таким email уже существует!');
            return;
        }

        // Создаем нового пользователя
        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: this.hashPassword(password),
            role: 'manager', // По умолчанию менеджер
            createdAt: new Date().toISOString(),
            isActive: true
        };

        this.users.push(newUser);
        this.saveUsers();

        alert('Регистрация успешна! Теперь вы можете войти.');
        window.location.href = 'login.html';
    }

    hashPassword(password) {
        // Простое хеширование (в реальном приложении используй bcrypt)
        return btoa(unescape(encodeURIComponent(password + 'mistify_salt')));
    }

    loadData() {
        this.loadStats();
        this.loadProductsList();
        this.loadOrdersList();
        this.loadUsersList();
        this.loadSettings();
    }

    loadStats() {
        const totalRevenue = this.orders.reduce((sum, order) => sum + order.total, 0);
        
        if (document.getElementById('productsCount')) {
            document.getElementById('productsCount').textContent = this.products.length;
        }
        if (document.getElementById('ordersCount')) {
            document.getElementById('ordersCount').textContent = this.orders.length;
        }
        if (document.getElementById('revenueCount')) {
            document.getElementById('revenueCount').textContent = totalRevenue + ' zł';
        }
        if (document.getElementById('usersCount')) {
            document.getElementById('usersCount').textContent = this.users.length;
        }
    }

    // Управление пользователями
    loadUsersList() {
        const usersList = document.getElementById('usersList');
        if (!usersList) return;

        if (this.users.length === 0) {
            usersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <p>Пользователей пока нет</p>
                </div>
            `;
            return;
        }

        usersList.innerHTML = this.users.map(user => `
            <div class="user-item">
                <div class="user-info">
                    <h4>${user.username} 
                        <span class="user-role ${user.role}">${user.role === 'admin' ? 'Администратор' : 'Менеджер'}</span>
                        ${!user.isActive ? '<span class="user-inactive">Неактивен</span>' : ''}
                    </h4>
                    <p>${user.email}</p>
                    <p class="user-date">Зарегистрирован: ${new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
                <div class="user-actions">
                    ${this.currentUser.role === 'admin' ? `
                        <button class="btn btn-edit" onclick="adminPanel.editUser(${user.id})" ${user.id === this.currentUser.id ? 'disabled' : ''}>
                            <i class="fas fa-edit"></i> Изменить
                        </button>
                        <button class="btn ${user.isActive ? 'btn-warning' : 'btn-success'}" onclick="adminPanel.toggleUser(${user.id})" ${user.id === this.currentUser.id ? 'disabled' : ''}>
                            <i class="fas ${user.isActive ? 'fa-user-slash' : 'fa-user-check'}"></i> 
                            ${user.isActive ? 'Заблокировать' : 'Активировать'}
                        </button>
                        <button class="btn btn-delete" onclick="adminPanel.deleteUser(${user.id})" ${user.id === this.currentUser.id ? 'disabled' : ''}>
                            <i class="fas fa-trash"></i> Удалить
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    editUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (user) {
            this.showUserForm(user);
        }
    }

    toggleUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (user) {
            user.isActive = !user.isActive;
            this.saveUsers();
            this.loadUsersList();
        }
    }

    deleteUser(userId) {
        if (confirm('Удалить этого пользователя?')) {
            this.users = this.users.filter(u => u.id !== userId);
            this.saveUsers();
            this.loadUsersList();
            this.loadStats();
        }
    }

    showUserForm(user = null) {
        const form = document.getElementById('userForm');
        const title = document.getElementById('userFormTitle');
        
        if (user) {
            title.textContent = 'Редактировать пользователя';
            document.getElementById('userId').value = user.id;
            document.getElementById('userUsername').value = user.username;
            document.getElementById('userEmail').value = user.email;
            document.getElementById('userRole').value = user.role;
        } else {
            title.textContent = 'Добавить пользователя';
            document.getElementById('userFormElement').reset();
            document.getElementById('userId').value = '';
        }
        
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
    }

    handleUserSubmit(e) {
        e.preventDefault();
        
        const userData = {
            id: document.getElementById('userId').value || Date.now(),
            username: document.getElementById('userUsername').value,
            email: document.getElementById('userEmail').value,
            role: document.getElementById('userRole').value,
            isActive: true
        };

        if (document.getElementById('userId').value) {
            // Редактирование
            const index = this.users.findIndex(u => u.id == userData.id);
            if (index !== -1) {
                // Сохраняем пароль и дату создания
                userData.password = this.users[index].password;
                userData.createdAt = this.users[index].createdAt;
                this.users[index] = userData;
            }
        } else {
            // Добавление - генерируем временный пароль
            userData.password = this.hashPassword('temp123');
            userData.createdAt = new Date().toISOString();
            this.users.push(userData);
        }

        this.saveUsers();
        this.loadUsersList();
        this.loadStats();
        this.hideUserForm();
        
        alert('Пользователь сохранен! Временный пароль: temp123');
    }

    hideUserForm() {
        document.getElementById('userForm').style.display = 'none';
    }

    saveUsers() {
        localStorage.setItem('mistifyUsers', JSON.stringify(this.users));
    }

    // ... остальные методы (для товаров, заказов) остаются без изменений
}

// Глобальные функции
function adminLogout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

function showUserForm() {
    adminPanel.showUserForm();
}

function hideUserForm() {
    adminPanel.hideUserForm();
}

// Инициализация
let adminPanel;
document.addEventListener('DOMContentLoaded', function() {
    adminPanel = new AdminPanel();
});
