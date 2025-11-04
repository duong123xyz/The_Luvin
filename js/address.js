function openAddressModal(addressId = null) {
    const modal = document.getElementById('address-modal');
    const form = document.getElementById('address-form');
    const title = document.getElementById('address-modal-title');
    form.reset();
    document.getElementById('address-edit-id').value = '';
    
    if (addressId) {
        const addr = LuvinCart.addresses.find(a => a.id === addressId);
        if (addr) {
            title.textContent = 'Cập nhật địa chỉ';
            document.getElementById('address-edit-id').value = addr.id;
            document.getElementById('address-modal-name').value = addr.name;
            document.getElementById('address-modal-phone').value = addr.phone;
            document.getElementById('address-modal-address').value = addr.address;
        }
    } else {
        title.textContent = 'Thêm địa chỉ mới';
    }
    
    modal.style.display = 'flex';
}

function closeAddressModal() {
    document.getElementById('address-modal').style.display = 'none';
}

function fillFormWithAddress(address) {
    if (address) {
        document.getElementById('customer-name').value = address.name;
        document.getElementById('customer-phone').value = address.phone;
        document.getElementById('customer-address').value = address.address;
    }
}

document.getElementById('add-new-address-btn').addEventListener('click', () => openAddressModal());

document.getElementById('cancel-address-modal-btn').addEventListener('click', closeAddressModal);

document.getElementById('address-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('address-modal-name').value.trim();
    const phone = document.getElementById('address-modal-phone').value.trim();
    const address = document.getElementById('address-modal-address').value.trim();
    const editId = document.getElementById('address-edit-id').value;
    
    if (!name || !phone || !address) {
        showToast('Vui lòng điền đầy đủ thông tin.', false);
        return;
    }
    
    const newAddress = { id: editId || new Date().toISOString(), name, phone, address, isDefault: false };
    
    if (editId) {
        LuvinCart.updateAddress(editId, newAddress);
        showToast('✅ Cập nhật địa chỉ thành công!');
    } else {
        LuvinCart.addAddress(newAddress);
        showToast('✅ Đã lưu địa chỉ mới!');
    }
    
    closeAddressModal();
});

document.getElementById('address-book-list').addEventListener('click', (e) => {
    const item = e.target.closest('.address-item');
    const btn = e.target.closest('.address-action-btn');
    
    if (btn) {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (btn.classList.contains('edit-address-btn')) {
            openAddressModal(id);
        } else if (btn.classList.contains('delete-address-btn')) {
            if (confirm('Bạn có chắc muốn xoá địa chỉ này?')) {
                LuvinCart.removeAddress(id);
                showToast('Đã xoá địa chỉ.');
            }
        } else if (btn.classList.contains('set-default-address-btn')) {
            const addr = LuvinCart.setDefaultAddress(id);
            fillFormWithAddress(addr);
            showToast('Đã đặt làm mặc định.');
        }
    } else if (item) {
        const id = item.dataset.id;
        const addr = LuvinCart.setDefaultAddress(id);
        fillFormWithAddress(addr);
    }
});
