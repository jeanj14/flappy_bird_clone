// board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//bird
let birdWidth = 34;
let birdHeight = 24;
let birdX = boardWidth/8;
let birdY = boardHeight/2;
let birdImage

let bird = {
    x : birdX,
    y : birdY,
    width : birdWidth,
    height : birdHeight
}

//pipes
let pipeArray = [];
let pipeWidth = 64;
let pipeHeight = 512;
let pipeX = boardWidth;
let pipeY = 0;

let topPipeImage;
let bottomPipeImage;

//physics
let velocityX = -2;
let velocityY = 0;
let gravity = 0.4;


let gameStart = false
let gameOver = false;
let score  = 0;
let pipeIntervalId = null; // Track interval for pipes

let wingSound = new Audio("./assets/audios/sfx_wing.wav");
let hitSound = new Audio("./assets/audios/sfx_hit.wav");
let bgm = new Audio("./assets/audios/bgm_mario.mp3");
let dieSound = new Audio("./assets/audios/sfx_die.wav")

window.onload = () => {
    board = document.getElementById("board")
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    //load images
    birdImage = new Image();
    birdImage.src = "./assets/images/flappybird.png";
    birdImage.onload = () => {
        //  console.log("Page is loaded")
         context.drawImage(birdImage, bird.x, bird.y, bird.width, bird.height)
    }

    topPipeImage = new Image();
    topPipeImage.src = "./assets/images/toppipe.png";

    bottomPipeImage = new Image();
    bottomPipeImage.src = "./assets/images/bottompipe.png"

    requestAnimationFrame(update);
    document.addEventListener("keydown", handleKeyDown);
    // Don't start pipes yet!
}


function update() {
    requestAnimationFrame(update)
    context.clearRect(0, 0, board.width, board.height);

    if (!gameStart) {
        // Title screen
        context.fillStyle = "white";
        context.font = "40px sans-serif";
        context.fillText("FLAPPY BIRD", 60, 200);
        context.font = "25px sans-serif";
        context.fillText("Press Space to Start", 50, 250);
        context.drawImage(birdImage, bird.x, bird.y, bird.width, bird.height);
        return;
    }

    // Draw pipes even if gameOver
    for (let i = 0; i < pipeArray.length; i++){
        let pipe = pipeArray[i];
        pipe.x += gameOver ? 0 : velocityX; // Stop pipes if gameOver
        context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);
    }

    // Draw bird
    if (!gameOver) {
        velocityY += gravity;
        bird.y = Math.max(bird.y + velocityY, 0)
    }
    context.drawImage(birdImage, bird.x, bird.y, bird.width, bird.height);

    if (!gameOver) {
        if (bird.y > board.height){
            dieSound.play();
            gameOver = true;
        }

        for (let i = 0; i < pipeArray.length; i++){
            let pipe = pipeArray[i];
            if (!pipe.passed && bird.x > pipe.x + pipe.width){
                score += 0.5;
                pipe.passed = true;
            }
            if (detectCollision(bird, pipe)){
                hitSound.play();
                gameOver = true;
            }
        }
        
        //clear pipes
        while (pipeArray.length > 0 && pipeArray[0].x < -pipeWidth){
            pipeArray.shift()
        }
    }

    //score
    context.fillStyle = "white";
    context.font = "45px sans-serif"
    context.fillText(score, 5, 45);

    if (gameOver){
        context.font = "45px sans-serif"
        context.fillText("GAME OVER", 5, 90)
        bgm.pause();
        bgm.currentTime = 0;
        // Pipes and bird remain visible
        return;
    }
}

function placePipes() {

    let randomPipeY = pipeY - pipeHeight/4 - Math.random() * (pipeHeight/2);
    let openingSpace = board.height/4;

    let topPipe = {
        img : topPipeImage,
        x : pipeX,
        y : randomPipeY,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }

    pipeArray.push(topPipe);

    let bottomPipe = {
        img : bottomPipeImage,
        x : pipeX,
        y : randomPipeY + pipeHeight + openingSpace,
        width : pipeWidth,
        height : pipeHeight,
        passed : false
    }

    pipeArray.push(bottomPipe)
}

function handleKeyDown(e) {
    if (!gameStart && (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX")) {
        gameStart = true;
        velocityY = -6; // Optional: bird jumps on start
        pipeIntervalId = setInterval(placePipes, 1500);
        return;
    }
    moveBird(e);
}

function moveBird(e){
    //jump
    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyX"){
        velocityY = -8;
        if (bgm.paused){
            bgm.play()
        }
        bgm.loop = true;
        wingSound.play()
    }

    //reset
    if (gameOver){
        bird.y = birdY;
        pipeArray = [];
        score = 0;
        gameOver = false;
        velocityY = 0;
        // Stop pipes and show title again
        clearInterval(pipeIntervalId);
        gameStart = false;
    }
}

function detectCollision(a, b){
    return a.x < b.x + b.width &&
            a.x + a.width > b.x && 
            a.y < b.y + b.height &&
            a.y + a.height > b.y;
}