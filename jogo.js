let playerName = '';

function startGame() {
    playerName = document.getElementById('playerName').value;
    if (playerName.trim() === '') {
        alert('Digite um nome!');
        return;
    }

    document.getElementById('menu').style.display = 'none';

    const config = {
        type: Phaser.AUTO,
        width: 800,
        height: 600,
        parent: 'game',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 800 },
                debug: false
            }
        },
        scene: [MainScene]
    };

    new Phaser.Game(config);
}

class MainScene extends Phaser.Scene {
    constructor() {
        super('MainScene');
    }

    preload() {
        this.load.image('player', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
        this.load.image('obstacleBox', 'assets/6a21179c.png'); // CORRETO: pasta asset e nome da imagem
    }

    create() {
        this.gameOver = false;
        this.score = 0;
        this.speed = -200;
        this.jumpCount = 0;

        this.scoreText = this.add.text(10, 10, 'Score: 0', { font: '20px Arial', fill: '#fff' });

        this.ground = this.add.rectangle(400, 580, 800, 40, 0x006400);
        this.physics.add.existing(this.ground, true);

        this.player = this.physics.add.sprite(100, 500, 'player').setScale(1.5);
        this.player.setCollideWorldBounds(true);
        this.physics.add.collider(this.player, this.ground);

        this.obstacles = this.physics.add.group({ allowGravity: false });
        this.physics.add.collider(this.player, this.obstacles, this.hitObstacle, null, this);

        this.input.keyboard.on('keydown-SPACE', this.jump, this);

        this.activities = [
            "Prova Badge 1", "Badge 2 - Arquiteto", "Badge 3 - Redes", "Metodologias Ágeis",
            "Sistemas Operacionais", "HTML", "CSS", "JavaScript", "GDD", "Fluxograma",
            "Loops", "Variáveis", "Minecraft EDU", "IoT"
        ];
        this.currentActivity = 0;

        this.time.addEvent({
            delay: 2000,
            callback: this.spawnObstacle,
            callbackScope: this,
            loop: true
        });

        this.scoreTimer = this.time.addEvent({
            delay: 100,
            callback: () => { if (!this.gameOver) this.score += 1; },
            callbackScope: this,
            loop: true
        });
    }

    jump() {
        if (this.player.body.touching.down) {
            this.player.setVelocityY(-450);
            this.jumpCount = 1;
        } else if (this.jumpCount < 2) {
            this.player.setVelocityY(-350);
            this.jumpCount++;
        }
    }

    spawnObstacle() {
        if (this.currentActivity >= this.activities.length || this.gameOver) return;

        const x = 850;
        const y = 530;

        const box = this.obstacles.create(x, y, 'obstacleBox').setScale(0.3);
        box.setVelocityX(this.speed);
        box.setImmovable(true);

        const label = this.add.text(x, y - 25, this.activities[this.currentActivity], {
            fontSize: '12px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 4, y: 2 }
        }).setOrigin(0.5);

        box.label = label;

        this.currentActivity++;

        if (this.currentActivity === this.activities.length) {
            this.time.delayedCall(6000, () => {
                if (!this.gameOver) {
                    this.victory();
                }
            });
        }
    }

    hitObstacle(player, obstacle) {
        if (this.gameOver) return;

        this.physics.pause();
        player.setTint(0xff0000);
        this.gameOver = true;

        this.saveScore();
        this.showGameOverScreen(false);
    }

    victory() {
        this.gameOver = true;
        this.physics.pause();
        this.saveScore();
        this.showGameOverScreen(true);
    }

    saveScore() {
        let ranking = JSON.parse(localStorage.getItem('ranking')) || [];
        ranking.push({ name: playerName, score: this.score });
        ranking.sort((a, b) => b.score - a.score);
        ranking = ranking.slice(0, 5);
        localStorage.setItem('ranking', JSON.stringify(ranking));
    }

    showGameOverScreen(isVictory) {
        let gameOverDiv = document.createElement('div');
        gameOverDiv.innerHTML = `
            <h1>${isVictory ? "Vitória!" : "Fim de Jogo"}</h1>
            <p>Score: ${this.score}</p>
            <p>${isVictory ? "Parabéns! Você concluiu o semestre!" : "Você bateu ao não resistir aos obstáculos do semestre!"}</p>
            <h3>${isVictory ? '"Resiliência e Evolução!"' : '"Tente novamente com dedicação!"'}</h3>
            <button onclick="location.reload()">Voltar ao Menu</button>
        `;
        Object.assign(gameOverDiv.style, {
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: '#fff',
            padding: '30px',
            border: '2px solid #000',
            textAlign: 'center',
            zIndex: '999'
        });
        document.body.appendChild(gameOverDiv);
    }

    update() {
        if (this.gameOver) return;

        if (this.player.body.touching.down) {
            this.jumpCount = 0;
        }

        this.scoreText.setText('Score: ' + this.score);

        this.obstacles.getChildren().forEach(obstacle => {
            obstacle.label.x = obstacle.x;
            if (obstacle.x < -50) {
                obstacle.label.destroy();
                obstacle.destroy();
            }
        });

        if (this.score > 500) {
            this.speed = -300;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    let ranking = JSON.parse(localStorage.getItem('ranking')) || [];
    let rankingList = document.getElementById('rankingList');
    rankingList.innerHTML = '';
    ranking.forEach(player => {
        let li = document.createElement('li');
        li.textContent = `${player.name} - ${player.score}`;
        rankingList.appendChild(li);
    });
});
