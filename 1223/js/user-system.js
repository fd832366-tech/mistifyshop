// Единая система пользователей Mistify Shop
class UserSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('mistifyUsers')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.orders = JSON.parse(localStorage.getItem('userOrders')) || [];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
        
        // Автоматически создаем тестовых пользователей если их нет
        if (this.users.length === 0) {
            this.createDefaultUsers();
        }
    }

    createDefaultUsers() {
        const defaultUsers = [
            {
                id: 1,
                username: 'admin',
                email: 'admin@mistify.pl',
                password: this.hashPassword('admin123'),
                role: 'admin',
                createdAt: new Date().toISOString(),
                isActive: true,
                phone: '',
                address: ''
            },
            {
                id: 2,
                username: 'customer',
                email: 'customer@mistify.pl',
                password: this.hashPassword('customer123'),
                role: 'customer', 
                createdAt: new Date().toISOString(),
                isActive: true,
                phone: '+48 123 456 789',
                address: 'Великопольское воеводство'
            }
        ];
        
        this.users = defaultUsers;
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
    }

    handleLogin(e) {
        e.preventDefault();
        
        const login = document.getElementById('login').value;
        const password = document.getElementById('password').value;
        
        const user = this.users.find(u => 
            (u.username === login || u.email === login) && 
            u.password === this.hashPassword(password) &&
            u.isActive
        );

        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Перенаправляем в зависимости от роли
            this.redirectAfterLogin(user.role);
        } else {
            alert('Неверный логин/email или пароль!');
        }
    }

    redirectAfterLogin(role) {
        switch(role) {
            case 'admin':
            case 'manager':
                window.location.href = 'admin/dashboard.html';
                break;
            case 'customer':
            default:
                window.location.href = 'profile.html';
                break;
        }
    }

    handleRegister(e) {
        e.preventDefault();
        
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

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

        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: this.hashPassword(password),
            role: 'customer', // Все новые пользователи - покупатели
            createdAt: new Date().toISOString(),
            isActive: true,
            phone: '',
            address: ''
        };

        this.users.push(newUser);
        this.saveUsers();

        alert('Регистрация успешна! Теперь вы можете войти.');
        window.location.href = 'login.html';
    }

    hashPassword(password) {
        return btoa(unescape(encodeURIComponent(password + 'mistify_salt')));
    }

    updateUI() {
        // Обновляем интерфейс в зависимости от авторизации
        if (this.currentUser) {
            this.showUserInfo();
        } else {
            this.showLoginButton();
        }
    }

    showUserInfo() {
        const userIcon = document.querySelector('.user-icon');
        if (userIcon) {
            userIcon.innerHTML = `
                <i class="fas fa-user"></i>
                <span class="user-badge">${this.currentUser.username}</span>
            `;
            userIcon.href = 'profile.html';
            userIcon.title = 'Мой профиль';
        }
    }

    showLoginButton() {
        const userIcon = document.querySelector('.user-icon');
        if (userIcon) {
            userIcon.innerHTML = `<i class="fas fa-user"></i>`;
            userIcon.href = 'login.html';
            userIcon.title = 'Войти в аккаунт';
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUI();
        window.location.href = 'index.html';
    }

    saveUsers() {
        localStorage.setItem('mistifyUsers', JSON.stringify(this.users));
    }

    // Методы для работы с заказами
    createOrder(orderData) {
        const order = {
            id: Date.now(),
            userId: this.currentUser.id,
            items: orderData.items,
            total: orderData.total,
            status: 'pending',
            createdAt: new Date().toISOString(),
            address: orderData.address || '',
            phone: orderData.phone || ''
        };
        
        this.orders.push(order);
        localStorage.setItem('userOrders', JSON.stringify(this.orders));
        return order;
    }

    getUserOrders() {
        if (!this.currentUser) return [];
        return this.orders.filter(order => order.userId === this.currentUser.id);
    }
}

// Глобальные функции
function userLogout() {
    userSystem.logout();
}

// Инициализация
let userSystem;
document.addEventListener('DOMContentLoaded', function() {
    userSystem = new UserSystem();
});