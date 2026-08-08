// Rendering functions for the birthday game

function drawBackground(ctx, W, H, level, camX, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, level.bg1);
    grad.addColorStop(1, level.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Parallax stars
    for (let i = 0; i < 60; i++) {
        const sx = ((i * 137 + 50) % W + camX * 0.1) % W;
        const sy = (i * 97 + 30) % H;
        const r = (i % 3) + 1;
        const alpha = 0.3 + 0.3 * Math.sin(time * 0.002 + i);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
    }
}

function drawTiles(ctx, level, camX, camY, W, H, time) {
    const startC = Math.max(0, Math.floor(camX / TILE));
    const endC = Math.min(level.cols, Math.ceil((camX + W) / TILE) + 1);
    const startR = Math.max(0, Math.floor(camY / TILE));
    const endR = Math.min(level.rows, Math.ceil((camY + H) / TILE) + 1);

    for (let r = startR; r < endR; r++) {
        for (let c = startC; c < endC; c++) {
            const t = level.tiles[r][c];
            if (t === 1 || t === 5) {
                const x = c * TILE - camX;
                const y = r * TILE - camY + (t === 5 ? Math.sin(time * 0.003 + c) * 4 : 0);

                // Block body
                ctx.fillStyle = level.platformColor;
                ctx.fillRect(x, y, TILE, TILE);

                // Top highlight
                ctx.fillStyle = level.platformTop;
                ctx.fillRect(x, y, TILE, 4);

                // Edge lines
                ctx.strokeStyle = 'rgba(0,0,0,0.2)';
                ctx.strokeRect(x, y, TILE, TILE);
            }
        }
    }
}

function drawCollectibles(ctx, items, camX, camY, time) {
    items.forEach((item, i) => {
        if (item.collected) return;
        const x = item.x - camX;
        const y = item.y - camY + Math.sin(time * 0.004 + i) * 6;
        const sz = TILE;

        // Glow
        ctx.shadowColor = item.type === 'gift' ? '#fbbf24' : '#f472b6';
        ctx.shadowBlur = 15;

        ctx.font = `${sz - 4}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.type === 'gift' ? '🎁' : '🍰', x + sz / 2, y + sz / 2);

        ctx.shadowBlur = 0;
    });
}

function drawPortal(ctx, portal, camX, camY, time) {
    if (!portal) return;
    const x = portal.x - camX + TILE / 2;
    const y = portal.y - camY + TILE / 2;
    const r = 18 + Math.sin(time * 0.005) * 4;

    // Outer glow
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r + 15);
    grad.addColorStop(0, 'rgba(168,85,247,0.8)');
    grad.addColorStop(0.5, 'rgba(236,72,153,0.3)');
    grad.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r + 15, 0, Math.PI * 2);
    ctx.fill();

    // Inner portal
    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', x, y);
}

function drawPlayer(ctx, player, camX, camY, time) {
    const x = player.x - camX;
    const y = player.y - camY;
    const w = player.w;
    const h = player.h;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 2, w / 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    bodyGrad.addColorStop(0, '#fbbf24');
    bodyGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 10, w - 8, h - 10, 6);
    ctx.fill();

    // Face
    const faceX = x + w / 2;
    const faceY = y + h / 2;

    // Eyes
    ctx.fillStyle = '#1e293b';
    const eyeOff = player.dir > 0 ? 2 : -2;
    ctx.beginPath();
    ctx.arc(faceX - 6 + eyeOff, faceY - 2, 3, 0, Math.PI * 2);
    ctx.arc(faceX + 6 + eyeOff, faceY - 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(faceX, faceY + 4, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();

    // Party hat
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.moveTo(faceX, y - 4);
    ctx.lineTo(faceX - 10, y + 12);
    ctx.lineTo(faceX + 10, y + 12);
    ctx.closePath();
    ctx.fill();

    // Hat pom
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(faceX, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawParticles(ctx, particles, camX, camY) {
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - camX, p.y - camY, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function drawLevelTitle(ctx, W, name, alpha) {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.font = "bold 36px 'Fredoka One', cursive";
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(name, W / 2, 80);
    ctx.globalAlpha = 1;
}
