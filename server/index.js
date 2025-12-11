// --- 1. CHARGEMENT DES SECRETS (Fichier .env) ---
require('dotenv').config(); 

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');

// --- 2. CONFIGURATION DU SERVEUR ---
const app = express();
app.use(cors()); 

// On récupère les infos secrètes depuis le fichier .env
const port = process.env.PORT || 3000;
const SECRET_KEY = process.env.PASSWORD_API; 

// Base de données temporaire (juste une liste dans la mémoire)
let messagesRecus = []; 

// --- 3. SÉCURITÉ (Le Vigile) ---
// Ce code vérifie le mot de passe avant de donner les messages
app.use('/messages', (req, res, next) => {
    const authHeader = req.headers['authorization'];

    // Si le mot de passe envoyé par le site est différent de celui du .env
    if (authHeader !== SECRET_KEY) {
        return res.status(403).json({ error: "⛔ Accès interdit ! Mauvais mot de passe." });
    }
    next(); // Sinon, on laisse passer
});

// --- 4. LA ROUTE (L'API) ---
// C'est ici que React vient chercher les infos
app.get('/messages', (req, res) => {
    res.json(messagesRecus);
});

// Lancement du serveur API
app.listen(port, () => {
    console.log(` Serveur API sécurisé prêt sur http://localhost:${port}`);
});


// --- 5. LE ROBOT WHATSAPP ---
const client = new Client({
    authStrategy: new LocalAuth(), // Sauvegarde la session pour ne pas rescanner le QR code
    puppeteer: {
        args: ['--no-sandbox'] // Option souvent nécessaire pour éviter des bugs sur certains PC
    }
});

client.on('qr', (qr) => {
    console.log('📱 SCANNE CE QR CODE AVEC WHATSAPP :');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log(' Le Bot WhatsApp est connecté et prêt !');
});

client.on('message', async (message) => {
    console.log("📩 Nouveau message de : " + message.from);

    // On ajoute le message à la liste
    messagesRecus.push({
        id: message.id.id,
        from: message.from,
        body: message.body,
        date: new Date().toLocaleTimeString()
    });

    // Petite réponse automatique pour tester
    if (message.body.toLowerCase() === 'ping') {
        await message.reply('pong 🏓');
    }
});

// Allumage du robot
client.initialize();