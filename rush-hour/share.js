/* ============================================================================
   SOCIAL SHARING FUNCTIONS FOR RUSH HOUR
   Powered by Pixcodream
   ============================================================================ */

/**
 * Sanitize user input to prevent XSS
 */
function sanitizeInput(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML.substring(0, 20); // Limit length too
}

/**
 * Share score to Twitter
 */
function shareToTwitter() {
    const playerName = sanitizeInput(document.getElementById('playerNameInput').value) || 'Player';
    const moves = document.getElementById('finalScore').textContent;
    const url = 'https://games.pixcodream.com/games/rush-hour/';

    const text = `I solved a Rush Hour puzzle in just ${moves} moves on Pixcodream Playroom! Can you beat that? 🚗🧩`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

    window.open(twitterUrl, '_blank', 'width=550,height=420');
}

/**
 * Share score to WhatsApp
 */
function shareToWhatsApp() {
    const playerName = sanitizeInput(document.getElementById('playerNameInput').value) || 'Player';
    const moves = document.getElementById('finalScore').textContent;
    const url = 'https://games.pixcodream.com/games/rush-hour/';

    const text = `Hey! I solved a Rush Hour puzzle in just ${moves} moves on Pixcodream Playroom! 🚗🧩\n\nCan you beat my score? Try it here: ${url}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;

    window.open(whatsappUrl, '_blank');
}

/**
 * Share score to LinkedIn
 */
function shareToLinkedIn() {
    const url = 'https://games.pixcodream.com/games/rush-hour/';
    const moves = document.getElementById('finalScore').textContent;

    const summary = `I solved a Rush Hour puzzle in just ${moves} moves! 🚗🧩`;
    const linkedinUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(summary + '\n\n' + url)}`;

    window.open(linkedinUrl, '_blank', 'width=550,height=420');
}

/**
 * Share to Instagram (opens Instagram app with message)
 */
function shareToInstagram() {
    downloadScoreImage();

    setTimeout(() => {
        alert('📸 Score card downloaded! Now share it to your Instagram story or feed!\n\nTip: Add the text "Can you solve it faster? 🚗 games.pixcodream.com/games/rush-hour/"');
    }, 500);
}

/**
 * Download score card as image (9:16 vertical format)
 */
function downloadScoreImage() {
    const playerName = sanitizeInput(document.getElementById('playerNameInput').value) || 'Player';
    const moves = document.getElementById('finalScore').textContent;

    // Create canvas for 9:16 vertical format (1080x1920 for Instagram story)
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    const pixelFont = '"Press Start 2P", "Courier New", monospace';

    // Load background pattern and game image
    const bgPattern = new Image();
    const gameImage = new Image();
    bgPattern.crossOrigin = 'anonymous';
    gameImage.crossOrigin = 'anonymous';
    bgPattern.src = 'images/background-pattern.jpg';
    gameImage.src = 'images/rush-hour.png';

    let bgLoaded = false;
    let gameLoaded = false;

    function drawCanvas() {
        if (!bgLoaded || !gameLoaded) return;

        // Fill with dark blue background first
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, 1080, 1920);

        // Draw tiled background pattern
        const patternSize = 600;
        ctx.globalAlpha = 0.75;
        for (let y = 0; y < 1920; y += patternSize) {
            for (let x = 0; x < 1080; x += patternSize) {
                ctx.drawImage(bgPattern, x, y, patternSize, patternSize);
            }
        }
        ctx.globalAlpha = 1.0;

        // Add subtle gradient overlay
        const gradient = ctx.createLinearGradient(0, 0, 0, 1920);
        gradient.addColorStop(0, 'rgba(20, 25, 45, 0.3)');
        gradient.addColorStop(1, 'rgba(15, 20, 40, 0.5)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1080, 1920);

        // Draw decorative border frame
        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 8;
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(100, 80);
        ctx.lineTo(200, 80);
        ctx.moveTo(880, 80);
        ctx.lineTo(980, 80);
        ctx.moveTo(980, 80);
        ctx.lineTo(980, 180);
        ctx.moveTo(980, 1740);
        ctx.lineTo(980, 1840);
        ctx.moveTo(980, 1840);
        ctx.lineTo(880, 1840);
        ctx.moveTo(200, 1840);
        ctx.lineTo(100, 1840);
        ctx.moveTo(100, 1840);
        ctx.lineTo(100, 1740);
        ctx.moveTo(100, 180);
        ctx.lineTo(100, 80);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw game image with neon border
        const imgWidth = 480;
        const imgHeight = 640;
        const imgX = (1080 - imgWidth) / 2;
        const imgY = 120;

        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 6;
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 30;
        ctx.strokeRect(imgX - 20, imgY - 20, imgWidth + 40, imgHeight + 40);
        ctx.shadowBlur = 0;

        ctx.drawImage(gameImage, imgX, imgY, imgWidth, imgHeight);

        // Game title
        ctx.fillStyle = '#ffcc00';
        ctx.font = `bold 56px ${pixelFont}`;
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 25;
        ctx.fillText('RUSH HOUR', 540, 850);
        ctx.shadowBlur = 0;

        // Player name
        ctx.fillStyle = '#00f3ff';
        ctx.font = `bold 60px ${pixelFont}`;
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 20;
        ctx.fillText(playerName.toUpperCase(), 540, 980);
        ctx.shadowBlur = 0;

        // Score box
        const scoreBoxX = 140;
        const scoreBoxY = 1040;
        const scoreBoxWidth = 800;
        const scoreBoxHeight = 340;

        ctx.fillStyle = 'rgba(10, 15, 30, 0.8)';
        ctx.fillRect(scoreBoxX, scoreBoxY, scoreBoxWidth, scoreBoxHeight);

        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 8;
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 35;
        ctx.strokeRect(scoreBoxX, scoreBoxY, scoreBoxWidth, scoreBoxHeight);
        ctx.shadowBlur = 0;

        // Moves label
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold 55px ${pixelFont}`;
        ctx.fillText('MOVES', 540, 1140);

        // Moves value
        ctx.fillStyle = '#39ff14';
        ctx.font = `bold 180px ${pixelFont}`;
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 50;
        ctx.fillText(moves, 540, 1320);
        ctx.shadowBlur = 0;

        // Challenge text
        ctx.fillStyle = '#ff4444';
        ctx.font = `bold 42px ${pixelFont}`;
        ctx.shadowColor = '#ff4444';
        ctx.shadowBlur = 30;
        ctx.fillText('CAN YOU SOLVE', 540, 1500);
        ctx.fillText('IT FASTER?', 540, 1580);
        ctx.shadowBlur = 0;

        // Website URL
        ctx.fillStyle = '#00f3ff';
        ctx.font = `bold 35px ${pixelFont}`;
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 20;
        ctx.fillText('games.pixcodream.com', 540, 1700);
        ctx.shadowBlur = 0;

        // Branding
        ctx.fillStyle = '#999999';
        ctx.font = '32px Arial, sans-serif';
        ctx.fillText('Pixcodream Playroom', 540, 1800);

        // Download the image
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rush-hour-${moves}-moves-${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 'image/png');
    }

    bgPattern.onload = function() {
        bgLoaded = true;
        drawCanvas();
    };

    gameImage.onload = function() {
        gameLoaded = true;
        drawCanvas();
    };

    bgPattern.onerror = function() {
        bgLoaded = true;
        drawCanvas();
    };

    gameImage.onerror = function() {
        alert('Error loading game image. Please try again.');
    };
}

// Make functions globally available
window.shareToTwitter = shareToTwitter;
window.shareToWhatsApp = shareToWhatsApp;
window.shareToLinkedIn = shareToLinkedIn;
window.shareToInstagram = shareToInstagram;
window.downloadScoreImage = downloadScoreImage;
