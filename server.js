const express = require('express');
const { CosmosClient } = require("@azure/cosmos");
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static('public'));

const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;

let container;
if (endpoint && key) {
    const client = new CosmosClient({ endpoint, key });
    container = client.database("QuizDB").container("Items");
}

// API: Get all Quizzes
app.get('/api/quizzes', async (req, res) => {
    try {
        const { resources } = await container.items.readAll().fetchAll();
        res.json(resources);
    } catch (err) { res.status(500).send(err.message); }
});

// API: Add Quiz
app.post('/api/quizzes', async (req, res) => {
    try {
        const { resource } = await container.items.create(req.body);
        res.status(201).json(resource);
    } catch (err) { res.status(500).send(err.message); }
});

// API: Delete Quiz
app.delete('/api/quizzes/:id', async (req, res) => {
    try {
        await container.item(req.params.id, req.params.id).delete();
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).send(err.message); }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));