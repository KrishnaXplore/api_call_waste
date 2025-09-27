require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { Client } = require('@gradio/client');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.static(__dirname)); // Serve static files

// Multer setup for handling file uploads in memory
const upload = multer({ storage: multer.memoryStorage() });

// API Route to handle image classification
app.post('/api/classify', upload.single('image'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image file provided.' });
    }

    try {
        // Use Hugging Face Space from .env
        const client = await Client.connect(process.env.HUGGING_FACE_SPACE);

        // Send the uploaded image buffer as a Blob
        const result = await client.predict("/predict", {
            image: new Blob([req.file.buffer], { type: req.file.mimetype })
        });

        // Return the prediction
        res.json({ prediction: result.data[0] });

    } catch (error) {
        console.error('Error classifying image:', error);
        res.status(500).json({ error: 'Failed to classify image.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
