// Система оплаты
class PaymentSystem {
    constructor() {
        this.paymentMethods = {
            card: {
                name: 'Банковская карта',
                icon: 'fa-credit-card',
                available: true
            },
            blik: {
                name: 'BLIK',
                icon: 'fa-mobile-alt',
                available: true
            },
            cash: {
                name: 'Наличные при получении',
                icon: 'fa-money-bill-wave',
                available: true
            }
        };
    }

    async processPayment(orderId, paymentMethod, paymentData) {
        try {
            const paymentResult = await api.createPayment({
                orderId,
                method: paymentMethod,
                ...paymentData
            });

            if (paymentResult.success) {
                this.showPaymentSuccess(paymentResult);
                return true;
            } else {
                throw new Error(paymentResult.error || 'Ошибка оплаты');
            }
        } catch (error) {
            this.showPaymentError(error.message);
            return false;
        }
    }

    showPaymentSuccess(result) {
        // Показываем страницу успешной оплаты
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.innerHTML = `
                <div class="payment-success">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>Оплата прошла успешно!</h3>
                    <p>Ваш заказ №${result.orderId} принят в обработку</p>
                    <div class="order-details">
                        <p><strong>Сумма:</strong> ${result.amount} ${SHOP_CONFIG.CURRENCY}</p>
                        <p><strong>Способ оплаты:</strong> ${result.paymentMethod}</p>
                    </div>
                    <button class="btn btn-primary" onclick="closePaymentModal()">Понятно</button>
                </div>
            `;
        }
    }

    showPaymentError(message) {
        const errorElement = document.getElementById('paymentError');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
}

const paymentSystem = new PaymentSystem();