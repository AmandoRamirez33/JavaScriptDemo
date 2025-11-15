let sessionId = null;
let gameOver = false;

async function createSession() {
    const res = await fetch("/session");
    const data = await res.json();
    sessionId = data.sessionId;
}

createSession();

// ------------------------------------------
// COUNTDOWN + GUESS HANDLING
// ------------------------------------------
async function handleGuess(boxIndex) {
    if (gameOver || sessionId === null) return;

    const box = document.getElementById("box" + (boxIndex + 1));
    const originalText = box.innerText;

    let countdown = 3;
    box.innerText = countdown;

    // Countdown animation
    const interval = setInterval(() => {
        countdown--;
        if (countdown > 0) {
            box.innerText = countdown;
        } else {
            clearInterval(interval);
        }
    }, 1000);

    // Wait 3 seconds before revealing result
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const response = await fetch("/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            sessionId: sessionId,
            guess: boxIndex,
            countdown: 3
        })
    });

    const result = await response.json();

    if (result.result === "wrong") {
        box.innerText = "❌";
        document.getElementById("message").innerText =
            "Not here! Try another box.";
    }

    if (result.result === "correct") {
        gameOver = true;

        // Replace box contents with the weasel image
        box.innerHTML = `<img src="weasel.png" class="weasel-img">`;

        document.getElementById("message").innerText =
            `🎉 You found the weasel in ${result.attempts} attempts!`;
    }
}
    
// Attach listeners
window.onload = () => {
    document.querySelectorAll(".box").forEach((box, index) => {
        box.addEventListener("click", () => handleGuess(index));
    });
};
