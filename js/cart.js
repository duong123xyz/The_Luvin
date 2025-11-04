const LuvinCart = {
    items: [],
    addresses: [],
    
    init() {
        this.loadFromLocal();
        this.updateCartIcon();
        this.renderAddressBook();
    },
    
    addItem(order) {
        this.items.push(order);
        this.saveToLocal();
        this.updateCartIcon();
    },
    
    removeItem(orderId) {
        this.items = this.items.filter(item => item.id !== orderId);
        this.saveToLocal();
        this.updateCartIcon();
    },
    
    getItem(orderId) {
        return this.items.find(item => item.id === orderId);
    },
    
    clearCart() {
        this.items = [];
        this.saveToLocal();
        this.updateCartIcon();
    },

    getGrandTotal() {
        return this.items.reduce((total, order) => total + (order.summary ? order.summary.total : 0), 0);
    },

    addAddress(address) {
        const exists = this.addresses.some(a => a.name === address.name && a.phone === address.phone && a.address === address.address);
        if (!exists) {
            if (this.addresses.length === 0) {
                address.isDefault = true;
            }
            this.addresses.push(address);
            this.saveAddresses();
            this.renderAddressBook();
            return true;
        }
        return false;
    },

    updateAddress(addressId, updatedAddress) {
        const index = this.addresses.findIndex(a => a.id === addressId);
        if (index > -1) {
            this.addresses[index] = { ...this.addresses[index], ...updatedAddress };
            this.saveAddresses();
            this.renderAddressBook();
        }
    },
    
    removeAddress(addressId) {
        this.addresses = this.addresses.filter(a => a.id !== addressId);
        if (this.addresses.length > 0 && !this.addresses.some(a => a.isDefault)) {
            this.addresses[0].isDefault = true;
        }
        this.saveAddresses();
        this.renderAddressBook();
    },
    
    setDefaultAddress(addressId) {
        this.addresses.forEach(a => {
            a.isDefault = a.id === addressId;
        });
        this.saveAddresses();
        this.renderAddressBook();
        return this.addresses.find(a => a.id === addressId);
    },

    updateCartIcon() {
        const count = this.items.length;
        document.getElementById('floating-cart-count').textContent = count;
    },
    
    renderAddressBook() {
        const container = document.getElementById('address-book-list');
        container.innerHTML = '';
        
        if (this.addresses.length === 0) {
            container.innerHTML = `<p class="cart-empty-msg" style="padding: 10px 0;">Chưa có địa chỉ nào được lưu.</p>`;
            return;
        }
        
        this.addresses.forEach(addr => {
            const item = document.createElement('div');
            item.className = 'address-item';
            item.dataset.id = addr.id;
            if (addr.isDefault) {
                item.classList.add('selected');
            }
            item.innerHTML = `
                <div class="address-item-header">
                    <span>${addr.name} | ${addr.phone}</span>
                    ${addr.isDefault ? '<span class="default-badge"><i class="fas fa-check"></i> Mặc định</span>' : ''}
                </div>
                <div class="address-item-body">
                    ${addr.address}
                </div>
                <div class="address-item-actions">
                    <button type="button" class="address-action-btn edit-address-btn" data-id="${addr.id}">Sửa</button>
                    <button type="button" class="address-action-btn delete-address-btn" data-id="${addr.id}">Xoá</button>
                    ${!addr.isDefault ? `<button type="button" class="address-action-btn set-default-address-btn" data-id="${addr.id}">Đặt làm mặc định</button>` : ''}
                </div>
            `;
            container.appendChild(item);
        });
    },
    
    saveToLocal() {
        localStorage.setItem('luvinCart', JSON.stringify(this.items));
    },
    
    loadFromLocal() {
        this.items = JSON.parse(localStorage.getItem('luvinCart') || '[]');
    },
    
    saveAddresses() {
        localStorage.setItem('luvinSavedAddresses', JSON.stringify(this.addresses));
    },
    
    loadAddresses() {
        this.addresses = JSON.parse(localStorage.getItem('luvinSavedAddresses') || '[]');
    }
};
