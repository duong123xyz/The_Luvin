'use strict';

function formatCurrency(value) {
    if (isNaN(value)) value = 0;
    return value.toLocaleString('vi-VN') + '₫';
}

function showToast(message, isSuccess = true) {
    const toast = document.getElementById('toast-notification');
    toast.textContent = message;
    toast.className = 'toast-notification';
    toast.classList.add(isSuccess ? 'success' : 'error');
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function createOptionItem(option, category) {
    const item = document.createElement('div');
    item.className = 'option-item';
    item.dataset.id = option.id;
    item.dataset.category = category;
    item.dataset.price = option.price;
    item.dataset.label = option.label;
    
    if (category === 'background') {
        item.dataset.image = option.image;
    }

    const thumbnail = document.createElement('div');
    thumbnail.className = 'option-thumbnail';
    
    if (category === 'background') {
        thumbnail.style.backgroundImage = `url('${option.image}')`;
    } else {
        const img = document.createElement('img');
        img.src = option.image;
        img.alt = option.label;
        img.loading = 'lazy';
        img.decoding = 'async';
        thumbnail.appendChild(img);
    }

    const name = document.createElement('div');
    name.className = 'option-name';
    name.textContent = option.label;

    item.appendChild(thumbnail);
    item.appendChild(name);

    if (option.price > 0) {
        const price = document.createElement('div');
        price.className = 'option-price';
        price.textContent = `+${formatCurrency(option.price)}`;
        item.appendChild(price);
        item.title = `Phụ phí: +${formatCurrency(option.price)}`;
    }
    
    if (category === 'accessory' || category === 'pet' || category === 'hat' || category === 'specialOutfit') {
        const quantityContainer = document.createElement('div');
        quantityContainer.className = 'option-quantity';
        quantityContainer.style.display = 'none';
        
        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'quantity-btn minus';
        minusBtn.textContent = '–';
        minusBtn.setAttribute('aria-label', 'Giảm số lượng');
        minusBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const input = quantityContainer.querySelector('.quantity-input');
            if (parseInt(input.value) > 1) {
                input.value = parseInt(input.value) - 1;
                updateQuantity(input, item, option);
            }
        });
        
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'quantity-input';
        input.value = '1';
        input.min = '1';
        input.max = '10';
        input.setAttribute('aria-label', 'Số lượng');
        input.addEventListener('change', function(e) {
            e.stopPropagation();
            updateQuantity(this, item, option);
        });
        
        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'quantity-btn plus';
        plusBtn.textContent = '+';
        plusBtn.setAttribute('aria-label', 'Tăng số lượng');
        plusBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const input = quantityContainer.querySelector('.quantity-input');
            input.value = parseInt(input.value) + 1;
            updateQuantity(input, item, option);
        });
        
        quantityContainer.appendChild(minusBtn);
        quantityContainer.appendChild(input);
        quantityContainer.appendChild(plusBtn);
        item.appendChild(quantityContainer);
    }

    return item;
}

function createClothingOption(option, type, characterId) {
    const item = document.createElement('div');
    item.className = 'clothing-option';
    item.dataset.id = option.id;
    item.dataset.type = type;
    item.dataset.character = characterId;
    item.dataset.label = option.label;
    
    const thumbnail = document.createElement('div');
    thumbnail.className = 'clothing-thumbnail';
    const img = document.createElement('img');
    img.src = option.image;
    img.alt = option.label;
    img.loading = 'lazy';
    img.decoding = 'async';
    thumbnail.appendChild(img);
    
    const name = document.createElement('div');
    name.className = 'clothing-name';
    name.textContent = option.label;
    
    item.appendChild(thumbnail);
    item.appendChild(name);
    
    return item;
}

function updateQuantity(input, item, option) {
    const value = parseInt(input.value);
    if (isNaN(value)) {
        input.value = 1;
        item.dataset.quantity = 1;
    } else {
        if (value < 1) input.value = 1;
        else if (value > 10) input.value = 10;
        item.dataset.quantity = input.value;
    }
    updateOrderSummary();
}

function renderOptions(container, options, category) {
    container.innerHTML = '';
    options.forEach(option => {
        const item = createOptionItem(option, category);
        container.appendChild(item);
    });
}

function renderClothingOptions(container, options, type, characterId) {
    container.innerHTML = '';
    options.forEach(option => {
        const item = createClothingOption(option, type, characterId);
        container.appendChild(item);
    });
}

function createHairOptions() {
    const container = document.getElementById('hair-options-container');
    container.innerHTML = '';
    
    const maleHairBox = document.createElement('div');
    maleHairBox.className = 'hair-option-box';
    maleHairBox.innerHTML = `
        <div class="hair-option-title">Tóc nhân vật nam</div>
        <div class="options-grid" id="male-hair-grid"></div>
    `;
    container.appendChild(maleHairBox);
    
    const femaleHairBox = document.createElement('div');
    femaleHairBox.className = 'hair-option-box';
    femaleHairBox.innerHTML = `
        <div class="hair-option-title">Tóc nhân vật nữ</div>
        <div class="options-grid" id="female-hair-grid"></div>
    `;
    container.appendChild(femaleHairBox);
    
    renderOptions(document.getElementById('male-hair-grid'), productOptions.maleHairs, 'hair');
    renderOptions(document.getElementById('female-hair-grid'), productOptions.femaleHairs, 'hair');
}

function initOptions() {
    updateBackgroundOptions();
    renderOptions(document.getElementById('face-grid'), productOptions.faces, 'face');
    renderOptions(document.getElementById('hat-grid'), productOptions.hats, 'hat');
    renderOptions(document.getElementById('special-outfit-grid'), productOptions.specialOutfits, 'specialOutfit');
    renderOptions(document.getElementById('accessory-grid'), productOptions.accessories, 'accessory');
    renderOptions(document.getElementById('pet-grid'), productOptions.pets, 'pet');
    createHairOptions();
}

function updateVersionDescription(frameSize, version) {
    const container = document.getElementById('version-description');
    const details = versionDetails[frameSize]?.[version];
    
    if (!details) {
        container.style.display = 'none';
        return;
    }
    
    let html = `
        <h3>Version ${version} (Khung ${frameSize}cm)</h3>
        <div class="version-price">${details.price}</div>
        <p>(Chưa gồm phí ship)</p>
        <ul class="version-includes">
    `;
    details.includes.forEach(item => { html += `<li>${item}</li>`; });
    html += `</ul>`;
    container.innerHTML = html;
    container.style.display = 'block';
}

function updateCharacterDisplay() {
    const container = document.getElementById('character-container');
    const version = document.getElementById('version-select').value;
    container.innerHTML = '';
    
    for (let i = 1; i <= parseInt(version); i++) {
        let title = `Nhân vật ${i}`;
        if (version === '1') title = 'Nhân vật duy nhất';
        if (version === '2') title = `Nhân vật ${i} (${i === 1 ? 'bên trái' : 'bên phải'})`;
        
        container.innerHTML += characterTemplate(i.toString(), title);
    }
    
    for (let i = 1; i <= parseInt(version); i++) {
        renderClothingOptions(document.getElementById(`shirt-grid-${i}`), productOptions.shirts, 'shirt', i.toString());
        renderClothingOptions(document.getElementById(`pants-grid-${i}`), productOptions.pants, 'pants', i.toString());
    }
}

function updateVersionOptions() {
    const frameSize = document.getElementById('frame-size-select').value;
    const versionSelect = document.getElementById('version-select');
    const availableVersions = frameVersionPrices[frameSize];
    
    const currentVersion = versionSelect.value;
    
    versionSelect.innerHTML = '';
    
    if (frameSize === '23x23') {
        versionSelect.disabled = false;
        versionSelect.innerHTML = `
            <option value="1">Version 1 - 1 Lego (Nhân vật)</option>
            <option value="2">Version 2 - 2 Lego (Nhân vật)</option>
            <option value="3">Version 3 - 3 Lego (Nhân vật)</option>
            <option value="4">Version 4 - 4 Lego (Nhân vật)</option>
            <option value="5">Version 5 - 5 Lego (Nhân vật)</option>
        `;
        versionSelect.value = availableVersions[currentVersion] ? currentVersion : '1';
    } else if (frameSize === '14.8x21') {
        versionSelect.disabled = false;
        versionSelect.innerHTML = `
            <option value="1">Version 1 - 1 Lego (Nhân vật)</option>
            <option value="2">Version 2 - 2 Lego (Nhân vật)</option>
        `;
        versionSelect.value = availableVersions[currentVersion] ? currentVersion : '1';
    } else { // Cho 15x15
        versionSelect.disabled = true;
        versionSelect.innerHTML = `<option value="1">Version 1 - 1 Lego (Nhân vật)</option>`;
        versionSelect.value = '1';
    }
    
    versionSelect.dispatchEvent(new Event('change'));
}

function updateBackgroundOptions() {
    const frameSize = document.getElementById('frame-size-select').value;
    const backgroundGrid = document.getElementById('background-grid');
    const previewContainer = document.getElementById('preview-container');
    
    const backgrounds = productOptions.backgrounds[frameSize] || [];
    renderOptions(backgroundGrid, backgrounds, 'background');
    
    let selectedBg = backgroundGrid.querySelector('.option-item.selected');
    if (!selectedBg && backgrounds.length > 0) {
        // *** SỬA ĐỔI: Không tự động chọn, để khách tự chọn ***
        // selectedBg = backgroundGrid.querySelector('.option-item');
        // selectedBg.classList.add('selected');
    }
    
    if (selectedBg) {
        const imageUrl = selectedBg.dataset.image;
        document.querySelectorAll('.main-image').forEach(img => {
            img.src = imageUrl;
        });
    }

    previewContainer.classList.remove('aspect-square', 'aspect-a5');
    if (frameSize === '14.8x21') {
        previewContainer.classList.add('aspect-a5');
    } else {
        previewContainer.classList.add('aspect-square');
    }
}

document.getElementById('frame-size-select').addEventListener('change', function() {
    updateVersionOptions();
    updateBackgroundOptions();
    updateOrderSummary(); // === THÊM MỚI: Kích hoạt lưu khi đổi khung ===
});

document.getElementById('version-select').addEventListener('change', function() {
    const frameSize = document.getElementById('frame-size-select').value;
    const version = this.value;
    
    updateVersionDescription(frameSize, version);
    updateCharacterDisplay();
    
    const maxFaces = version;
    document.getElementById('face-selection-info').textContent = `(Chọn tối đa ${maxFaces} khuôn mặt)`;
    
    // *** SỬA ĐỔI: Reset quần áo khi đổi version (Rule 1.4) ***
    document.querySelectorAll('#clothing-section .clothing-option.selected').forEach(el => el.classList.remove('selected'));
    
    const limitedCategories = [
        { selector: '#face-grid .option-item.selected', max: maxFaces },
        { selector: '#hair-options-container .option-item.selected', max: maxFaces },
        { selector: '#hat-grid .option-item.selected', max: maxFaces },
        { selector: '#special-outfit-grid .option-item.selected', max: maxFaces }
    ];

    limitedCategories.forEach(cat => {
        const selectedItems = document.querySelectorAll(cat.selector);
        if (selectedItems.length > cat.max) {
            for (let i = cat.max; i < selectedItems.length; i++) {
                selectedItems[i].classList.remove('selected');
                const quantityContainer = selectedItems[i].querySelector('.option-quantity');
                if (quantityContainer) quantityContainer.style.display = 'none';
            }
        }
    });
    
    // *** SỬA ĐỔI: Xóa hàm updateClothingSectionState() ***
    
    updateOrderSummary();
});


// *** SỬA ĐỔI: Hàm xử lý logic chọn quần áo MỚI (Rule 1) ***
/**
 * Xử lý tất cả các click cho quần áo miễn phí và đặc biệt.
 * @param {HTMLElement} clickedItem - Element được click (.clothing-option hoặc .option-item)
 */
function handleClothingSelection(clickedItem) {
    const version = parseInt(document.getElementById('version-select').value);
    const maxSelections = version;
    
    const wasSelected = clickedItem.classList.contains('selected');
    const isSpecial = clickedItem.dataset.category === 'specialOutfit';
    const isFree = clickedItem.classList.contains('clothing-option');
    const charId = clickedItem.dataset.character; // Chỉ có khi isFree
    
    if (wasSelected) {
        // --- XỬ LÝ BỎ CHỌN ---
        clickedItem.classList.remove('selected');
        if (isSpecial) {
            const quantityContainer = clickedItem.querySelector('.option-quantity');
            if (quantityContainer) quantityContainer.style.display = 'none';
            delete clickedItem.dataset.quantity;
        }
    } else {
        // --- XỬ LÝ CHỌN MỚI ---
        
        // 1. Lấy trạng thái hiện tại
        const freeChars = new Set();
        document.querySelectorAll('#clothing-section .clothing-option.selected').forEach(el => {
            freeChars.add(el.dataset.character);
        });
        const specialItems = document.querySelectorAll('#special-outfit-grid .option-item.selected');
        const specialCount = specialItems.length;
        let currentTotalSelections = freeChars.size + specialCount;
        
        // 2. Kiểm tra xem lựa chọn này có thêm 1 "set" mới vào tổng không
        const addsNewSet = (isSpecial) || (isFree && !freeChars.has(charId));
        
        // 3. Xử lý logic xung đột & giới hạn
        if (version === 1) {
            // Rule 1.1: Luôn thay thế
            if (isSpecial) {
                // Bỏ chọn TẤT CẢ đồ miễn phí
                document.querySelectorAll('#clothing-section .clothing-option.selected').forEach(el => el.classList.remove('selected'));
                // Bỏ chọn đồ đặc biệt *khác* (nếu có)
                document.querySelectorAll('#special-outfit-grid .option-item.selected').forEach(el => {
                    if (el !== clickedItem) {
                        el.classList.remove('selected');
                        const qty = el.querySelector('.option-quantity');
                        if (qty) qty.style.display = 'none';
                        delete el.dataset.quantity;
                    }
                });
            } else if (isFree) {
                // Bỏ chọn TẤT CẢ đồ đặc biệt
                document.querySelectorAll('#special-outfit-grid .option-item.selected').forEach(el => {
                    el.classList.remove('selected');
                    const qty = el.querySelector('.option-quantity');
                    if (qty) qty.style.display = 'none';
                    delete el.dataset.quantity;
                });
                // Bỏ chọn đồ miễn phí của char khác (nếu có)
                document.querySelectorAll('#clothing-section .clothing-option.selected').forEach(el => {
                    if (el.dataset.character !== charId) el.classList.remove('selected');
                });
            }
        } else if (addsNewSet && currentTotalSelections >= maxSelections) {
            // Rule 1.2 & 1.3: Đã đầy, thực hiện thay thế (Ưu tiên thay thế đồ miễn phí)
            if (isSpecial) {
                // Click Special -> Thay thế 1 Free (nếu có)
                const firstFreeCharId = freeChars.values().next().value;
                if (firstFreeCharId) {
                    document.querySelectorAll(`.clothing-option[data-character="${firstFreeCharId}"]`).forEach(el => el.classList.remove('selected'));
                } else {
                    // Không có Free, thay thế 1 Special
                    const firstSpecial = document.querySelector('#special-outfit-grid .option-item.selected');
                    if (firstSpecial) {
                        firstSpecial.classList.remove('selected');
                        const qty = firstSpecial.querySelector('.option-quantity');
                        if (qty) qty.style.display = 'none';
                        delete firstSpecial.dataset.quantity;
                    }
                }
            } else if (isFree) {
                // Click Free -> Thay thế 1 Special (nếu có)
                const firstSpecial = document.querySelector('#special-outfit-grid .option-item.selected');
                if (firstSpecial) {
                    firstSpecial.classList.remove('selected');
                    const qty = firstSpecial.querySelector('.option-quantity');
                    if (qty) qty.style.display = 'none';
                    delete firstSpecial.dataset.quantity;
                } else {
                    // Không có Special, thay thế 1 Free (của char khác)
                    const firstFreeCharId = freeChars.values().next().value;
                    if (firstFreeCharId && firstFreeCharId !== charId) {
                        document.querySelectorAll(`.clothing-option[data-character="${firstFreeCharId}"]`).forEach(el => el.classList.remove('selected'));
                    }
                }
            }
        }
        
        // 4. Thực hiện lựa chọn
        clickedItem.classList.add('selected');
        
        if (isSpecial) {
            const quantityContainer = clickedItem.querySelector('.option-quantity');
            if (quantityContainer) {
                quantityContainer.style.display = 'flex';
                if (!clickedItem.dataset.quantity) clickedItem.dataset.quantity = '1';
            }
        } else if (isFree) {
            // Bỏ chọn các item cùng loại, cùng nhân vật
            const type = clickedItem.dataset.type;
            document.querySelectorAll(`.clothing-option[data-type="${type}"][data-character="${charId}"]`).forEach(sib => {
                if (sib !== clickedItem) sib.classList.remove('selected');
            });
        }
    }
    
    // 5. Cập nhật tóm tắt
    updateOrderSummary();
}


// *** SỬA ĐỔI: Listener sự kiện CLICK chính (Rule 4.4) ***
document.addEventListener('click', function(e) {
    // --- LOGIC MỚI CHO QUẦN ÁO ---
    const clothingOption = e.target.closest('.clothing-option');
    const specialOutfitOption = e.target.closest('.option-item[data-category="specialOutfit"]');

    if (clothingOption) {
        e.stopPropagation(); // Ngăn các handler khác
        handleClothingSelection(clothingOption);
        return;
    }
    
    if (specialOutfitOption) {
        e.stopPropagation(); // Ngăn các handler khác
        handleClothingSelection(specialOutfitOption);
        return;
    }
    // --- KẾT THÚC LOGIC MỚI ---


    // Xử lý tất cả các .option-item khác (KHÔNG BAO GỒM specialOutfit)
    const optionItem = e.target.closest('.option-item');
    if (!optionItem) {
        return;
    }
    
    const category = optionItem.dataset.category;
    
    if (category === 'background') {
        const siblings = document.querySelectorAll('#background-grid .option-item');
        siblings.forEach(sib => sib.classList.remove('selected'));
        optionItem.classList.add('selected');
        
        const imageUrl = optionItem.dataset.image;
        document.querySelectorAll('.main-image').forEach(img => {
            img.src = imageUrl;
        });
    } 
    // *** SỬA ĐỔI: Đã XÓA 'specialOutfit' khỏi group này ***
    else if (category === 'face' || category === 'hair' || category === 'hat') {
        const version = document.getElementById('version-select').value;
        const maxItems = parseInt(version);
        let categoryName = '';
        let selector = '';
        let infoEl = null;

        if (category === 'face') {
            categoryName = 'khuôn mặt';
            selector = '#face-grid .option-item.selected';
            infoEl = document.getElementById('face-selection-info');
        } else if (category === 'hair') {
            categoryName = 'kiểu tóc';
            selector = '#hair-options-container .option-item.selected';
        } else if (category === 'hat') {
            categoryName = 'mũ';
            selector = '#hat-grid .option-item.selected';
        }

        if (optionItem.classList.contains('selected')) {
            optionItem.classList.remove('selected');
        } else {
            const selectedItems = document.querySelectorAll(selector);
            if (selectedItems.length < maxItems) {
                optionItem.classList.add('selected');
            } else {
                showToast(`Version ${version} chỉ được chọn tối đa ${maxItems} ${categoryName}.`, false);
                if (infoEl && category === 'face') { 
                    infoEl.textContent = `Bạn chỉ được chọn tối đa ${maxItems} ${categoryName}.`;
                    infoEl.style.color = 'var(--error-red)';
                    setTimeout(() => {
                        infoEl.textContent = `(Chọn tối đa ${maxItems} khuôn mặt)`;
                        infoEl.style.color = 'var(--text-light)';
                    }, 2000);
                }
                return; 
            }
        }
        
        if (category === 'hat') {
            const quantityContainer = optionItem.querySelector('.option-quantity');
            if (optionItem.classList.contains('selected')) {
                quantityContainer.style.display = 'flex';
                if (!optionItem.dataset.quantity) optionItem.dataset.quantity = '1';
            } else {
                quantityContainer.style.display = 'none';
                delete optionItem.dataset.quantity;
            }
        }
        
    }
    else if (category === 'accessory' || category === 'pet') {
        optionItem.classList.toggle('selected');
        
        const quantityContainer = optionItem.querySelector('.option-quantity');
        if (optionItem.classList.contains('selected')) {
            quantityContainer.style.display = 'flex';
            if (!optionItem.dataset.quantity) {
                optionItem.dataset.quantity = '1';
            }
        } else {
            quantityContainer.style.display = 'none';
            delete optionItem.dataset.quantity;
        }
    }
    else {
        optionItem.classList.toggle('selected');
    }
    
    updateOrderSummary();
});

function getCurrentOrderSelections() {
    const selections = {
        frameSize: document.getElementById('frame-size-select').value,
        version: document.getElementById('version-select').value,
        background: document.querySelector('#background-grid .option-item.selected')?.dataset.id,
        backgroundImg: document.querySelector('#background-grid .option-item.selected')?.dataset.image,
        faces: Array.from(document.querySelectorAll('#face-grid .option-item.selected')).map(item => item.dataset.id),
        hairs: Array.from(document.querySelectorAll('#hair-options-container .option-item.selected')).map(item => item.dataset.id),
        hats: Array.from(document.querySelectorAll('#hat-grid .option-item.selected')).map(item => ({
            id: item.dataset.id,
            label: item.dataset.label,
            quantity: item.dataset.quantity || '1',
            price: item.dataset.price
        })),
        specialOutfits: Array.from(document.querySelectorAll('#special-outfit-grid .option-item.selected')).map(item => ({
            id: item.dataset.id,
            label: item.dataset.label,
            quantity: item.dataset.quantity || '1',
            price: item.dataset.price
        })),
        accessories: Array.from(document.querySelectorAll('#accessory-grid .option-item.selected')).map(item => ({
            id: item.dataset.id,
            label: item.dataset.label,
            quantity: item.dataset.quantity || '1',
            price: item.dataset.price
        })),
        pets: Array.from(document.querySelectorAll('#pet-grid .option-item.selected')).map(item => ({
            id: item.dataset.id,
            label: item.dataset.label,
            quantity: item.dataset.quantity || '1',
            price: item.dataset.price
        })),
        clothing: Array.from(document.querySelectorAll('#clothing-section .clothing-option.selected')).map(item => ({
            id: item.dataset.id,
            type: item.dataset.type,
            character: item.dataset.character,
            label: item.dataset.label
        })),
        // *** SỬA ĐỔI: Thêm ghi chú background (Rule 2.3) ***
        backgroundNote: document.getElementById('background-note').value,
        shippingType: document.querySelector('input[name="shipping-type"]:checked').id,
        discountCode: document.getElementById('discount-code').value
    };
    return selections;
}

function getCustomerFormData() {
    const formData = {
        name: document.getElementById('customer-name').value,
        phone: document.getElementById('customer-phone').value,
        address: document.getElementById('customer-address').value,
        deliveryDate: document.getElementById('delivery-date').value,
        email: document.getElementById('customer-email').value,
        note: document.getElementById('customer-note').value,
        policy: document.getElementById('policy-agreement').checked
    };
    return formData;
}

function resetForm() {
    // === THÊM MỚI (3/3): Xóa bản nháp khi reset form ===
    localStorage.removeItem('luvinCurrentDraft');
    // ===============================================

    document.getElementById('frame-size-select').value = '23x23';
    document.getElementById('frame-size-select').dispatchEvent(new Event('change'));
    
    document.getElementById('background-note').value = '';
    
    document.querySelectorAll('.option-item.selected, .clothing-option.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.option-quantity').forEach(el => el.style.display = 'none');
    
    // *** SỬA ĐỔI: Xóa hàm updateClothingSectionState() ***
    
    document.getElementById('customer-form').reset();
    document.getElementById('ship-normal').checked = true;
    document.getElementById('discount-code').value = '';
    document.getElementById('discount-result').style.display = 'none';
    
    initDatePicker();
    
    document.querySelectorAll('.address-item.selected').forEach(a => a.classList.remove('selected'));
    const defaultAddress = LuvinCart.addresses.find(a => a.isDefault);
    if (defaultAddress) {
        const defaultEl = document.querySelector(`.address-item[data-id="${defaultAddress.id}"]`);
        if (defaultEl) defaultEl.classList.add('selected');
        fillFormWithAddress(defaultAddress);
    }
    
    updateOrderSummary();
    goToStep(1);
}

function populateFormWithOrder(order) {
    const selections = order.selections || {};
    const formData = order.formData || {};

    document.querySelectorAll('.option-item.selected, .clothing-option.selected').forEach(el => el.classList.remove('selected'));
    document.querySelectorAll('.option-quantity').forEach(el => el.style.display = 'none');
    document.getElementById('customer-form').reset();
    
    if (selections.frameSize) {
        document.getElementById('frame-size-select').value = selections.frameSize;
        document.getElementById('frame-size-select').dispatchEvent(new Event('change'));
    }
    
    if (selections.version) {
        document.getElementById('version-select').value = selections.version;
        document.getElementById('version-select').dispatchEvent(new Event('change'));
    }
    
    if (selections.background) {
        const bgItem = document.querySelector(`#background-grid .option-item[data-id="${selections.background}"]`);
        if (bgItem) {
            document.querySelectorAll('#background-grid .option-item').forEach(s => s.classList.remove('selected'));
            bgItem.classList.add('selected');
            const imageUrl = bgItem.dataset.image;
            document.querySelectorAll('.main-image').forEach(img => {
                img.src = imageUrl;
            });
        }
    }
    document.getElementById('background-note').value = selections.backgroundNote || '';
    
    if (selections.faces) {
        selections.faces.forEach(faceId => {
            const faceItem = document.querySelector(`#face-grid .option-item[data-id="${faceId}"]`);
            if (faceItem) faceItem.classList.add('selected');
        });
    }
    
    if (selections.hairs) {
        selections.hairs.forEach(hairId => {
            const hairItem = document.querySelector(`#hair-options-container .option-item[data-id="${hairId}"]`);
            if (hairItem) hairItem.classList.add('selected');
        });
    }
    
    function loadItemWithQuantity(selector, items) {
        if (items) {
            items.forEach(item => {
                const el = document.querySelector(`${selector} .option-item[data-id="${item.id}"]`);
                if (el) {
                    el.classList.add('selected');
                    el.dataset.quantity = item.quantity;
                    const quantityInput = el.querySelector('.quantity-input');
                    if (quantityInput) {
                        quantityInput.value = item.quantity;
                        const quantityContainer = el.querySelector('.option-quantity');
                        if(quantityContainer) quantityContainer.style.display = 'flex';
                    }
                }
            });
        }
    }
    
    loadItemWithQuantity('#hat-grid', selections.hats);
    loadItemWithQuantity('#special-outfit-grid', selections.specialOutfits);
    
    if (selections.clothing) {
        selections.clothing.forEach(cloth => {
            const clothItem = document.querySelector(`.clothing-option[data-id="${cloth.id}"][data-character="${cloth.character}"]`);
            if (clothItem) {
                const siblings = document.querySelectorAll(`.clothing-option[data-type="${cloth.type}"][data-character="${cloth.character}"]`);
                siblings.forEach(sib => sib.classList.remove('selected'));
                clothItem.classList.add('selected');
            }
        });
    }
    
    // *** SỬA ĐỔI: Xóa hàm updateClothingSectionState() ***

    loadItemWithQuantity('#accessory-grid', selections.accessories);
    loadItemWithQuantity('#pet-grid', selections.pets);
    
    document.getElementById('customer-name').value = formData.name || '';
    document.getElementById('customer-phone').value = formData.phone || '';
    document.getElementById('customer-address').value = formData.address || '';
    document.getElementById('delivery-date').value = formData.deliveryDate || '';
    document.getElementById('customer-email').value = formData.email || '';
    document.getElementById('customer-note').value = formData.note || '';
    document.getElementById('policy-agreement').checked = formData.policy || false;
    
    document.getElementById(selections.shippingType || 'ship-normal').checked = true;
    document.getElementById('discount-code').value = selections.discountCode || '';

    updateOrderSummary();
}

function updateOrderSummary() {
    const summaryContainer = document.getElementById('order-summary');
    let html = '';
    
    const frameSize = document.getElementById('frame-size-select').value;
    const frameEl = document.querySelector(`#frame-size-select option[value="${frameSize}"]`);
    const frameLabel = frameEl ? frameEl.textContent : 'Khung';
    
    const version = document.getElementById('version-select').value;
    const versionName = `Version ${version}`;
    
    const versionPrice = frameVersionPrices[frameSize]?.[version] || 0;
    
    html += `<div class="summary-item">
        <span>${frameLabel} - ${versionName}</span>
        <span>${formatCurrency(versionPrice)}</span>
    </div>`;
    
    const selectedBackground = document.querySelector('#background-grid .option-item.selected');
    if (selectedBackground) {
        const backgroundName = selectedBackground.querySelector('.option-name').textContent;
        html += `<div class="summary-item">
            <span>Nền: ${backgroundName}</span>
            <span>0₫</span>
        </div>`;
    }
    
    const selectedFaces = document.querySelectorAll('#face-grid .option-item.selected');
    if (selectedFaces.length > 0) {
        const faceNames = Array.from(selectedFaces).map(face => 
            face.querySelector('.option-name').textContent
        ).join(', ');
        
        html += `<div class="summary-item">
            <span>Khuôn mặt: ${faceNames}</span>
            <span>0₫</span>
        </div>`;
    }
    
    const selectedHairs = document.querySelectorAll('#hair-options-container .option-item.selected');
    const hairCount = selectedHairs.length;
    const hairTotal = hairCount * 25000;
    if (hairCount > 0) {
        const hairNames = Array.from(selectedHairs).map(hair => 
            hair.querySelector('.option-name').textContent
        ).join(', ');
        
        html += `<div class="summary-item">
            <span>Tóc: ${hairNames}</span>
            <span>+${formatCurrency(hairTotal)}</span>
        </div>`;
    }
    
    const selectedHats = document.querySelectorAll('#hat-grid .option-item.selected');
    let hatTotal = 0;
    if (selectedHats.length > 0) {
        const hatNames = [];
        selectedHats.forEach(hat => {
            const name = hat.querySelector('.option-name').textContent;
            const quantity = hat.dataset.quantity ? parseInt(hat.dataset.quantity) : 1;
            const price = parseInt(hat.dataset.price);
            hatTotal += price * quantity;
            hatNames.push(`${name} (x${quantity})`);
        });
        
        html += `<div class="summary-item">
            <span>Mũ: ${hatNames.join(', ')}</span>
            <span>+${formatCurrency(hatTotal)}</span>
        </div>`;
    }
    
    // *** SỬA ĐỔI: Cập nhật logic hiển thị quần áo ***
    const selectedOutfits = document.querySelectorAll('#special-outfit-grid .option-item.selected');
    let outfitTotal = 0;
    if (selectedOutfits.length > 0) {
        const outfitNames = [];
        selectedOutfits.forEach(outfit => {
            const name = outfit.querySelector('.option-name').textContent;
            const quantity = outfit.dataset.quantity ? parseInt(outfit.dataset.quantity) : 1;
            const price = parseInt(outfit.dataset.price);
            outfitTotal += price * quantity;
            outfitNames.push(`${name} (x${quantity})`);
        });
        
        html += `<div class="summary-item">
            <span>Trang phục đặc biệt: ${outfitNames.join(', ')}</span>
            <span>+${formatCurrency(outfitTotal)}</span>
        </div>`;
    }

    const selectedShirts = Array.from(document.querySelectorAll('#clothing-section .clothing-option.selected[data-type="shirt"]'));
    const selectedPants = Array.from(document.querySelectorAll('#clothing-section .clothing-option.selected[data-type="pants"]'));
    
    if (selectedShirts.length > 0) {
        const shirtNames = selectedShirts.map(shirt => shirt.dataset.label).join(', ');
        html += `<div class="summary-item">
            <span>Áo: ${shirtNames}</span>
            <span>0₫</span>
        </div>`;
    }
    
    if (selectedPants.length > 0) {
        const pantsNames = selectedPants.map(pants => pants.dataset.label).join(', ');
        html += `<div class="summary-item">
            <span>Quần: ${pantsNames}</span>
            <span>0₫</span>
        </div>`;
    }
    // --- Kết thúc sửa đổi ---


    const selectedAccessories = document.querySelectorAll('#accessory-grid .option-item.selected');
    let accessoryTotal = 0;
    if (selectedAccessories.length > 0) {
        const accessoryNames = [];
        selectedAccessories.forEach(accessory => {
            const name = accessory.querySelector('.option-name').textContent;
            const quantity = accessory.dataset.quantity ? parseInt(accessory.dataset.quantity) : 1;
            const price = parseInt(accessory.dataset.price);
            accessoryTotal += price * quantity;
            accessoryNames.push(`${name} (x${quantity})`);
        });
        
        html += `<div class="summary-item">
            <span>Phụ kiện: ${accessoryNames.join(', ')}</span>
            <span>+${formatCurrency(accessoryTotal)}</span>
        </div>`;
    }
    
    const selectedPets = document.querySelectorAll('#pet-grid .option-item.selected');
    let petTotal = 0;
    if (selectedPets.length > 0) {
        const petNames = [];
        selectedPets.forEach(pet => {
            const name = pet.querySelector('.option-name').textContent;
            const quantity = pet.dataset.quantity ? parseInt(pet.dataset.quantity) : 1;
            const price = parseInt(pet.dataset.price);
            petTotal += price * quantity;
            petNames.push(`${name} (x${quantity})`);
        });
        
        html += `<div class="summary-item">
            <span>Thú cưng: ${petNames.join(', ')}</span>
            <span>+${formatCurrency(petTotal)}</span>
        </div>`;
    }
    
    let subtotal = versionPrice + hairTotal + hatTotal + outfitTotal + accessoryTotal + petTotal;
    
    html += `<div class="summary-item subtotal">
        <span>Tạm tính</span>
        <span>${formatCurrency(subtotal)}</span>
    </div>`;
    
    const selectedShippingEl = document.querySelector('input[name="shipping-type"]:checked');
    const baseShippingFee = parseInt(selectedShippingEl.value);
    const isFreeshipEligible = selectedShippingEl.dataset.freeshipEligible === 'true';
    const freeShipThreshold = 349000;
    
    const shippingFee = (isFreeshipEligible && subtotal >= freeShipThreshold) ? 0 : baseShippingFee;
    
    html += `<div class="summary-item shipping">
        <span>Phí vận chuyển</span>
        <span>${shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
    </div>`;
    
    const totalBeforeDiscount = subtotal + shippingFee;
    
    let discount = 0;
    const discountCode = document.getElementById('discount-code').value;
    const discountInfo = validDiscountCodes[discountCode.toUpperCase()];
    let appliedDiscountCode = null;
    
    if (discountInfo) {
        appliedDiscountCode = discountCode.toUpperCase();
        if (discountInfo.type === 'freeship') {
            discount = shippingFee > 0 ? baseShippingFee : 0; 
            if (discount > 0) {
               html += `<div class="summary-item discount">
                    <span>Giảm giá (${appliedDiscountCode}): Miễn phí vận chuyển</span>
                    <span>-${formatCurrency(discount)}</span>
                </div>`;
            }
        } else if (discountInfo.type === 'percent') {
            discount = Math.round(totalBeforeDiscount * discountInfo.value / 100);
            html += `<div class="summary-item discount">
                <span>Giảm giá (${appliedDiscountCode}): ${discountInfo.value}%</span>
                <span>-${formatCurrency(discount)}</span>
            </div>`;
        } else if (discountInfo.type === 'fixed') {
            discount = discountInfo.value;
            html += `<div class="summary-item discount">
                <span>Giảm giá (${appliedDiscountCode})</span>
                <span>-${formatCurrency(discount)}</span>
            </div>`;
        }
    }
    
    const total = Math.max(0, totalBeforeDiscount - discount);
    html += `<div class="summary-item total">
        <span>Tổng cộng</span>
        <span>${formatCurrency(total)}</span>
    </div>`;
    
    html += `<div class="summary-item" style="color: var(--text-light); font-style: italic; margin-top: 10px; border-bottom: none;">
        <span>Nền của bạn có thể tự do custom, hãy <b>liên hệ shop</b> để designer thiết kế theo yêu cầu.</span>
    </div>`;
    
    summaryContainer.innerHTML = html;
    
    const resultDiv = document.getElementById('discount-result');
    if (discount > 0) {
        resultDiv.textContent = `Bạn tiết kiệm: ${formatCurrency(discount)} - Thanh toán: ${formatCurrency(total)}`;
        resultDiv.className = 'discount-result valid';
        resultDiv.style.display = 'block';
    } else if (discountCode && !discountInfo) {
         resultDiv.textContent = "Mã giảm giá không hợp lệ";
         resultDiv.className = 'discount-result invalid';
         resultDiv.style.display = 'block';
    } else {
        resultDiv.style.display = 'none';
    }
    
    const progress = Math.min(subtotal / freeShipThreshold, 1);
    const progressPercent = Math.round(progress * 100);
    const remaining = Math.max(freeShipThreshold - subtotal, 0);
    
    document.getElementById('progress-fill').style.width = `${progressPercent}%`;
    document.getElementById('progress-percent').textContent = `${progressPercent}%`;
    
    if (subtotal >= freeShipThreshold) {
        document.getElementById('progress-text').innerHTML = `<span class="highlight">Đạt ngưỡng miễn phí ship!</span>`;
    } else {
        document.getElementById('progress-text').textContent = 
            `Còn ${formatCurrency(remaining)} nữa để được Miễn phí ship`;
    }
    
    const floatingSubtotalEl = document.getElementById('current-order-subtotal-floating');
    if (floatingSubtotalEl) {
        floatingSubtotalEl.textContent = formatCurrency(subtotal);
    }
    
    // === THÊM MỚI (1/3): Lưu bản nháp mỗi khi tóm tắt được cập nhật ===
    try {
        const draft = {
            selections: getCurrentOrderSelections(),
            formData: getCustomerFormData() // Cũng lưu cả thông tin form
        };
        localStorage.setItem('luvinCurrentDraft', JSON.stringify(draft));
    } catch (e) {
        console.warn('Không thể lưu bản nháp:', e);
    }
    // ==========================================================

    const orderSummaryData = {
        subtotal,
        shippingFee,
        discount,
        total,
        discountCode: appliedDiscountCode,
        // *** SỬA ĐỔI: Thêm baseShippingFee (Rule 3.1) ***
        baseShippingFee
    };
    
    return orderSummaryData;
}

document.getElementById('apply-discount').addEventListener('click', function() {
    updateOrderSummary();
});
document.querySelectorAll('input[name="shipping-type"]').forEach(radio => {
    radio.addEventListener('change', () => {
        updateOrderSummary();
    });
});
document.getElementById('discount-toggle').addEventListener('click', function() {
    const form = document.getElementById('discount-form');
    this.classList.toggle('active');
    form.classList.toggle('active');
});

function validateForm() {
    let isValid = true;
    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const address = document.getElementById('customer-address').value.trim();
    const deliveryDate = document.getElementById('delivery-date').value.trim();
    const email = document.getElementById('customer-email').value.trim();
    const policy = document.getElementById('policy-agreement').checked;

    document.querySelectorAll('.form-error').forEach(el => el.style.display = 'none');

    if (!name) {
        document.getElementById('name-error').style.display = 'block';
        isValid = false;
    }

    if (!phone) {
        document.getElementById('phone-error').textContent = 'Vui lòng nhập số điện thoại';
        document.getElementById('phone-error').style.display = 'block';
        isValid = false;
    } else if (!/^(0[0-9]{9,10})$/.test(phone)) {
        document.getElementById('phone-error').textContent = 'Số điện thoại không hợp lệ';
        document.getElementById('phone-error').style.display = 'block';
        isValid = false;
    }

    if (!address) {
        document.getElementById('address-error').style.display = 'block';
        isValid = false;
    }

    if (!deliveryDate) {
        document.getElementById('delivery-date-error').textContent = 'Vui lòng chọn ngày nhận hàng';
        document.getElementById('delivery-date-error').style.display = 'block';
        isValid = false;
    } else {
        const minDateString = document.getElementById('delivery-date').min;
        if (deliveryDate < minDateString) {
            document.getElementById('delivery-date-error').textContent = 'Ngày nhận hàng không thể là ngày trong quá khứ.';
            document.getElementById('delivery-date-error').style.display = 'block';
            isValid = false;
        }
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        document.getElementById('email-error').textContent = 'Email không hợp lệ';
        document.getElementById('email-error').style.display = 'block';
        isValid = false;
    }
    
    if (!policy) {
        const policyLabel = document.querySelector('label[for="policy-agreement"]');
        policyLabel.style.color = 'var(--error-red)';
        policyLabel.style.fontWeight = '600';
        setTimeout(() => {
            policyLabel.style.color = 'inherit';
            policyLabel.style.fontWeight = 'normal';
        }, 2000);
        isValid = false;
    }

    return isValid;
}

// *** SỬA ĐỔI: Thêm hàm validate lựa chọn (Rule 3.2) ***
function validateOrderSelections() {
    const selections = getCurrentOrderSelections();
    const version = parseInt(selections.version);
    
    // 1. Check Background (Rule 2.1, 2.2)
    if (!selections.background) {
        showToast('Bạn yêu ơi, hãy chọn 1 background nhé 💕', false);
        goToStep(2);
        return false;
    }
    
    if (!selections.backgroundNote || selections.backgroundNote.trim() === '') {
        showToast('Bạn yêu ơi, hãy ghi chú ý tưởng cho background nhé 💕', false);
        goToStep(2);
        document.getElementById('background-note').focus();
        return false;
    }
    
    // 2. Check Clothing (Rule 3.2)
    const freeChars = new Set();
    (selections.clothing || []).forEach(c => {
        freeChars.add(c.character);
    });
    const specialCount = (selections.specialOutfits || []).length;
    const totalClothingSets = freeChars.size + specialCount;

    if (totalClothingSets === 0) {
        showToast(`Bạn ơi, hãy chọn quần áo cho nhân vật nhé 💕`, false);
        goToStep(3);
        return false;
    }
    
    if (totalClothingSets > version) {
        // Logic thay thế đã xử lý, nhưng đây là check dự phòng nếu logic thay đổi
        showToast(`Bạn đã chọn ${totalClothingSets} set quần áo, nhưng Version ${version} chỉ hỗ trợ ${version} set. Vui lòng bỏ bớt.`, false);
        goToStep(3);
        return false;
    }
    
    // 3. Check Free Clothing completeness (mỗi char phải có áo + quần)
    let incompleteFreeSet = false;
    freeChars.forEach(charId => {
        const hasShirt = selections.clothing.some(c => c.character === charId && c.type === 'shirt');
        const hasPants = selections.clothing.some(c => c.character === charId && c.type === 'pants');
        if (!hasShirt || !hasPants) {
            incompleteFreeSet = true;
        }
    });
    
    if (incompleteFreeSet) {
        showToast(`Một vài nhân vật mặc định còn thiếu áo hoặc quần. Vui lòng kiểm tra lại.`, false);
        goToStep(3);
        return false;
    }
    
    return true;
}

function sendOrderPromise(order, orderIndex, submissionDate) {
    return new Promise((resolve, reject) => {
        const customerInfo = order.formData;
        const orderSummary = order.summary;
        const selections = order.selections;

        const orderTime = `${submissionDate.getHours()}:${String(submissionDate.getMinutes()).padStart(2, '0')}, ${String(submissionDate.getDate()).padStart(2, '0')}/${String(submissionDate.getMonth()+1).padStart(2, '0')}/${submissionDate.getFullYear()}`;
        
        const frameEl = document.querySelector(`#frame-size-select option[value="${selections.frameSize}"]`);
        const frameLabel = frameEl ? frameEl.textContent : selections.frameSize;

        const backgroundEl = document.querySelector(`#background-grid .option-item[data-id="${selections.background}"]`);
        const backgroundName = backgroundEl ? backgroundEl.dataset.label : 'Không chọn';
        
        const faceNames = (selections.faces || []).map(id => {
            const el = document.querySelector(`#face-grid .option-item[data-id="${id}"]`);
            return el ? el.dataset.label : id;
        }).join(', ') || 'Không chọn';
        
        const hairNames = (selections.hairs || []).map(id => {
             const el = document.querySelector(`#hair-options-container .option-item[data-id="${id}"]`);
             return el ? el.dataset.label : id;
        }).join(', ') || 'Không chọn';

        const hatNames = (selections.hats || []).map(h => `${h.label} (x${h.quantity})`).join(', ') || 'Không chọn';
        
        // *** SỬA ĐỔI: Gộp tất cả quần áo vào một chuỗi theo Rule 3 ***
        const version = parseInt(selections.version);
        const clothingMap = new Map(); // Dùng Map để nhóm theo nhân vật

        // 1. Lấy đồ miễn phí
        (selections.clothing || []).forEach(c => {
            const charId = (version > 1) ? `NV ${c.character}` : 'Nhân vật';
            if (!clothingMap.has(charId)) clothingMap.set(charId, []);
            
            const type = (c.type === 'shirt') ? 'Áo' : 'Quần';
            clothingMap.get(charId).push(`${type}: ${c.label}`);
        });
        
        const freeClothingStrings = [];
        clothingMap.forEach((items, charId) => {
            freeClothingStrings.push(`[Set Mặc Định ${charId}: ${items.join(', ')}]`);
        });
        
        // 2. Lấy đồ đặc biệt
        const specialClothingStrings = (selections.specialOutfits || []).map(o => `[Set Đặc Biệt: ${o.label} (x${o.quantity})]`);
        
        // 3. Gộp lại
        const allClothing = [...freeClothingStrings, ...specialClothingStrings];
        const clothingString = allClothing.join(', ') || 'Không chọn';
        
        const accessoryNames = (selections.accessories || []).map(a => `${a.label} (x${a.quantity})`).join(', ') || 'Không chọn';
        const petNames = (selections.pets || []).map(p => `${p.label} (x${p.quantity})`).join(', ') || 'Không chọn';
        
        let formattedDeliveryDate = customerInfo.deliveryDate;
        try {
            const dateParts = customerInfo.deliveryDate.split('-');
            if (dateParts.length === 3) {
                formattedDeliveryDate = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
            }
        } catch (e) {} 
        
        // *** SỬA ĐỔI: Cập nhật tên phương thức vận chuyển (Rule 3.1) ***
        const shippingEl = document.querySelector(`input[name="shipping-type"][value="${orderSummary.baseShippingFee}"]`);
        const shippingLabel = shippingEl ? shippingEl.closest('.shipping-option-group').querySelector('label').textContent : 'Vận chuyển';
        const shippingText = `${shippingLabel.split(':')[0]} (${orderSummary.shippingFee === 0 ? 'Miễn phí' : formatCurrency(orderSummary.shippingFee)})`;

        
        document.getElementById('email-order-index').value = orderIndex + 1;
        document.getElementById('email-time').value = orderTime;
        document.getElementById('email-delivery-date').value = formattedDeliveryDate;
        document.getElementById('email-frame-size').value = frameLabel;
        document.getElementById('email-version').value = selections.version;
        document.getElementById('email-background').value = backgroundName;
        
        // *** SỬA ĐỔI: Gán chuỗi đã gộp (Rule 3.1) ***
        document.getElementById('email-clothing').value = clothingString;
        document.getElementById('email-special-outfits').value = "Đã gộp vào 'Màu_quần_áo'"; // Ghi chú
        
        document.getElementById('email-faces').value = faceNames;
        document.getElementById('email-hairs').value = hairNames;
        document.getElementById('email-hats').value = hatNames;
        document.getElementById('email-accessories').value = accessoryNames;
        document.getElementById('email-pets').value = petNames;
        document.getElementById('email-subtotal').value = formatCurrency(orderSummary.subtotal);
        document.getElementById('email-shipping').value = shippingText;
        document.getElementById('email-discount-amount').value = formatCurrency(orderSummary.discount);
        document.getElementById('email-total').value = formatCurrency(orderSummary.total);
        document.getElementById('email-name').value = customerInfo.name;
        document.getElementById('email-phone').value = customerInfo.phone;
        document.getElementById('email-address').value = customerInfo.address;
        document.getElementById('email-email').value = customerInfo.email || 'Không có';
        document.getElementById('email-note').value = customerInfo.note || 'Không có ghi chú';
        document.getElementById('email-discount-code').value = orderSummary.discountCode || 'Không có';
        // *** SỬA ĐỔI: Gán ghi chú background (Rule 3.1) ***
        document.getElementById('email-background-note').value = selections.backgroundNote || 'Không có';
        
        const form = document.getElementById('email-form');
        const formData = new FormData(form);
        const scriptURL = 'https://script.google.com/macros/s/AKfycbzOvWRUaRO6S1ffn6_zyfi0dZVTVY-XhOxceZxpYFTbqpjFTRjyUzRq3bBLlX1fZGZS/exec';
        
        fetch(scriptURL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors'
        })
        .then(() => {
            setTimeout(resolve, 200);
        })
        .catch(error => reject(error));
    });
}

document.getElementById('add-to-cart-btn').addEventListener('click', () => {
    if (!validateForm()) {
        showToast('Vui lòng điền đầy đủ thông tin giao hàng (*)', false);
        goToStep(5);
        return;
    }
    
    // *** SỬA ĐỔI: Thêm check validate lựa chọn (Rule 3.2) ***
    if (!validateOrderSelections()) {
        return;
    }
    
    const orderData = {
        id: new Date().toISOString() + Math.random(),
        selections: getCurrentOrderSelections(),
        formData: getCustomerFormData(),
        summary: updateOrderSummary()
    };
    
    LuvinCart.addItem(orderData);
    showToast('✅ Đã thêm vào giỏ hàng!');
    resetForm();
});

document.getElementById('order-now-btn').addEventListener('click', async () => {
    if (!validateForm()) {
        showToast('Vui lòng điền đầy đủ thông tin giao hàng (*)', false);
        goToStep(5);
        return;
    }

    const btn = document.getElementById('order-now-btn');
    const spinner = document.getElementById('order-now-spinner');
    
    btn.disabled = true;
    spinner.style.display = 'inline-block';
    
    // *** SỬA ĐỔI: Thêm check validate lựa chọn (Rule 3.2) ***
    if (!validateOrderSelections()) {
        btn.disabled = false;
        spinner.style.display = 'none';
        return;
    }
    
    const orderData = {
        id: new Date().toISOString(),
        selections: getCurrentOrderSelections(),
        formData: getCustomerFormData(),
        summary: updateOrderSummary()
    };
    const submissionDate = new Date();
    
    try {
        await sendOrderPromise(orderData, 0, submissionDate);
        showFinalConfirmation([orderData], []);
        resetForm();
    } catch (error) {
        console.error('Failed to send single order:', error);
        showToast('Gửi đơn hàng thất bại. Vui lòng thử lại.', false);
    } finally {
        btn.disabled = false;
        spinner.style.display = 'none';
    }
});

function renderCartOverlay() {
    const container = document.getElementById('cart-items-container');
    const footer = document.getElementById('cart-footer');
    container.innerHTML = '';
    
    if (LuvinCart.items.length === 0) {
        container.innerHTML = '<div class="cart-empty-msg">Giỏ hàng của bạn đang trống.</div>';
        footer.style.display = 'none';
        return;
    }
    
    footer.style.display = 'flex';
    
    LuvinCart.items.forEach((order, index) => {
        const descParts = [];
        if (order.selections.faces?.length) descParts.push(`${order.selections.faces.length} mặt`);
        if (order.selections.hairs?.length) descParts.push(`${order.selections.hairs.length} tóc`);
        if (order.selections.hats?.length) descParts.push(`${order.selections.hats.reduce((a, b) => a + parseInt(b.quantity), 0)} mũ`);
        const desc = descParts.join(', ') || 'Chi tiết cơ bản';
        
        const frameEl = document.querySelector(`#frame-size-select option[value="${order.selections.frameSize}"]`);
        const frameLabel = frameEl ? frameEl.textContent : order.selections.frameSize;

        const item = document.createElement('div');
        item.className = 'cart-item-card';
        item.innerHTML = `
            <div class="cart-item-img" style="background-image: url('${order.selections.backgroundImg || 'https://placehold.co/100x100/FFF0E8/E9718B?text=Luvin'}')"></div>
            <div class="cart-item-details">
                <div class="cart-item-header">
                    <strong>Đơn ${index + 1}: ${frameLabel} - V${order.selections.version}</strong>
                    <span class="cart-item-price">${formatCurrency(order.summary.total)}</span>
                </div>
                <div class="cart-item-desc">
                    ${desc}<br>
                    Gửi đến: ${order.formData.name}
                </div>
                <div class="cart-item-actions">
                    <button class="cart-action-btn edit" data-id="${order.id}">
                        <i class="fas fa-edit"></i> Sửa
                    </button>
                    <button class="cart-action-btn delete" data-id="${order.id}">
                        <i class="fas fa-trash"></i> Xoá
                    </button>
                </div>
            </div>
        `;
        container.appendChild(item);
    });
    
    document.getElementById('cart-grand-total').textContent = formatCurrency(LuvinCart.getGrandTotal());
}

function openCartOverlay() {
    renderCartOverlay();
    document.getElementById('cart-overlay').style.display = 'block';
}

function closeCartOverlay() {
    document.getElementById('cart-overlay').style.display = 'none';
}

document.getElementById('floating-cart-btn').addEventListener('click', openCartOverlay);
document.getElementById('cart-close-btn').addEventListener('click', closeCartOverlay);
document.getElementById('cart-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'cart-overlay') {
        closeCartOverlay();
    }
});

document.getElementById('cart-items-container').addEventListener('click', (e) => {
    const btn = e.target.closest('.cart-action-btn');
    if (!btn) return;
    
    const orderId = btn.dataset.id;
    
    if (btn.classList.contains('delete')) {
        LuvinCart.removeItem(orderId);
        renderCartOverlay();
        showToast('Đã xoá đơn hàng khỏi giỏ.');
    }
    else if (btn.classList.contains('edit')) {
        const orderToEdit = LuvinCart.getItem(orderId);
        if (orderToEdit) {
            LuvinCart.removeItem(orderId);
            populateFormWithOrder(orderToEdit);
            closeCartOverlay();
            goToStep(1);
            window.scrollTo(0, 0);
            showToast('Đang sửa đơn hàng. Hãy thêm lại vào giỏ khi xong.');
        }
    }
});

document.getElementById('place-all-orders-btn').addEventListener('click', async () => {
    const btn = document.getElementById('place-all-orders-btn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner spinner" style="display: inline-block;"></i> Đang gửi đơn...';

    const submittedOrders = [];
    const failedOrders = [];
    const submissionDate = new Date();
    const ordersToSubmit = [...LuvinCart.items];

    for (let i = 0; i < ordersToSubmit.length; i++) {
        try {
            // *** SỬA ĐỔI: Không cần validate lại ở đây vì đã validate khi thêm vào giỏ ***
            await sendOrderPromise(ordersToSubmit[i], i, submissionDate);
            submittedOrders.push(ordersToSubmit[i]);
        } catch (error) {
            console.error('Failed to send order:', i, error);
            failedOrders.push(ordersToSubmit[i]);
        }
    }
    
    LuvinCart.items = failedOrders;
    LuvinCart.saveToLocal();
    LuvinCart.updateCartIcon();
    
    closeCartOverlay();
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-check-circle"></i> Đặt Tất Cả Đơn';
    
    showFinalConfirmation(submittedOrders, failedOrders);
});

function showFinalConfirmation(submitted, failed) {
    const popup = document.getElementById('confirmation-popup');
    const title = popup.querySelector('#final-popup-title');
    const subtitle = popup.querySelector('#final-popup-subtitle');
    const customerInfo = popup.querySelector('#final-customer-info');
    
    if (submitted.length > 0 && failed.length === 0) {
        title.textContent = 'Đặt hàng thành công!';
        subtitle.textContent = `Cảm ơn bạn! ${submitted.length} đơn hàng đã được gửi đi.`;
        customerInfo.innerHTML = `<p>Vui lòng liên hệ shop để xác nhận ${submitted.length} đơn hàng của bạn.</p>`;
    } else if (submitted.length > 0 && failed.length > 0) {
        title.textContent = 'Một số đơn đã được gửi!';
        subtitle.textContent = `${submitted.length} đơn hàng đã gửi. ${failed.length} đơn bị lỗi.`;
        customerInfo.innerHTML = `<p>Vui lòng liên hệ shop để xác nhận các đơn đã gửi. Các đơn bị lỗi vẫn còn trong giỏ hàng của bạn.</p>`;
    } else {
        title.textContent = 'Đặt hàng thất bại!';
        subtitle.textContent = 'Đã có lỗi xảy ra. Không đơn hàng nào được gửi đi.';
        customerInfo.innerHTML = '<p>Vui lòng thử lại. Các đơn hàng vẫn ở trong giỏ của bạn.</p>';
    }
    
    document.getElementById('popup-overlay').style.display = 'block';
    popup.style.display = 'block';
}

document.getElementById('popup-zalo').addEventListener('click', function() {
    window.open('https://zalo.me/0964393115', '_blank');
});

document.getElementById('popup-facebook').addEventListener('click', function() {
    window.open('https://www.facebook.com/theluvingifts', '_blank');
});

document.getElementById('popup-instagram').addEventListener('click', function() {
    window.open('https://www.instagram.com/the_luvin/', '_blank');
});

document.querySelector('#confirmation-popup .popup-close').addEventListener('click', function() {
    document.getElementById('popup-overlay').style.display = 'none';
    document.getElementById('confirmation-popup').style.display = 'none';
});

document.getElementById('popup-overlay').addEventListener('click', function(e) {
    if (e.target.id === 'popup-overlay') {
        this.style.display = 'none';
        document.getElementById('confirmation-popup').style.display = 'none';
    }
});

// *** THAY ĐỔI: Cập nhật logic ngày ***
function initDatePicker() {
    const dateInput = document.getElementById('delivery-date');
    const today = new Date();
    
    // Điều chỉnh múi giờ cục bộ để lấy đúng YYYY-MM-DD
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    const minDateString = today.toISOString().split('T')[0];
    
    dateInput.min = minDateString;
    dateInput.value = minDateString; // Mặc định là hôm nay
}

document.addEventListener('DOMContentLoaded', function() {
    initOptions();
    
    LuvinCart.init();
    initDatePicker();

    // === THÊM MỚI (2/3): Tải bản nháp khi tải trang ===
    let draftRestored = false;
    try {
        const savedDraftJson = localStorage.getItem('luvinCurrentDraft');
        if (savedDraftJson) {
            const savedDraft = JSON.parse(savedDraftJson);
            // Kiểm tra xem có phải là 1 bản nháp hợp lệ không
            if (savedDraft && savedDraft.selections) {
                populateFormWithOrder(savedDraft);
                draftRestored = true;
            }
        }
    } catch (e) {
        console.warn('Không thể khôi phục bản nháp:', e);
        localStorage.removeItem('luvinCurrentDraft'); // Xóa bản nháp hỏng
    }
    // ===============================================

    // === SỬA ĐỔI: Chỉ điền địa chỉ mặc định nếu KHÔNG có bản nháp ===
    if (!draftRestored) {
        const defaultAddress = LuvinCart.addresses.find(a => a.isDefault);
        if (defaultAddress) {
            fillFormWithAddress(defaultAddress);
        }
    }
    // ========================================================

    const savedStep = localStorage.getItem('currentStep') || 1;
    goToStep(parseInt(savedStep));
    
    document.getElementById('frame-size-select').dispatchEvent(new Event('change'));
    
    // === SỬA ĐỔI: Thêm updateOrderSummary() để lưu bản nháp khi gõ form ===
    ['customer-name', 'customer-phone', 'customer-address', 'delivery-date', 'customer-email', 'customer-note'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            validateForm();
            updateOrderSummary(); // Tự động lưu khi gõ
        });
    });
    document.getElementById('policy-agreement').addEventListener('change', () => {
        validateForm();
        updateOrderSummary(); // Tự động lưu khi tick
    });
    // =================================================================
});

