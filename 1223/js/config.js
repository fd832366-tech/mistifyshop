// ===== КОНФИГУРАЦИЯ MISTIFY SHOP =====

// Базовые настройки API
const API_CONFIG = {
    // Автоматическое определение базового URL
    BASE_URL: window.location.hostname === 'localhost' || 
              window.location.hostname === '127.0.0.1' ? 
              'http://localhost:3000' : 
              `https://${window.location.hostname}`,
    
    // Эндпоинты API
    ENDPOINTS: {
        // Аутентификация
        LOGIN: '/api/auth/login',
        REGISTER: '/api/auth/register',
        LOGOUT: '/api/auth/logout',
        PROFILE: '/api/auth/profile',
        
        // Товары
        PRODUCTS: '/api/products',
        PRODUCT: '/api/products', // /:id
        CATEGORIES: '/api/categories',
        
        // Заказы
        ORDERS: '/api/orders',
        ORDER: '/api/orders', // /:id
        MY_ORDERS: '/api/orders/my',
        
        // Корзина
        CART: '/api/cart',
        CART_ITEM: '/api/cart', // /:id
        
        // Платежи
        PAYMENT: '/api/payment',
        PAYMENT_METHODS: '/api/payment/methods',
        
        // Пользователи (админ)
        USERS: '/api/admin/users',
        USER: '/api/admin/users', // /:id
        
        // Настройки
        SETTINGS: '/api/settings'
    },
    
    // Настройки запросов
    TIMEOUT: 10000, // 10 секунд
    RETRY_ATTEMPTS: 3
};

// Настройки магазина
const SHOP_CONFIG = {
    // Валюта
    CURRENCY: 'zł',
    CURRENCY_SYMBOL: 'zł',
    
    // Доставка
    DELIVERY_COST: 15,
    FREE_DELIVERY_MIN: 200,
    DELIVERY_DAYS: {
        min: 1,
        max: 3
    },
    
    // Налоги
    TAX_RATE: 0.23, // 23% НДС
    TAX_INCLUDED: true,
    
    // Локализация
    LANGUAGE: 'ru',
    TIMEZONE: 'Europe/Warsaw',
    DATE_FORMAT: 'dd.MM.yyyy',
    TIME_FORMAT: 'HH:mm',
    
    // Контакты
    CONTACTS: {
        TELEGRAM: '@smurfhard',
        EMAIL: 'support@mistify.pl',
        PHONE: '+48 XXX XXX XXX',
        REGION: 'Великопольское воеводство'
    },
    
    // Социальные сети
    SOCIAL: {
        TELEGRAM: 'https://t.me/smurfhard',
        INSTAGRAM: '#',
        FACEBOOK: '#'
    }
};

// Настройки корзины
const CART_CONFIG = {
    MAX_QUANTITY: 10,
    ALLOW_MULTIPLE_QUANTITIES: true,
    SAVE_TO_LOCALSTORAGE: true,
    AUTO_UPDATE_PRICES: true,
    
    // Уведомления
    NOTIFICATIONS: {
        ADD_TO_CART: true,
        REMOVE_FROM_CART: true,
        QUANTITY_CHANGE: true,
        CART_EMPTY: true
    }
};

// Настройки товаров
const PRODUCTS_CONFIG = {
    ITEMS_PER_PAGE: 12,
    ENABLE_SEARCH: true,
    ENABLE_FILTERS: true,
    ENABLE_SORTING: true,
    
    // Сортировка
    SORT_OPTIONS: [
        { value: 'name', label: 'По названию', default: true },
        { value: 'price', label: 'По цене (возр.)' },
        { value: 'price_desc', label: 'По цене (убыв.)' },
        { value: 'newest', label: 'Сначала новые' },
        { value: 'popular', label: 'По популярности' }
    ],
    
    // Фильтры
    FILTERS: {
        STRENGTH: ['3mg', '6mg', '12mg', '18mg', '20mg'],
        CATEGORY: ['Фруктовые', 'Ягодные', 'Десертные', 'Ментоловые', 'Табачные']
    }
};

// Настройки платежей
const PAYMENT_CONFIG = {
    // Доступные методы оплаты
    METHODS: [
        {
            id: 'card',
            name: 'Банковская карта',
            icon: 'fa-credit-card',
            available: true,
            description: 'Visa, Mastercard, Mir'
        },
        {
            id: 'blik',
            name: 'BLIK',
            icon: 'fa-mobile-alt',
            available: true,
            description: 'Мгновенные платежи'
        },
        {
            id: 'cash',
            name: 'Наличные при получении',
            icon: 'fa-money-bill-wave',
            available: true,
            description: 'Оплата курьеру'
        },
        {
            id: 'transfer',
            name: 'Банковский перевод',
            icon: 'fa-university',
            available: false,
            description: 'Скоро будет доступно'
        }
    ],
    
    // Настройки карт
    CARD: {
        SUPPORTED_TYPES: ['visa', 'mastercard', 'mir'],
        CURRENCIES: ['PLN', 'EUR', 'USD']
    },
    
    // Настройки BLIK
    BLIK: {
        TIMEOUT: 120, // секунды
        CODE_LENGTH: 6
    }
};

// Настройки уведомлений
const NOTIFICATION_CONFIG = {
    POSITION: 'top-right',
    TIMEOUT: 5000,
    TYPES: {
        SUCCESS: {
            icon: 'fa-check-circle',
            color: '#27ae60'
        },
        ERROR: {
            icon: 'fa-exclamation-circle',
            color: '#e74c3c'
        },
        WARNING: {
            icon: 'fa-exclamation-triangle',
            color: '#f39c12'
        },
        INFO: {
            icon: 'fa-info-circle',
            color: '#3498db'
        }
    }
};

// Настройки темы
const THEME_CONFIG = {
    // Цветовая схема
    COLORS: {
        primary: {
            bg: '#1a1a1a',
            text: '#d9d9d9'
        },
        secondary: {
            bg: '#2a2a2a',
            text: '#b8b8b8'
        },
        accent: {
            gold: '#daa520',
            bronze: '#8b5a2b',
            dark: '#5a3921'
        },
        status: {
            success: '#27ae60',
            warning: '#f39c12',
            error: '#e74c3c',
            info: '#3498db'
        }
    },
    
    // Шрифты
    FONTS: {
        primary: "'Roboto Mono', monospace",
        secondary: "'Playfair Display', serif"
    },
    
    // Анимации
    ANIMATIONS: {
        enabled: true,
        duration: 300
    },
    
    // Тема по умолчанию
    DEFAULT_THEME: 'dark'
};

// Настройки localStorage
const STORAGE_CONFIG = {
    KEYS: {
        AUTH_TOKEN: 'authToken',
        USER_DATA: 'user',
        CART: 'cart',
        FAVORITES: 'favorites',
        SETTINGS: 'settings',
        THEME: 'theme'
    },
    
    // Время жизни данных (в днях)
    EXPIRY: {
        CART: 7,
        FAVORITES: 30,
        SETTINGS: 365
    }
};

// Настройки для разработки
const DEV_CONFIG = {
    DEBUG: true,
    LOG_REQUESTS: true,
    MOCK_DATA: false,
    
    // Тестовые данные
    TEST_USERS: {
        admin: {
            username: 'admin',
            password: 'admin123',
            role: 'admin'
        },
        customer: {
            username: 'customer',
            password: 'customer123',
            role: 'customer'
        }
    }
};

// Экспорт конфигурации
if (typeof module !== 'undefined' && module.exports) {
    // Для Node.js
    module.exports = {
        API_CONFIG,
        SHOP_CONFIG,
        CART_CONFIG,
        PRODUCTS_CONFIG,
        PAYMENT_CONFIG,
        NOTIFICATION_CONFIG,
        THEME_CONFIG,
        STORAGE_CONFIG,
        DEV_CONFIG
    };
} else {
    // Для браузера
    window.CONFIG = {
        API_CONFIG,
        SHOP_CONFIG,
        CART_CONFIG,
        PRODUCTS_CONFIG,
        PAYMENT_CONFIG,
        NOTIFICATION_CONFIG,
        THEME_CONFIG,
        STORAGE_CONFIG,
        DEV_CONFIG
    };
}

// Вспомогательные функции конфигурации
const ConfigHelper = {
    // Получить полный URL для API запроса
    getApiUrl(endpoint, id = null) {
        let url = `${API_CONFIG.BASE_URL}${endpoint}`;
        if (id) {
            url += `/${id}`;
        }
        return url;
    },
    
    // Получить настройки валюты
    getCurrencySettings() {
        return {
            symbol: SHOP_CONFIG.CURRENCY_SYMBOL,
            code: SHOP_CONFIG.CURRENCY,
            format: (amount) => `${amount} ${SHOP_CONFIG.CURRENCY_SYMBOL}`
        };
    },
    
    // Проверить доступность метода оплаты
    isPaymentMethodAvailable(methodId) {
        const method = PAYMENT_CONFIG.METHODS.find(m => m.id === methodId);
        return method ? method.available : false;
    },
    
    // Получить настройки уведомления по типу
    getNotificationSettings(type) {
        return NOTIFICATION_CONFIG.TYPES[type.toUpperCase()] || NOTIFICATION_CONFIG.TYPES.INFO;
    },
    
    // Получить ключ для localStorage
    getStorageKey(key) {
        return `mistify_${key}`;
    },
    
    // Проверить режим разработки
    isDevelopment() {
        return DEV_CONFIG.DEBUG || window.location.hostname === 'localhost';
    },
    
    // Логирование в development режиме
    log(...args) {
        if (this.isDevelopment() && DEV_CONFIG.DEBUG) {
            console.log('[Mistify]', ...args);
        }
    },
    
    // Логирование ошибок
    error(...args) {
        if (this.isDevelopment() && DEV_CONFIG.DEBUG) {
            console.error('[Mistify]', ...args);
        }
    }
};

// Добавляем хелпер в глобальную конфигурацию
if (typeof window !== 'undefined') {
    window.CONFIG.helper = ConfigHelper;
}

console.log('🔧 Mistify Shop Config loaded');