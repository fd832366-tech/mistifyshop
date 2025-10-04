// Система корзины
class CartSystem {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart')) || [];
        this.init();
    }

    init() {
        this.updateCartUI();
    }

    addToCart(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                strength: product.strength,
                quantity: quantity
            });
        }
        
        this.saveCart();
        this.updateCartUI();
        this.showNotification(`Товар "${product.name}" добавлен в корзину`);
    }

    removeFromCart(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartUI();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.saveCart();
                this.updateCartUI();
            }
        }
    }

    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartUI();
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getDeliveryCost() {
        const total = this.getTotal();
        return total >= SHOP_CONFIG.FREE_DELIVERY_MIN ? 0 : SHOP_CONFIG.DELIVERY_COST;
    }

    getFinalTotal() {
        return this.getTotal() + this.getDeliveryCost();
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    updateCartUI() {
        const cartCount = this.items.reduce((count, item) => count + item.quantity, 0);
        const cartTotal = this.getTotal();
        
        // Обновляем счетчик корзины
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = cartCount;
        }

        // Обновляем модальное окно корзины
        this.updateCartModal();
    }

    updateCartModal() {
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        
        if (!cartItems) return;

        if (this.items.length === 0) {
            cartItems.innerHTML = '<div class="empty-cart">Корзина пуста</div>';
            if (cartTotal) cartTotal.textContent = '0';
            return;
        }

        cartItems.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-meta">${item.strength}</div>
                    <div class="cart-item-price">${item.price} ${SHOP_CONFIG.CURRENCY} × ${item.quantity}</div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    </div>
                    <button class="remove-btn" onclick="cart.removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        if (cartTotal) {
            cartTotal.textContent = this.getFinalTotal();
        }
    }

    async checkout() {
        if (this.items.length === 0) {
            this.showNotification('Корзина пуста!', 'error');
            return;
        }

        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            this.showNotification('Пожалуйста, войдите в систему для оформления заказа', 'error');
            openLoginModal();
            return;
        }

        try {
            const orderData = {
                items: this.items,
                total: this.getFinalTotal(),
                deliveryCost: this.getDeliveryCost(),
                subtotal: this.getTotal()
            };

            const result = await api.createOrder(orderData);
            this.showNotification('Заказ успешно создан!', 'success');
            this.clearCart();
            
            // Перенаправляем на страницу оплаты
            openPaymentModal(result.order.id, result.order.total);
            
        } catch (error) {
            this.showNotification('Ошибка при создании заказа: ' + error.message, 'error');
        }
    }

    showNotification(message, type = 'success') {
        // Реализация уведомлений
        const notification = document.getElementById('notification');
        if (notification) {
            notification.textContent = message;
            notification.className = `notification ${type}`;
            notification.style.display = 'block';
            
            setTimeout(() => {
                notification.style.display = 'none';
            }, 3000);
        }
    }
}

const cart = new CartSystem();