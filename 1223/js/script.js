// Данные корзины
let cart = [];
let cartCount = 0;
let cartTotal = 0;

// Элементы DOM
const cartButton = document.getElementById('cartButton');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotalElement = document.getElementById('cartTotal');
const cartCountElement = document.querySelector('.cart-count');

// Основная функция инициализации
function init() {
    loadCartFromStorage();
    setupEventListeners();
    loadProducts();
}

// Настройка всех обработчиков событий
function setupEventListeners() {
    // Корзина
    if (cartButton) {
        cartButton.addEventListener('click', function(e) {
            e.preventDefault();
            cartModal.style.display = 'block';
        });
    }

    if (closeCart) {
        closeCart.addEventListener('click', function() {
            cartModal.style.display = 'none';
        });
    }

    // Клик вне модального окна
    window.addEventListener('click', function(e) {
        if (e.target === cartModal) {
            cartModal.style.display = 'none';
        }
    });

    // Плавная прокрутка
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '#!') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            } else {
                e.preventDefault();
            }
        });
    });

    // Предотвращаем действие для ссылок с #
    document.querySelectorAll('a[href="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
        });
    });
}

// Функции корзины
function addToCart(productId, productName, productPrice) {
    console.log('Adding to cart:', productId, productName, productPrice);
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: parseFloat(productPrice),
            quantity: 1
        });
    }
    
    updateCart();
    
    // Анимация кнопки
    const button = document.querySelector(`[data-id="${productId}"]`);
    if (button) {
        button.classList.add('added-to-cart');
        setTimeout(() => button.classList.remove('added-to-cart'), 300);
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function changeQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    // Обновляем счетчик
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    if (cartCountElement) {
        cartCountElement.textContent = cartCount;
    }
    
    // Обновляем общую сумму
    cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    if (cartTotalElement) {
        cartTotalElement.textContent = cartTotal;
    }
    
    // Обновляем список товаров
    updateCartItems();
    
    // Сохраняем в localStorage
    saveCartToStorage();
}

function updateCartItems() {
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Корзина пуста</div>';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price} zł × ${item.quantity}</div>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn minus" onclick="changeQuantity(${item.id}, -1)">-</button>
                <span class="cart-item-quantity">${item.quantity}</span>
                <button class="quantity-btn plus" onclick="changeQuantity(${item.id}, 1)">+</button>
                <button class="remove-from-cart" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function proceedToCheckout() {
    if (cart.length === 0) {
        alert('Корзина пуста!');
        return;
    }
    
    const orderText = `Заказ из Mistify Shop:%0A%0A` +
        cart.map(item => `✅ ${item.name} × ${item.quantity} = ${item.price * item.quantity} zł`).join('%0A') +
        `%0A%0AИтого: ${cartTotal} zł%0A%0A` +
        `Адрес доставки: [укажите адрес]%0A` +
        `Способ оплаты: [выберите способ]`;
    
    window.open(`https://t.me/smurfhard?text=${orderText}`, '_blank');
}

// Загрузка товаров
function loadProducts() {
    try {
        const products = [
            {
                id: 1,
                name: "ELF LIQ - Арктическая ягода",
                price: 45,
                description: "Освежающая смесь лесных ягод с мятным послевкусием",
                strength: "3mg",
                image: "https://via.placeholder.com/250x250?text=Arctic+Berry"
            },
            {
                id: 2,
                name: "ELF LIQ - Манго Танго",
                price: 45,
                description: "Сочный спелый манго с тропическими нотками",
                strength: "6mg",
                image: "https://via.placeholder.com/250x250?text=Mango+Tango"
            },
            {
                id: 3,
                name: "ELF LIQ - Ванильный крем",
                price: 45,
                description: "Нежный ванильный крем с печеньем",
                strength: "3mg",
                image: "https://via.placeholder.com/250x250?text=Vanilla+Custard"
            },
            {
                id: 4,
                name: "ELF LIQ - Личи Лед",
                price: 45,
                description: "Экзотический личи с охлаждающим эффектом",
                strength: "6mg",
                image: "https://via.placeholder.com/250x250?text=Lychee+Ice"
            }
        ];

        displayProducts(products);
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
    }
}

function displayProducts(products) {
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return;
    
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
                <div class="product-overlay">
                    <button class="btn-quickview" onclick="quickView(${product.id})">Быстрый просмотр</button>
                    <button class="btn-order-now" onclick="orderProduct('${product.name}', ${product.price})">
                        <i class="fab fa-telegram"></i> Заказать
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-meta">
                    <span class="product-price">${product.price} zł</span>
                    <span class="product-nic">Крепость: ${product.strength}</span>
                </div>
                <button class="btn-add-to-cart" 
                    onclick="addToCart(${product.id}, '${product.name}', ${product.price})">
                    В корзину
                </button>
            </div>
        </div>
    `).join('');
}

function quickView(productId) {
    alert('Для заказа и подробной информации напишите @smurfhard в Telegram');
}

function orderProduct(productName, productPrice) {
    const orderText = `Заказ из Mistify Shop:%0A%0A` +
        `✅ ${productName} - ${productPrice} zł%0A%0A` +
        `Количество: 1%0A` +
        `Адрес доставки: [укажите адрес]%0A` +
        `Способ оплаты: [выберите способ]`;
    
    window.open(`https://t.me/smurfhard?text=${orderText}`, '_blank');
}

// LocalStorage
function saveCartToStorage() {
    localStorage.setItem('mistifyCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    try {
        const savedCart = localStorage.getItem('mistifyCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCart();
        }
    } catch (error) {
        console.error('Ошибка загрузки корзины:', error);
        cart = [];
    }
}

// Глобальные функции для onclick
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;
window.proceedToCheckout = proceedToCheckout;
window.quickView = quickView;
window.orderProduct = orderProduct;

// Запуск при полной загрузке страницы
window.addEventListener('load', init);
// Добавь в конец script.js
document.addEventListener('DOMContentLoaded', function() {
    // Обработчик для главной кнопки
    document.querySelectorAll('.nav a[href="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    });
});
// Система пользователей для покупателей
class UserSystem {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentCustomer')) || null;
        this.customers = JSON.parse(localStorage.getItem('mistifyCustomers')) || [];
        this.orders = JSON.parse(localStorage.getItem('customerOrders')) || [];
    }

    register(email, password, name) {
        // Регистрация нового пользователя
    }

    login(email, password) {
        // Вход пользователя
    }

    saveOrder(orderData) {
        // Сохранение заказа пользователя
    }

    getOrderHistory() {
        // История заказов пользователя
    }
}
// Главный файл инициализации
document.addEventListener('DOMContentLoaded', function() {
    // Инициализация систем
    productSystem.loadProducts();
    
    // Настройка поиска
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            productSystem.searchProducts(e.target.value);
        });
    }

    // Настройка сортировки
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            productSystem.sortProducts(e.target.value);
        });
    }

    // Проверка авторизации
    checkAuthStatus();
});

// Функции для модальных окон
function openCartModal() {
    document.getElementById('cartModal').style.display = 'block';
}

function closeCartModal() {
    document.getElementById('cartModal').style.display = 'none';
}

function proceedToCheckout() {
    cart.checkout();
}

function checkAuthStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userIcon = document.getElementById('userIcon');
    
    if (user && userIcon) {
        userIcon.innerHTML = `<i class="fas fa-user-check"></i>`;
        userIcon.title = `Привет, ${user.username}`;
    }
}

// Глобальные функции
window.addToCart = (product) => cart.addToCart(product);
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.proceedToCheckout = proceedToCheckout;