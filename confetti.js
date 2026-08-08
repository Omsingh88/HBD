// Confetti & scroll animations for birthday website

(function() {
    // Create confetti particles
    const container = document.getElementById('confetti');
    const colors = ['#ff6ec4', '#fbbf24', '#67e8f9', '#a78bfa', '#34d399', '#f472b6', '#fcd34d'];

    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        const size = 6 + Math.random() * 8;
        const isCircle = Math.random() > 0.5;
        piece.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${isCircle ? size : size * 2.5}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: ${isCircle ? '50%' : '2px'};
            left: ${Math.random() * 100}%;
            top: -10%;
            opacity: 0.9;
            animation: confettiFall ${3 + Math.random() * 4}s linear infinite;
            animation-delay: ${Math.random() * 5}s;
            transform: rotate(${Math.random() * 360}deg);
        `;
        container.appendChild(piece);
    }

    // Add confetti keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes confettiFall {
            0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
            100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // Scroll reveal animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // If it's a gallery frame, start floating after entrance animation finishes
                if (entry.target.classList.contains('gallery-frame')) {
                    setTimeout(() => {
                        entry.target.classList.add('float');
                    }, 1000);
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.wish-card').forEach((el, index) => {
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });

    document.querySelectorAll('.gallery-frame').forEach((el, index) => {
        el.style.transitionDelay = `${index * 0.05}s`;
        observer.observe(el);
    });

    // Music Player Logic
    const music = document.getElementById('bgMusic');
    const musicBtn = document.getElementById('musicBtn');
    let isPlaying = false;

    if(musicBtn && music) {
        // Play/Pause button logic
        musicBtn.addEventListener('click', () => {
            if (isPlaying) {
                music.pause();
                musicBtn.textContent = '🎵 Play Music';
            } else {
                music.play();
                musicBtn.textContent = '⏸️ Pause Music';
            }
            isPlaying = !isPlaying;
        });

        // Entry Overlay Logic (guarantees a click to start music!)
        const overlay = document.getElementById('entry-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                // Play music on this definitive click
                music.play().then(() => {
                    isPlaying = true;
                    musicBtn.textContent = '⏸️ Pause Music';
                }).catch(e => console.log(e));

                // Fade out and remove the overlay
                overlay.style.opacity = '0';
                setTimeout(() => overlay.remove(), 800);
            });
        }
    }

})();
