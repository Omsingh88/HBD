// Main game engine
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameWrapper = canvas.parentElement;

let W, H;
function resize() {
    const rect = gameWrapper.getBoundingClientRect();
    W = canvas.width = Math.floor(rect.width);
    H = canvas.height = Math.floor(rect.height);
}
resize();
window.addEventListener('resize', resize);


// Game state
const keys = {};
let currentLevel = 0;
let player = { x: 0, y: 0, w: 32, h: 36, vx: 0, vy: 0, dir: 1, grounded: false };
let particles = [];
let giftsCollected = 0, cakesCollected = 0;
let totalGifts = 0, totalCakes = 0;
let gameState = 'start'; // start, playing, win
let levelTitleAlpha = 0;
let time = 0;

// Input
const gameKeys = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','w','a','d'];
window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if (gameState === 'playing' && gameKeys.includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key] = false; });

// Touch controls
let touchLeft = false, touchRight = false, touchJump = false;
canvas.addEventListener('touchstart', handleTouch, { passive: false });
canvas.addEventListener('touchmove', handleTouch, { passive: false });
canvas.addEventListener('touchend', () => { touchLeft = touchRight = touchJump = false; });

function handleTouch(e) {
    e.preventDefault();
    touchLeft = touchRight = touchJump = false;
    for (const t of e.touches) {
        if (t.clientY < H * 0.5) touchJump = true;
        else if (t.clientX < W * 0.5) touchLeft = true;
        else touchRight = true;
    }
}

function loadLevel(idx) {
    const lvl = LEVELS[idx];
    // Reset collectibles
    lvl.collectibles.forEach(c => c.collected = false);
    player.x = lvl.playerStart[0] * TILE;
    player.y = lvl.playerStart[1] * TILE;
    player.vx = 0; player.vy = 0;
    giftsCollected = 0; cakesCollected = 0;
    totalGifts = lvl.collectibles.filter(c => c.type === 'gift').length;
    totalCakes = lvl.collectibles.filter(c => c.type === 'cake').length;
    particles = [];
    levelTitleAlpha = 2.5;
    updateHUD();
}

function updateHUD() {
    document.getElementById('giftCount').textContent = giftsCollected;
    document.getElementById('giftTotal').textContent = totalGifts;
    document.getElementById('cakeCount').textContent = cakesCollected;
    document.getElementById('cakeTotal').textContent = totalCakes;
    document.getElementById('levelNum').textContent = currentLevel + 1;
}

function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6 - 2,
            size: Math.random() * 4 + 2,
            color,
            life: 1
        });
    }
}

function tileAt(level, px, py) {
    const c = Math.floor(px / TILE);
    const r = Math.floor(py / TILE);
    if (r < 0 || r >= level.rows || c < 0 || c >= level.cols) return 0;
    return level.tiles[r][c];
}

function getTileY(level, r, c, time) {
    const t = level.tiles[r]?.[c];
    if (t === 5) return r * TILE + Math.sin(time * 0.003 + c) * 4;
    return r * TILE;
}

function update() {
    const lvl = LEVELS[currentLevel];
    const spd = 4.5, jumpForce = -10, gravity = 0.45;

    // Horizontal movement
    if (keys['ArrowLeft'] || keys['a'] || touchLeft) { player.vx = -spd; player.dir = -1; }
    else if (keys['ArrowRight'] || keys['d'] || touchRight) { player.vx = spd; player.dir = 1; }
    else player.vx *= 0.7;

    // Jump
    if ((keys['ArrowUp'] || keys['w'] || keys[' '] || touchJump) && player.grounded) {
        player.vy = jumpForce;
        player.grounded = false;
    }

    // Gravity
    player.vy += gravity;
    if (player.vy > 12) player.vy = 12;

    // Move X
    player.x += player.vx;
    // Collide X
    const pLeft = player.x + 4, pRight = player.x + player.w - 4;
    const pTop = player.y + 2, pBot = player.y + player.h - 2;

    for (let py = pTop; py <= pBot; py += TILE / 2) {
        if (tileAt(lvl, pLeft, py)) { player.x = (Math.floor(pLeft / TILE) + 1) * TILE - 4; player.vx = 0; }
        if (tileAt(lvl, pRight, py)) { player.x = Math.floor(pRight / TILE) * TILE - player.w + 4; player.vx = 0; }
    }

    // Move Y
    player.y += player.vy;
    player.grounded = false;

    // Collide Y
    const pL2 = player.x + 6, pR2 = player.x + player.w - 6;
    for (let px = pL2; px <= pR2; px += TILE / 2) {
        // Feet
        if (player.vy >= 0 && tileAt(lvl, px, player.y + player.h)) {
            const r = Math.floor((player.y + player.h) / TILE);
            const c = Math.floor(px / TILE);
            const tileTop = getTileY(lvl, r, c, time);
            player.y = tileTop - player.h;
            player.vy = 0;
            player.grounded = true;
        }
        // Head
        if (player.vy < 0 && tileAt(lvl, px, player.y)) {
            player.y = (Math.floor(player.y / TILE) + 1) * TILE;
            player.vy = 0;
        }
    }

    // Fall off bottom
    if (player.y > lvl.rows * TILE + 100) {
        player.x = lvl.playerStart[0] * TILE;
        player.y = lvl.playerStart[1] * TILE;
        player.vx = 0; player.vy = 0;
    }

    // Keep in bounds left
    if (player.x < 0) player.x = 0;

    // Collect items
    lvl.collectibles.forEach(item => {
        if (item.collected) return;
        const dx = (player.x + player.w / 2) - (item.x + TILE / 2);
        const dy = (player.y + player.h / 2) - (item.y + TILE / 2);
        if (Math.abs(dx) < 28 && Math.abs(dy) < 28) {
            item.collected = true;
            if (item.type === 'gift') {
                giftsCollected++;
                spawnParticles(item.x + TILE / 2, item.y + TILE / 2, '#fbbf24', 12);
            } else {
                cakesCollected++;
                spawnParticles(item.x + TILE / 2, item.y + TILE / 2, '#f472b6', 12);
            }
            updateHUD();
        }
    });

    // Portal check
    const allCollected = giftsCollected === totalGifts && cakesCollected === totalCakes;
    if (allCollected && lvl.portal) {
        const dx = (player.x + player.w / 2) - (lvl.portal.x + TILE / 2);
        const dy = (player.y + player.h / 2) - (lvl.portal.y + TILE / 2);
        if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
            if (currentLevel < LEVELS.length - 1) {
                currentLevel++;
                loadLevel(currentLevel);
            } else {
                gameState = 'win';
                document.getElementById('winScreen').style.display = 'flex';
                document.getElementById('hud').style.display = 'none';
                createFireworks();
            }
        }
    }

    // Particles
    particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.1;
        p.life -= 0.02;
    });
    particles = particles.filter(p => p.life > 0);

    // Level title fade
    if (levelTitleAlpha > 0) levelTitleAlpha -= 0.015;
}

function render() {
    const lvl = LEVELS[currentLevel];

    // Camera
    let camX = player.x - W / 2 + player.w / 2;
    let camY = player.y - H / 2 + player.h / 2;
    camX = Math.max(0, Math.min(camX, lvl.cols * TILE - W));
    camY = Math.max(0, Math.min(camY, lvl.rows * TILE - H));

    drawBackground(ctx, W, H, lvl, camX, time);
    drawTiles(ctx, lvl, camX, camY, W, H, time);
    drawCollectibles(ctx, lvl.collectibles, camX, camY, time);
    drawPortal(ctx, lvl.portal, camX, camY, time);
    drawPlayer(ctx, player, camX, camY, time);
    drawParticles(ctx, particles, camX, camY);
    drawLevelTitle(ctx, W, lvl.name, Math.min(1, levelTitleAlpha));

    // Touch controls overlay
    if ('ontouchstart' in window) {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = '#fff';
        ctx.font = '48px serif';
        ctx.textAlign = 'center';
        ctx.fillText('⬅️', W * 0.15, H * 0.85);
        ctx.fillText('➡️', W * 0.85, H * 0.85);
        ctx.fillText('⬆️', W * 0.5, H * 0.3);
        ctx.globalAlpha = 1;
    }
}

function gameLoop() {
    time++;
    if (gameState === 'playing') {
        update();
        render();
    }
    requestAnimationFrame(gameLoop);
}

function createFireworks() {
    const container = document.getElementById('fireworks');
    container.innerHTML = '';
    const colors = ['#ff6ec4', '#fbbf24', '#67e8f9', '#a78bfa', '#34d399'];
    for (let i = 0; i < 40; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
            position:absolute;
            width:${4 + Math.random() * 8}px;
            height:${4 + Math.random() * 8}px;
            background:${colors[i % colors.length]};
            border-radius:50%;
            left:${Math.random() * 100}%;
            top:${Math.random() * 100}%;
            animation: fwk ${1 + Math.random() * 2}s ease-out infinite;
            animation-delay: ${Math.random() * 2}s;
        `;
        container.appendChild(dot);
    }
    // Add animation keyframes
    if (!document.getElementById('fwkStyle')) {
        const style = document.createElement('style');
        style.id = 'fwkStyle';
        style.textContent = `
            @keyframes fwk {
                0% { transform: scale(0) translateY(0); opacity: 1; }
                50% { opacity: 1; }
                100% { transform: scale(1.5) translateY(-60px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Start button
document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('hud').style.display = 'flex';
    gameState = 'playing';
    currentLevel = 0;
    loadLevel(0);
});

// Replay button
document.getElementById('replayBtn').addEventListener('click', () => {
    document.getElementById('winScreen').style.display = 'none';
    document.getElementById('hud').style.display = 'flex';
    gameState = 'playing';
    currentLevel = 0;
    loadLevel(0);
});

gameLoop();
