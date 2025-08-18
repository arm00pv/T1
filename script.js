document.addEventListener('DOMContentLoaded', () => {
    const carModelInput = document.getElementById('car-model-input');
    const carModelResults = document.getElementById('car-model-results');
    const licensePlateInput = document.getElementById('license-plate-input');
    const licensePlateResults = document.getElementById('license-plate-results');
    const carModelForm = document.getElementById('car-model-form');
    const licensePlateForm = document.getElementById('license-plate-form');
    const carModelSubmitButton = carModelForm.querySelector('button');
    const licensePlateSubmitButton = licensePlateForm.querySelector('button');

    let carImageFile = null;
    let licensePlateImageFile = null;
    let licensePlateImage = new Image();

    carModelInput.addEventListener('change', (event) => {
        carImageFile = event.target.files[0];
        if (carImageFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                carModelResults.innerHTML = '';
                carModelResults.appendChild(img);
            };
            reader.readAsDataURL(carImageFile);
        }
    });

    licensePlateInput.addEventListener('change', (event) => {
        licensePlateImageFile = event.target.files[0];
        if (licensePlateImageFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                licensePlateImage.src = e.target.result;
                licensePlateImage.onload = () => {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.style.maxWidth = '100%';
                    img.style.height = 'auto';
                    licensePlateResults.innerHTML = '';
                    licensePlateResults.appendChild(img);
                };
            };
            reader.readAsDataURL(licensePlateImageFile);
        }
    });

    carModelForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!carImageFile) {
            alert('Please select an image first.');
            return;
        }

        carModelSubmitButton.disabled = true;
        carModelResults.innerHTML = '<p class="loading">Identifying car model...</p>';

        const API_KEY = 'w4tiynu7N3E90ZAZY8aT';
        const MODEL_ENDPOINT = 'free-car/3';

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result.split(',')[1];
            axios({
                method: 'POST',
                url: `https://serverless.roboflow.com/${MODEL_ENDPOINT}`,
                params: { api_key: API_KEY },
                data: imageData,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }).then(response => {
                const predictions = response.data.predictions;
                let resultsHtml = '';
                if (predictions && predictions.length > 0) {
                    resultsHtml = '<h3>Identified Car Models:</h3><ul>';
                    predictions.forEach(p => {
                        resultsHtml += `<li>${p.class} (Confidence: ${Math.round(p.confidence * 100)}%)</li>`;
                    });
                    resultsHtml += '</ul>';
                } else {
                    resultsHtml = '<p>No car models identified.</p>';
                }
                carModelResults.innerHTML = resultsHtml;
            }).catch(error => {
                console.error(error);
                carModelResults.innerHTML = `<p class="error">Error: ${error.message}. Please check the console for details.</p>`;
            }).finally(() => {
                carModelSubmitButton.disabled = false;
            });
        };
        reader.readAsDataURL(carImageFile);
    });

    licensePlateForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!licensePlateImageFile) {
            alert('Please select an image first.');
            return;
        }

        licensePlateSubmitButton.disabled = true;
        licensePlateResults.innerHTML = '<p class="loading">Detecting license plate...</p>';

        const API_KEY = 'w4tiynu7N3E90ZAZY8aT';
        const MODEL_ENDPOINT = 'license-plate-recognition-rxg4e/4';

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result.split(',')[1];
            axios({
                method: 'POST',
                url: `https://serverless.roboflow.com/${MODEL_ENDPOINT}`,
                params: { api_key: API_KEY },
                data: imageData,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }).then(response => {
                const predictions = response.data.predictions;
                licensePlateResults.innerHTML = '';
                if (predictions && predictions.length > 0) {
                    const platePrediction = predictions.find(p => p.class === 'license-plate');
                    if (platePrediction) {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        canvas.width = licensePlateImage.width;
                        canvas.height = licensePlateImage.height;
                        ctx.drawImage(licensePlateImage, 0, 0);

                        ctx.strokeStyle = 'red';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        const x = platePrediction.x - platePrediction.width / 2;
                        const y = platePrediction.y - platePrediction.height / 2;
                        ctx.rect(x, y, platePrediction.width, platePrediction.height);
                        ctx.stroke();

                        const title = document.createElement('h3');
                        title.textContent = 'Detected License Plate:';
                        licensePlateResults.appendChild(title);
                        licensePlateResults.appendChild(canvas);

                        const croppedCanvas = document.createElement('canvas');
                        const croppedCtx = croppedCanvas.getContext('2d');
                        croppedCanvas.width = platePrediction.width;
                        croppedCanvas.height = platePrediction.height;
                        croppedCtx.drawImage(canvas, x, y, platePrediction.width, platePrediction.height, 0, 0, platePrediction.width, platePrediction.height);

                        licensePlateResults.innerHTML += '<p class="loading">Reading license plate...</p>';
                        Tesseract.recognize(
                            croppedCanvas,
                            'eng',
                            { logger: m => console.log(m) }
                        ).then(({ data: { text } }) => {
                            licensePlateResults.innerHTML += `<h3>Recognized Text:</h3><p>${text}</p>`;
                        }).catch(err => {
                            console.error(err);
                            licensePlateResults.innerHTML += `<p class="error">Error during OCR: ${err.message}</p>`;
                        }).finally(() => {
                            licensePlateSubmitButton.disabled = false;
                        });

                    } else {
                        licensePlateResults.innerHTML = '<p>No license plate detected.</p>';
                        licensePlateSubmitButton.disabled = false;
                    }
                } else {
                    licensePlateResults.innerHTML = '<p>No license plate detected.</p>';
                    licensePlateSubmitButton.disabled = false;
                }
            }).catch(error => {
                console.error(error);
                licensePlateResults.innerHTML = `<p class="error">Error: ${error.message}. Please check the console for details.</p>`;
                licensePlateSubmitButton.disabled = false;
            });
        };
        reader.readAsDataURL(licensePlateImageFile);
    });
});
