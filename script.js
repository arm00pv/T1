document.addEventListener('DOMContentLoaded', () => {
    const carModelInput = document.getElementById('car-model-input');
    const carModelResults = document.getElementById('car-model-results');
    const licensePlateInput = document.getElementById('license-plate-input');
    const licensePlateResults = document.getElementById('license-plate-results');

    carModelInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                carModelResults.innerHTML = '';
                carModelResults.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
    });

    licensePlateInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                licensePlateResults.innerHTML = '';
                licensePlateResults.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
    });

    // Placeholder for form submission
    document.getElementById('car-model-form').addEventListener('submit', (event) => {
        event.preventDefault();
        // Backend logic will go here
        alert('Car model identification not implemented yet.');
    });

    document.getElementById('license-plate-form').addEventListener('submit', (event) => {
        event.preventDefault();
        // Backend logic will go here
        alert('License plate enhancement not implemented yet.');
    });
});
