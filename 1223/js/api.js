// API функции для работы с сервером
class ApiService {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.token = localStorage.getItem('authToken');
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (this.token) {
            config.headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Ошибка сервера');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Товары
    async getProducts() {
        return await this.request(API_CONFIG.ENDPOINTS.PRODUCTS);
    }

    async getProduct(id) {
        return await this.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
    }

    // Заказы
    async createOrder(orderData) {
        return await this.request(API_CONFIG.ENDPOINTS.ORDERS, {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    }

    async getOrders() {
        return await this.request(API_CONFIG.ENDPOINTS.ORDERS);
    }

    // Платежи
    async createPayment(paymentData) {
        return await this.request(API_CONFIG.ENDPOINTS.PAYMENT, {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }

    // Пользователи
    async login(credentials) {
        const result = await this.request(`${API_CONFIG.ENDPOINTS.USERS}/login`, {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        if (result.token) {
            this.token = result.token;
            localStorage.setItem('authToken', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
        }
        
        return result;
    }

    async register(userData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.USERS}/register`, {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    logout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
    }
}

const api = new ApiService();