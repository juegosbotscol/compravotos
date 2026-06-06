class CoinCatcherGame {
    constructor() {
        this.gameArea = document.getElementById('gameArea');
        this.player = document.getElementById('player');
        this.scoreDisplay = document.getElementById('score');
        this.gameStatusDisplay = document.getElementById('gameStatus');
        this.restartBtn = document.getElementById('restartBtn');

        // Elementos de pantallas
        this.startScreen = document.getElementById('startScreen');
        this.instructionsScreen = document.getElementById('instructionsScreen');
        this.gameContainer = document.getElementById('gameContainer');
        this.playBtn = document.getElementById('playBtn');
        this.instructionsBtn = document.getElementById('instructionsBtn');
        this.backBtn = document.getElementById('backBtn');

        this.score = 0;
        this.gameRunning = false;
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

        this.setupMenuListeners();
    }

    setupMenuListeners() {
        this.playBtn.addEventListener('click', () => this.startGameScreen());
        this.instructionsBtn.addEventListener('click', () => this.showInstructions());
        this.backBtn.addEventListener('click', () => this.showStartScreen());
    }

    showStartScreen() {
        this.startScreen.style.display = 'block';
        this.instructionsScreen.style.display = 'none';
        this.gameContainer.style.display = 'none';
    }

    showInstructions() {
        this.startScreen.style.display = 'none';
        this.instructionsScreen.style.display = 'block';
        this.gameContainer.style.display = 'none';
    }

    startGameScreen() {
        this.startScreen.style.display = 'none';
        this.instructionsScreen.style.display = 'none';
        this.gameContainer.style.display = 'flex';
        
        // Configurar el juego solo una vez
        if (!this.gameEventListenersSetup) {
            this.setupEventListeners();
            this.gameEventListenersSetup = true;
        }
        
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
    }

    startGame() {
        this.gameRunning = true;
        this.gameStatusDisplay.textContent = '¡Comienza el juego!';
        this.createCoinLoop();
        this.gameLoop();
    }

    createCoinLoop() {
        if (!this.gameRunning) return;

        const delay = Math.max(300, 1000 - this.difficulty * 50);
        const coin = this.createCoin();

        setTimeout(() => this.createCoinLoop(), delay);
    }

    createCoin() {
        const coin = document.createElement('div');
        coin.classList.add('coin');
        coin.id = `coin-${this.coinIdCounter++}`;

        const randomX = Math.random() * (this.gameArea.clientWidth - this.coinSize);
        const coinSpeed = 2 + this.gameSpeed * 0.5;

        const coinObj = {
            element: coin,
            x: randomX,
            y: -this.coinSize,
            speed: coinSpeed,
            id: coin.id
        };

        coin.style.left = randomX + 'px';
        coin.style.top = '-' + this.coinSize + 'px';

        this.gameArea.appendChild(coin);
        this.coins.push(coinObj);

        return coinObj;
    }

    gameLoop() {
        if (!this.gameRunning) return;

        this.updateCoins();
        this.checkCollisions();
        this.updateDifficulty();

        requestAnimationFrame(() => this.gameLoop());
    }

    updateCoins() {
        this.coins = this.coins.filter(coin => {
            coin.y += coin.speed;
            coin.element.style.top = coin.y + 'px';

            // Si la moneda sale de la pantalla
            if (coin.y > this.gameArea.clientHeight) {
                coin.element.remove();
                this.missedCoins++;
                
                // Si se pierden 3 monedas, game over
                if (this.missedCoins >= 3) {
                    this.endGame();
                } else {
                    // Mostrar contador de monedas perdidas
                    this.gameStatusDisplay.textContent = `⚠️ Monedas perdidas: ${this.missedCoins}/3`;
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
                this.catchCoin(coin);
                this.coins.splice(index, 1);
            }
        });
    }

    catchCoin(coin) {
        this.score++;
        this.scoreDisplay.textContent = this.score;
        coin.element.remove();

        // Efecto visual
        this.createScorePopup(coin.x, coin.y);

        // Aumentar dificultad
        this.difficulty = 1 + Math.floor(this.score / 5);
        this.gameSpeed = 1 + (this.difficulty - 1) * 0.3;
    }

    createScorePopup(x, y) {
        const popup = document.createElement('div');
        popup.textContent = '+1';
        popup.style.position = 'absolute';
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        popup.style.color = '#4CAF50';
        popup.style.fontWeight = 'bold';
        popup.style.fontSize = '20px';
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
        // La dificultad aumenta con cada 5 monedas atrapadas
        const newDifficulty = 1 + Math.floor(this.score / 5);
        if (newDifficulty > this.difficulty) {
            this.difficulty = newDifficulty;
            this.gameStatusDisplay.textContent = `¡Dificultad aumentada! Nivel: ${this.difficulty}`;
            setTimeout(() => {
                this.gameStatusDisplay.textContent = '';
            }, 2000);
        }
    }

    endGame() {
        this.gameRunning = false;
        this.gameStatusDisplay.textContent = 'GAME OVER';

        // Mostrar pantalla de fin de juego
        setTimeout(() => {
            this.showGameOverScreen();
        }, 500);
    }

    showGameOverScreen() {
        const gameOverDiv = document.createElement('div');
        gameOverDiv.classList.add('game-over');
        gameOverDiv.innerHTML = `
            <h1>¡GAME OVER!</h1>
            <p>Perdiste 3 monedas seguidas 😢</p>
            <p>Monedas atrapadas: <strong>${this.score}</strong></p>
            <p>Dificultad alcanzada: Nivel ${this.difficulty}</p>
            <div style="display: flex; gap: 10px; margin-top: 20px; justify-content: center;">
                <button onclick="location.reload()">🎮 Jugar de Nuevo</button>
                <button onclick="document.querySelector('.game-over').remove(); document.getElementById('gameContainer').style.display = 'none'; document.getElementById('startScreen').style.display = 'block';">🏠 Menú</button>
            </div>
        `;

        document.body.appendChild(gameOverDiv);
    }

    restart() {
        this.score = 0;
        this.scoreDisplay.textContent = '0';
        this.gameRunning = true;
        this.difficulty = 1;
        this.gameSpeed = 1;
        this.missedCoins = 0;
        this.coins.forEach(coin => coin.element.remove());
        this.coins = [];
        this.gameStatusDisplay.textContent = '¡Comienza el juego!';

        // Remover pantalla de game over si existe
        const gameOverScreen = document.querySelector('.game-over');
        if (gameOverScreen) {
            gameOverScreen.remove();
        }

        this.startGame();
    }
}

// Iniciar el juego cuando carga la página
window.addEventListener('load', () => {
    const game = new CoinCatcherGame();
    game.showStartScreen();
});
