function goToStep(stepNumber) {
    document.querySelectorAll('.step-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    
    const targetPane = document.getElementById(`step-${stepNumber}`);
    if (targetPane) {
        targetPane.classList.add('active');
    }
    
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    const targetStep = document.querySelector(`.step[data-step="${stepNumber}"]`);
     if (targetStep) {
        targetStep.classList.add('active');
    }
    
    localStorage.setItem('currentStep', stepNumber);
    
    const stepContainer = document.querySelector('.steps-container');
    if (stepContainer) {
        stepContainer.classList.remove('step-1-active', 'step-2-active', 'step-3-active', 'step-4-active', 'step-5-active');
        stepContainer.classList.add(`step-${stepNumber}-active`);
    }
}

document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const currentPane = this.closest('.step-pane');
        const currentStep = parseInt(currentPane.id.split('-')[1]);
        
        // *** THAY ĐỔI: Thêm nhắc nhở ở Bước 3 ***
        if (currentStep === 3) {
            const version = parseInt(document.getElementById('version-select').value);
            const selectedFaces = document.querySelectorAll('#face-grid .option-item.selected').length;
            const selectedHairs = document.querySelectorAll('#hair-options-container .option-item.selected').length;
            const anySpecial = document.querySelectorAll('#special-outfit-grid .option-item.selected').length > 0;
            const selectedShirts = document.querySelectorAll('#clothing-section .clothing-option.selected[data-type="shirt"]').length;
            
            const missingItems = [];
            if (selectedFaces < version) missingItems.push('khuôn mặt');
            if (selectedHairs < version) missingItems.push('tóc');
            if (!anySpecial && selectedShirts < version) missingItems.push('áo/quần');

            
            if (missingItems.length > 0) {
                showToast(`Nhắc nhở: Bạn có thể chọn thêm ${missingItems.join(', ')}.`, true);
            }
        }
        // *** HẾT THAY ĐỔI ***
        
        goToStep(currentStep + 1);
        window.scrollTo(0, 0);
    });
});

document.querySelectorAll('.prev-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const currentPane = this.closest('.step-pane');
        const currentStep = parseInt(currentPane.id.split('-')[1]);
        goToStep(currentStep - 1);
        window.scrollTo(0, 0);
    });
});

document.querySelectorAll('.step').forEach(step => {
    step.addEventListener('click', function() {
        const stepNumber = this.dataset.step;
        goToStep(parseInt(stepNumber));
        window.scrollTo(0, 0);
    });
    step.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const stepNumber = this.dataset.step;
            goToStep(parseInt(stepNumber));
            window.scrollTo(0, 0);
        }
    });
});
