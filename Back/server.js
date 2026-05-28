const express = require('express');
const app = express();

const { generateUploadURL } = require('./S3.js');

const cors = require('cors');

app.use(cors());
app.use(express.json()); // Add this to parse JSON bodies
app.use(express.static('front'));

app.post('/s3Url', async (req, res) => {
    try {
        const { filename } = req.body;
        console.log('Generating S3 URL for file:', filename);
        
        if (!filename) {
            return res.status(400).send({ error: 'Filename is required' });
        }

        const url = await generateUploadURL(filename);
        console.log('Generated URL successfully');
        res.send({ url });
    } catch (error) {
        console.error('Error in /s3Url endpoint:', error);
        res.status(500).send({ error: error.message });
    }
});

app.listen(8080, () => {
    console.log('Server is running on port 8080');
});