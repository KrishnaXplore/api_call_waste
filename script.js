document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('upload-form');
    const imageInput = document.getElementById('image-input');
    const resultContainer = document.getElementById('result-container');
    const submitButton = form.querySelector('button[type="submit"]');
    const clearButton = document.getElementById('clear-btn');
    const uploadArea = document.querySelector('.upload-area');
    const imagePreview = document.getElementById('image-preview');

    // --- NEW: Image Preview Logic ---
    imageInput.addEventListener('change', () => {
        const file = imageInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.src = e.target.result;
                uploadArea.classList.add('has-file');
            }
            reader.readAsDataURL(file);
        }
    });

    // --- NEW: Clear Button Logic ---
    clearButton.addEventListener('click', () => {
        // Reset the form
        form.reset(); 
        
        // Remove the preview
        uploadArea.classList.remove('has-file');
        imagePreview.src = "#";
        
        // Clear the result
        resultContainer.textContent = '';
        
        // Re-enable the submit button if it was disabled
        submitButton.disabled = false;
        submitButton.textContent = 'Classify';
    });


    // --- Form Submission Logic (existing) ---
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const file = imageInput.files[0];
        if (!file) {
            alert('Please select an image first.');
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        submitButton.disabled = true;
        submitButton.textContent = 'Classifying...';
        resultContainer.textContent = 'Analyzing image...';

        try {
            const response = await fetch('/api/classify', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Server error.');
            }

            const result = await response.json();
            // Assuming the API returns something like { prediction: "cardboard (99.9%)" }
            const predictionText = result.prediction.confidences 
                ? `${result.prediction.label} (${(result.prediction.confidences[0].confidence * 100).toFixed(2)}%)`
                : result.prediction;
                
            resultContainer.textContent = `Prediction: ${predictionText}`;

        } catch (error) {
            resultContainer.textContent = `Error: ${error.message}`;
            console.error(error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Classify';
        }
    });
});