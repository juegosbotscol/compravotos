class CoinCatcherGame {
    constructor() {
        this.gameArea = document.getElementById('gameArea');
        this.player = document.getElementById('player');
        this.scoreDisplay = document.getElementById('score');
        this.gameStatusDisplay = document.getElementById('gameStatus');
        this.gameStatusBadItem = document.getElementById('gameStatusBadItem');
        this.restartBtn = document.getElementById('restartBtn');
        this.pauseBtn = document.getElementById('pauseBtn');

        this.score = 0;
        this.gameRunning = true;
        this.gamePaused = false;
        this.playerX = this.gameArea.clientWidth / 2;
        this.playerY = this.gameArea.clientHeight - 80;
        this.playerWidth = 60;
        this.playerHeight = 60;
        this.coinSize = 40;
        this.gameSpeed = 1;
        this.difficulty = 1;

        this.touchActive = false;
        this.touchX = 0;
        this.mouseX = 0;

        this.coins = [];
        this.coinIdCounter = 0;
        this.missedCoins = 0; // Contador de monedas perdidas
        this.lastPlayerX = this.playerX; // Para detectar dirección de movimiento
        this.alvarinTimer = null; // Timer para revertir personaje
        this.alvarinMode = false; // Modo alvarin activo (multiplica puntos x5)
        
        // IDs de loops para poder cancelarlos
        this.coinLoopId = null;
        this.badItemLoopId = null;
        this.alvarinLoopId = null;
        this.gameLoopId = null;

        this.setupEventListeners();
        this.startGame();
    }

    setupEventListeners() {
        // Touch events para móviles
        this.gameArea.addEventListener('touchstart', (e) => this.handleTouchStart(e), false);
        this.gameArea.addEventListener('touchmove', (e) => this.handleTouchMove(e), false);
        this.gameArea.addEventListener('touchend', (e) => this.handleTouchEnd(e), false);

        // Mouse events para escritorio
        this.gameArea.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.gameArea.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.gameArea.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.gameArea.addEventListener('mouseleave', (e) => this.handleMouseUp(e));

        // Botón reiniciar
        this.restartBtn.addEventListener('click', () => this.restart());

        // Botón pausa
        this.pauseBtn.addEventListener('click', () => this.togglePause());

        // Keyboard events (teclas de flecha)
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        this.keyPressed = {};
    }

    handleTouchStart(e) {
        this.touchActive = true;
        const touch = e.touches[0];
        this.touchX = touch.clientX - this.gameArea.getBoundingClientRect().left;
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (!this.touchActive) return;

        const touch = e.touches[0];
        const gameRect = this.gameArea.getBoundingClientRect();
        this.touchX = touch.clientX - gameRect.left;

        // Mover el jugador al punto táctil
        this.playerX = Math.max(this.playerWidth / 2, Math.min(this.touchX, this.gameArea.clientWidth - this.playerWidth / 2));
        this.updatePlayerPosition();
    }

    handleTouchEnd(e) {
        this.touchActive = false;
    }

    handleMouseDown(e) {
        const gameRect = this.gameArea.getBoundingClientRect();
        this.mouseX = e.clientX - gameRect.left;
        this.touchActive = true;
    }

    handleMouseMove(e) {
        if (!this.touchActive) return;

        const gameRect = this.gameArea.getBoundingClientRect();
        this.mouseX = e.clientX - gameRect.left;

        this.playerX = Math.max(this.playerWidth / 2, Math.min(this.mouseX, this.gameArea.clientWidth - this.playerWidth / 2));
        this.updatePlayerPosition();
    }

    handleMouseUp(e) {
        this.touchActive = false;
    }

    handleKeyDown(e) {
        this.keyPressed[e.key] = true;
        const speed = 15;

        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            this.playerX = Math.max(this.playerWidth / 2, this.playerX - speed);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            this.playerX = Math.min(this.gameArea.clientWidth - this.playerWidth / 2, this.playerX + speed);
        }

        this.updatePlayerPosition();
    }

    handleKeyUp(e) {
        this.keyPressed[e.key] = false;
    }

    updatePlayerPosition() {
        const leftPosition = this.playerX - this.playerWidth / 2;
        this.player.style.left = leftPosition + 'px';

        // Detectar dirección de movimiento y voltear la imagen
        const playerImg = this.player.querySelector('.player-img');
        if (playerImg) {
            if (this.playerX < this.lastPlayerX) {
                // Movimiento a la izquierda - voltear imagen
                playerImg.style.transform = 'scaleX(-1)';
            } else if (this.playerX > this.lastPlayerX) {
                // Movimiento a la derecha - imagen normal
                playerImg.style.transform = 'scaleX(1)';
            }
        }

        this.lastPlayerX = this.playerX;
    }

    startGame() {
        // Cancelar loops anteriores si existen
        if (this.coinLoopId) clearTimeout(this.coinLoopId);
        if (this.badItemLoopId) clearTimeout(this.badItemLoopId);
        if (this.alvarinLoopId) clearTimeout(this.alvarinLoopId);
        if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
        
        this.gameStatusDisplay.textContent = '';
        this.gameStatusBadItem.textContent = '';
        this.gameStatusBadItem.classList.remove('show');
        this.createCoinLoop();
        this.createBadItemLoop();
        this.createAlvarinItemLoop();
        this.gameLoopId = requestAnimationFrame(() => this.gameLoop());
    }

    createCoinLoop() {
        if (!this.gameRunning) return;

        const delay = Math.max(300, 1000 - this.difficulty * 50);
        const coin = this.createCoin();

        this.coinLoopId = setTimeout(() => this.createCoinLoop(), delay);
    }

    createBadItemLoop() {
        if (!this.gameRunning) return;

        // Los items malos aparecen cada 4-6 segundos
        const delay = 4000 + Math.random() * 2000;
        this.createBadItem();

        this.badItemLoopId = setTimeout(() => this.createBadItemLoop(), delay);
    }

    createAlvarinItemLoop() {
        if (!this.gameRunning) return;

        // Los items alvarin aparecen cada 8-10 segundos
        const delay = 8000 + Math.random() * 2000;
        this.createAlvarinItem();

        this.alvarinLoopId = setTimeout(() => this.createAlvarinItemLoop(), delay);
    }

    createCoin() {
        const coin = document.createElement('div');
        coin.classList.add('coin');
        coin.id = `coin-${this.coinIdCounter++}`;
        
        const img = document.createElement('img');
        img.src = 'img/moneda.png';
        img.alt = 'Moneda';
        coin.appendChild(img);

        const randomX = Math.random() * (this.gameArea.clientWidth - this.coinSize);
        const coinSpeed = 2 + this.gameSpeed * 0.5;

        const coinObj = {
            element: coin,
            x: randomX,
            y: -this.coinSize,
            speed: coinSpeed,
            id: coin.id,
            type: 'coin'
        };

        coin.style.left = randomX + 'px';
        coin.style.top = '-' + this.coinSize + 'px';

        this.gameArea.appendChild(coin);
        this.coins.push(coinObj);

        return coinObj;
    }

    createBadItem() {
        const badItem = document.createElement('div');
        badItem.classList.add('bad-item');
        badItem.id = `baditem-${this.coinIdCounter++}`;
        
        const img = document.createElement('img');
        img.src = 'img/petruche.png';
        img.alt = 'Bomba';
        badItem.appendChild(img);

        const randomX = Math.random() * (this.gameArea.clientWidth - this.coinSize);
        const itemSpeed = 2 + this.gameSpeed * 0.5;

        const badItemObj = {
            element: badItem,
            x: randomX,
            y: -this.coinSize,
            speed: itemSpeed,
            id: badItem.id,
            type: 'baditem'
        };

        badItem.style.left = randomX + 'px';
        badItem.style.top = '-' + this.coinSize + 'px';

        this.gameArea.appendChild(badItem);
        this.coins.push(badItemObj);

        return badItemObj;
    }

    createAlvarinItem() {
        const alvarinItem = document.createElement('div');
        alvarinItem.classList.add('alvarin-item');
        alvarinItem.id = `alvarin-${this.coinIdCounter++}`;
        
        const img = document.createElement('img');
        img.src = 'img/alvarin.png';
        img.alt = 'Alvarin';
        alvarinItem.appendChild(img);

        const randomX = Math.random() * (this.gameArea.clientWidth - this.coinSize);
        const itemSpeed = 2 + this.gameSpeed * 0.5;

        const alvarinItemObj = {
            element: alvarinItem,
            x: randomX,
            y: -this.coinSize,
            speed: itemSpeed,
            id: alvarinItem.id,
            type: 'alvarin'
        };

        alvarinItem.style.left = randomX + 'px';
        alvarinItem.style.top = '-' + this.coinSize + 'px';

        this.gameArea.appendChild(alvarinItem);
        this.coins.push(alvarinItemObj);

        return alvarinItemObj;
    }

    gameLoop() {
        if (!this.gameRunning) return;

        if (!this.gamePaused) {
            this.updateCoins();
            this.checkCollisions();
        }

        this.gameLoopId = requestAnimationFrame(() => this.gameLoop());
    }

    updateCoins() {
        this.coins = this.coins.filter(coin => {
            coin.y += coin.speed;
            coin.element.style.top = coin.y + 'px';

            // Si la moneda sale de la pantalla
            if (coin.y > this.gameArea.clientHeight) {
                coin.element.remove();
                
                // Solo contar las monedas amarillas (coins), no las bombas
                if (coin.type === 'coin') {
                    this.missedCoins++;
                    
                    // Si se pierden 3 monedas, game over
                    if (this.missedCoins >= 3) {
                        this.endGame();
                    } else {
                        // Mostrar contador de votos perdidos permanentemente
                        this.gameStatusDisplay.textContent = `⚠️ Votos perdidos: ${this.missedCoins}/3`;
                    }
                }
                
                return false;
            }
            return true;
        });
    }

    checkCollisions() {
        const playerLeft = this.playerX - this.playerWidth / 2;
        const playerRight = this.playerX + this.playerWidth / 2;
        const playerTop = this.playerY;
        const playerBottom = this.playerY + this.playerHeight;

        this.coins.forEach((coin, index) => {
            const coinLeft = coin.x;
            const coinRight = coin.x + this.coinSize;
            const coinTop = coin.y;
            const coinBottom = coin.y + this.coinSize;

            // Detectar colisión
            if (!(playerRight < coinLeft || playerLeft > coinRight || playerBottom < coinTop || playerTop > coinBottom)) {
                if (coin.type === 'coin') {
                    this.catchCoin(coin);
                } else if (coin.type === 'baditem') {
                    this.catchBadItem(coin);
                } else if (coin.type === 'alvarin') {
                    this.catchAlvarin(coin);
                }
                this.coins.splice(index, 1);
            }
        });
    }

    catchCoin(coin) {
        const points = this.alvarinMode ? 5 : 1;
        this.score += points;
        this.scoreDisplay.textContent = this.score;
        coin.element.remove();

        // Efecto visual
        this.createScorePopup(coin.x, coin.y, this.alvarinMode ? '+5' : '+1');

        // Aumentar dificultad cada 20 votos
        this.difficulty = 1 + Math.floor(this.score / 20);
        this.gameSpeed = 1 + (this.difficulty - 1) * 0.3;
    }

    catchBadItem(badItem) {
        const previousScore = this.score;
        this.score = 0;
        this.scoreDisplay.textContent = this.score;
        badItem.element.remove();

        // Efecto visual de pérdida
        this.createScorePopup(badItem.x, badItem.y, `-${previousScore}`, true);

        // Mensaje de advertencia en el elemento separado
        this.gameStatusBadItem.textContent = '🇨🇴 Votos recuperados';
        this.gameStatusBadItem.classList.add('show');
        
        setTimeout(() => {
            if (this.gameRunning) {
                this.gameStatusBadItem.textContent = '';
                this.gameStatusBadItem.classList.remove('show');
            }
        }, 2500);
    }

    catchAlvarin(alvarinItem) {
        // No hace nada, solo se elimina
        alvarinItem.element.remove();
        
        // Cambiar personaje a personaje2.png por 5 segundos
        const playerImg = this.player.querySelector('.player-img');
        if (playerImg) {
            // Limpiar timer anterior si existe
            if (this.alvarinTimer) {
                clearTimeout(this.alvarinTimer);
            }
            
            // Cambiar a personaje2.png y activar modo alvarin
            playerImg.src = 'img/personaje2.png';
            this.alvarinMode = true;
            this.gameArea.classList.add('alvarin-mode');
            
            // Revertir a personaje1.png después de 5 segundos
            this.alvarinTimer = setTimeout(() => {
                if (this.gameRunning) {
                    playerImg.src = 'img/personaje1.png';
                    this.alvarinMode = false;
                    this.gameArea.classList.remove('alvarin-mode');
                }
                this.alvarinTimer = null;
            }, 5000);
        }
    }

    createScorePopup(x, y, text = '+1', isBadItem = false) {
        const popup = document.createElement('div');
        popup.textContent = text;
        popup.style.position = 'absolute';
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        popup.style.color = isBadItem ? '#ff6b6b' : '#4CAF50';
        popup.style.fontWeight = 'bold';
        popup.style.fontSize = isBadItem ? '24px' : '20px';
        popup.style.pointerEvents = 'none';
        popup.style.animation = 'popupFloat 1s ease-out forwards';

        const style = document.createElement('style');
        if (!document.querySelector('style[data-popup]')) {
            style.setAttribute('data-popup', 'true');
            style.textContent = `
                @keyframes popupFloat {
                    0% { transform: translateY(0); opacity: 1; }
                    100% { transform: translateY(-40px); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        this.gameArea.appendChild(popup);
        setTimeout(() => popup.remove(), 1000);
    }

    updateDifficulty() {
        // La dificultad se actualiza automáticamente en catchCoin()
    }

    endGame() {
        this.gameRunning = false;
        this.gameStatusDisplay.textContent = 'GAME OVER';
        this.alvarinMode = false;
        this.gameArea.classList.remove('alvarin-mode');
        
        // Cancelar todos los loops
        if (this.coinLoopId) clearTimeout(this.coinLoopId);
        if (this.badItemLoopId) clearTimeout(this.badItemLoopId);
        if (this.alvarinLoopId) clearTimeout(this.alvarinLoopId);
        if (this.gameLoopId) cancelAnimationFrame(this.gameLoopId);
        
        // Limpiar timer de alvarin si existe
        if (this.alvarinTimer) {
            clearTimeout(this.alvarinTimer);
            this.alvarinTimer = null;
        }

        // Mostrar pantalla de fin de juego
        setTimeout(() => {
            this.showGameOverScreen();
        }, 500);
    }

    showGameOverScreen() {
        const gameOverDiv = document.createElement('div');
        gameOverDiv.classList.add('game-over');
        gameOverDiv.innerHTML = `
            <div class="game-over-content">
                <h1>¡GAME OVER!</h1>
                <p>Perdiste 3 votos seguidos 😢</p>
                <p>Votos comprados: <strong>${this.score}</strong></p>
                <p>Dificultad alcanzada: Nivel ${this.difficulty}</p>
            </div>
            <div style="display: flex; gap: 10px; margin-top: 20px; justify-content: center; flex-wrap: wrap;">
                <button onclick="location.reload()">🎮 Jugar de Nuevo</button>
                <button onclick="window.location.href='index.html';">🏠 Menú</button>
            </div>
        `;

        document.body.appendChild(gameOverDiv);
    }

    restart() {
        this.score = 0;
        this.scoreDisplay.textContent = '0';
        this.gameRunning = true;
        this.gamePaused = false;
        this.difficulty = 1;
        this.gameSpeed = 1;
        this.missedCoins = 0;
        this.playerX = this.gameArea.clientWidth / 2;
        this.lastPlayerX = this.playerX;
        this.alvarinMode = false;
        this.gameArea.classList.remove('alvarin-mode');
        
        // Limpiar timer de alvarin si existe
        if (this.alvarinTimer) {
            clearTimeout(this.alvarinTimer);
            this.alvarinTimer = null;
        }
        
        // Restaurar imagen del personaje
        const playerImg = this.player.querySelector('.player-img');
        if (playerImg) {
            playerImg.src = 'img/personaje1.png';
        }
        
        this.coins.forEach(coin => coin.element.remove());
        this.coins = [];
        this.gameStatusDisplay.textContent = '';
        this.gameStatusBadItem.textContent = '';
        this.gameStatusBadItem.classList.remove('show');
        this.pauseBtn.textContent = '⏸️ Pausa';
        this.pauseBtn.classList.remove('paused');

        // Remover pantalla de game over si existe
        const gameOverScreen = document.querySelector('.game-over');
        if (gameOverScreen) {
            gameOverScreen.remove();
        }

        this.startGame();
    }

    togglePause() {
        if (this.gamePaused) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }

    pauseGame() {
        this.gamePaused = true;
        this.pauseBtn.textContent = '▶️ Reanudar';
        this.pauseBtn.classList.add('paused');
    }

    resumeGame() {
        this.gamePaused = false;
        this.pauseBtn.textContent = '⏸️ Pausa';
        this.pauseBtn.classList.remove('paused');
    }
}

// Iniciar el juego cuando carga la página
window.addEventListener('load', () => {
    const game = new CoinCatcherGame();
});
