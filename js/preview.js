const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('zoomed-image');
const closeModal = document.querySelector('.close-modal');

document.getElementById('preview-container').addEventListener('click', function() {
    const currentImage = document.querySelector('.preview-container img');
    modal.style.display = "flex";
    modalImg.src = currentImage.src;
});

closeModal.addEventListener('click', function() {
    modal.style.display = "none";
});

window.addEventListener('click', function(event) {
    if (event.target === modal) {
        modal.style.display = "none";
    }
});
