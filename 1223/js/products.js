// Система товаров
class ProductSystem {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.productsPerPage = 8;
    }

    async loadProducts() {
        try {
            this.products = await api.getProducts();
            this.filteredProducts = this.products;
            this.displayProducts();
        } catch (error) {
            console.error('Error loading products:', error);
            document.getElementById('productGrid').innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Ошибка загрузки товаров. Пожалуйста, попробуйте позже.</p>
                </div>
            `;
        }
    }

    displayProducts() {
        const productGrid = document.getElementById('productGrid');
        if (!productGrid) return;

        if (this.filteredProducts.length === 0) {
            productGrid.innerHTML = '<div class="empty-state">Товары не найдены</div>';
            return;
        }

        const startIndex = (this.currentPage - 1) * this.productsPerPage;
        const endIndex = startIndex + this.productsPerPage;
        const productsToShow = this.filteredProducts.slice(startIndex, endIndex);

        productGrid.innerHTML = productsToShow.map(product => `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/250x250?text=No+Image'">
                    <div class="product-overlay">
                        <button class="btn-quickview" onclick="productSystem.quickView(${product.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-favorite" onclick="productSystem.toggleFavorite(${product.id})">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-desc">${product.description}</p>
                    <div class="product-meta">
                        <span class="product-price">${product.price} ${SHOP_CONFIG.CURRENCY}</span>
                        <span class="product-nic">${product.strength}</span>
                    </div>
                    <div class="product-actions">
                        <button class="btn-add-to-cart" onclick="cart.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                            <i class="fas fa-cart-plus"></i> В корзину
                        </button>
                        <button class="btn-buy-now" onclick="productSystem.buyNow(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                            <i class="fas fa-bolt"></i> Купить сейчас
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        this.updatePagination();
    }

    buyNow(product) {
        cart.clearCart();
        cart.addToCart(product);
        openCartModal();
    }

    quickView(productId) {
        const product = this.products.find(p => p.id === productId);
        if (product) {
            openQuickViewModal(product);
        }
    }

    searchProducts(query) {
        const searchTerm = query.toLowerCase();
        this.filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );
        this.currentPage = 1;
        this.displayProducts();
    }

    sortProducts(criteria) {
        switch(criteria) {
            case 'price':
                this.filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price_desc':
                this.filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                this.filteredProducts = [...this.products];
        }
        this.currentPage = 1;
        this.displayProducts();
    }

    updatePagination() {
        const loadMore = document.getElementById('loadMore');
        if (!loadMore) return;

        const totalPages = Math.ceil(this.filteredProducts.length / this.productsPerPage);
        
        if (this.currentPage < totalPages) {
            loadMore.style.display = 'block';
        } else {
            loadMore.style.display = 'none';
        }
    }

    loadMoreProducts() {
        this.currentPage++;
        this.displayProducts();
    }
}

const productSystem = new ProductSystem();