
const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const cors = require("cors");
const { Worker } = require("worker_threads");

const app = express();

// Serve static files
app.use(express.static(__dirname));
app.use(cors());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = 5000;

let stats = {
    totalBlocked: 24856,
    activeAttacks: 142,
    criticalAlerts: 18,
    protectedSystems: 1247,
    threatCounts: {
        Malware: 10,
        Phishing: 8,
        DDoS: 6,
        Intrusion: 5
    }
};

// Start Worker Thread
const worker = new Worker(`
    const { parentPort } = require('worker_threads');
    
    function generateThreat() {
        const types = ["Malware", "Phishing", "DDoS", "Intrusion"];
        const type = types[Math.floor(Math.random() * types.length)];
        
        parentPort.postMessage({
            type: type,
            totalBlocked: Math.floor(Math.random() * 5),
            activeAttacks: Math.floor(Math.random() * 200),
            criticalAlerts: Math.floor(Math.random() * 30)
        });
    }

    setInterval(generateThreat, 2000);
`, { eval: true });

worker.on("message", (data) => {
    stats.threatCounts[data.type]++;
    stats.totalBlocked += data.totalBlocked;
    stats.activeAttacks = data.activeAttacks;
    stats.criticalAlerts = data.criticalAlerts;

    const payload = {
        timestamp: new Date().toLocaleTimeString(),
        stats: stats
    };

    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(payload));
        }
    });
});

server.listen(PORT, () => {
    console.log("Server running on http://localhost:" + PORT+"/?id=1%20union%20select");
});


// Cyber Alert Route
app.get("/cyber-alert", (req, res) => {
    res.json({
        alert: true,
        message: "Suspicious activity detected on this server!"
    });
});
