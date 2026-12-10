// ==================== MOBILE NAVIGATION TOGGLE ====================
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', isOpen);
        menuToggle.innerHTML = isOpen
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
}

// ==================== QUICK ORDER SIDE DRAWER & WHATSAPP CHECKOUT ====================
const WHATSAPP_NUMBER = '923391104219';

const orderOverlay = document.getElementById('orderOverlay');
const closeOrderModalBtn = document.getElementById('closeOrderModal');
const orderForm = document.getElementById('whatsappOrderForm');
const orderItemNameInput = document.getElementById('orderItemName');
const orderItemPriceEl = document.getElementById('orderItemPrice');
const cakeSizeGroup = document.getElementById('cakeSizeGroup');
const orderSizeSelect = document.getElementById('orderSize');
const orderQtyInput = document.getElementById('orderQty');
const qtyMinusBtn = document.getElementById('qtyMinus');
const qtyPlusBtn = document.getElementById('qtyPlus');

const customerNameInput = document.getElementById('customerName');
const customerPhoneInput = document.getElementById('customerPhone');
const customerAddressInput = document.getElementById('customerAddress');
const orderNotesInput = document.getElementById('orderNotes');

// Load saved customer info from localStorage for faster repeat orders
try {
    const savedCustomer = JSON.parse(localStorage.getItem('tch_customer_info') || '{}');
    if (savedCustomer.name) customerNameInput.value = savedCustomer.name;
    if (savedCustomer.phone) customerPhoneInput.value = savedCustomer.phone;
    if (savedCustomer.address) customerAddressInput.value = savedCustomer.address;
} catch (e) {}

function openOrderDrawer(productName, productPrice, productType) {
    orderItemNameInput.value = productName || 'Bakery Item';
    orderItemPriceEl.textContent = productPrice ? `Price: ${productPrice}` : '';
    orderQtyInput.value = 1;

    // Allow editing item name if user clicked a general/custom order button
    if (productType === 'custom') {
        orderItemNameInput.readOnly = false;
        orderItemNameInput.placeholder = 'Write cake or bakery item name...';
        cakeSizeGroup.style.display = 'block';
    } else if (productType === 'cake') {
        orderItemNameInput.readOnly = true;
        cakeSizeGroup.style.display = 'block';
    } else {
        orderItemNameInput.readOnly = true;
        cakeSizeGroup.style.display = 'none';
    }

    orderOverlay.classList.add('open');
    orderOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
        if (!customerNameInput.value) {
            customerNameInput.focus();
        } else {
            orderNotesInput.focus();
        }
    }, 220);
}

function closeOrderDrawer() {
    orderOverlay.classList.remove('open');
    orderOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// Attach click listener to all Order Now buttons
document.querySelectorAll('.open-order-modal').forEach(btn => {
    btn.addEventListener('click', () => {
        const product = btn.getAttribute('data-product');
        const price = btn.getAttribute('data-price');
        const type = btn.getAttribute('data-type');
        openOrderDrawer(product, price, type);
    });
});

if (closeOrderModalBtn) {
    closeOrderModalBtn.addEventListener('click', closeOrderDrawer);
}

if (orderOverlay) {
    orderOverlay.addEventListener('click', (e) => {
        if (e.target === orderOverlay) {
            closeOrderDrawer();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && orderOverlay.classList.contains('open')) {
        closeOrderDrawer();
    }
});

// Quantity Controls
if (qtyMinusBtn && qtyPlusBtn && orderQtyInput) {
    qtyMinusBtn.addEventListener('click', () => {
        const current = parseInt(orderQtyInput.value, 10) || 1;
        if (current > 1) orderQtyInput.value = current - 1;
    });

    qtyPlusBtn.addEventListener('click', () => {
        const current = parseInt(orderQtyInput.value, 10) || 1;
        if (current < 50) orderQtyInput.value = current + 1;
    });
}

// Submit Order & Redirect to WhatsApp
if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const item = orderItemNameInput.value.trim();
        const price = orderItemPriceEl.textContent.replace('Price: ', '').trim();
        const showSize = cakeSizeGroup.style.display !== 'none';
        const size = showSize ? orderSizeSelect.value : '';
        const qty = orderQtyInput.value.trim();
        const name = customerNameInput.value.trim();
        const phone = customerPhoneInput.value.trim();
        const address = customerAddressInput.value.trim();
        const notes = orderNotesInput.value.trim();

        // Save customer details for future convenience
        try {
            localStorage.setItem('tch_customer_info', JSON.stringify({ name, phone, address }));
        } catch (err) {}

        let message = `*NEW ORDER - THE CAKE HOUSE GUJRANWALA*\n`;
        message += `----------------------------------\n`;
        message += `*Item:* ${item}\n`;
        if (price) message += `*Price:* ${price}\n`;
        if (size) message += `*Size / Weight:* ${size}\n`;
        message += `*Quantity:* ${qty}\n`;
        message += `----------------------------------\n`;
        message += `*Customer Name:* ${name}\n`;
        message += `*Phone Number:* ${phone}\n`;
        message += `*Delivery Address:* ${address}\n`;
        if (notes) {
            message += `*Cake Message / Notes:* ${notes}\n`;
        }
        message += `----------------------------------\n`;
        message += `Please confirm my order. Thank you!`;

        const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        window.open(whatsappURL, '_blank', 'noopener');
        closeOrderDrawer();
    });
}
