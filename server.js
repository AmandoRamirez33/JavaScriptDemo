// server.js
const express = require("express");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const activePlayers = {};  

// -----------------------------
// CREATE SESSION
// -----------------------------
app.get("/session", (req, res) => {
    const sessionId = uuidv4();
    const weaselIndex = Math.floor(Math.random() * 3);

    activePlayers[sessionId] = {
        weaselIndex,
        attempts: 0,
        gameActive: true
    };

    console.log(` New Session Created → ${sessionId}`);
    console.log(`   Weasel Location: Box ${weaselIndex}`);

    res.json({ sessionId });
});

// -----------------------------
// PLAYER GUESS
// -----------------------------
app.post("/guess", (req, res) => {
    const { sessionId, guess, countdown } = req.body;
    const session = activePlayers[sessionId];

    if (!session) {
        return res.json({ error: "Session not found" });
    }

    session.attempts++;

    console.log(` Guess event (Session: ${sessionId})`);
    console.log(`   Guess: Box ${guess}`);
    console.log(`   Countdown before reveal: ${countdown}s`);
    console.log(`   Attempt #: ${session.attempts}`);

    if (guess === session.weaselIndex) {
        session.gameActive = false;

        console.log(`🎉 Correct guess! Player found the weasel in ${session.attempts} attempts.`);

        return res.json({
            result: "correct",
            attempts: session.attempts
        });
    }

    console.log("❌ Wrong guess.");

    return res.json({ result: "wrong" });
});


// -----------------------------
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
