const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

//Sets up  storage to hold player that is waiting.
let waitingPlayer = null;
//Holds players in current session.
let players = {};

app.use(cors());
app.use(express.json());


//Receives the mode choice made by the connected player.
app.post('/', (req, res) => {
    const data = req.body;
    console.log('Received data:', data);
    currentMode = data.choice;
    res.json({message: 'Data received successfully'});
});


//Sends data to user to allow them to update board to what server has currently (polling, necessary when using AJAX).
app.get('/polling', (req, res) => {
    res.json({
        //The data needed to be updated.
        board: board,
        currentPlayer: currentPlayer,
        winner: winner,
        draw: draw
    });
});


//receives 'reset' request from user.
app.post('/reset', (req, res) => {
    const data = req.body;
    console.log('Received data:', data);

    resetFunc()
    reset = true;

    console.log(reset);
    res.json({ message: 'reset initiated', reset});

    reset = false;
});


//Receives 'join' requests from user for online PVP.
app.post('/join', (req, res) => {
    console.log('Received data in /join:', req.body);
    //Stores the randomly generated ID in server.
    const playerId = req.body.id;

    //Checks if there are any other waiting players.
    if(!waitingPlayer) {
        //If there are no other waiting players the player currently waiting for an opponent is assigned the random ID.
        waitingPlayer = playerId;
        //Since this is the first player they are assigned 'X' as their name.
        players[playerId] = {player: 'X'};
        //Data is returned to user.
        res.json({id: playerId, player: 'X'});
    }else {
        if (waitingPlayer !== playerId) {
            //If the waiting player is not the one who is already assigned an ID they are assigned their own one and given 'O' as their name.
            players[playerId] = {player: 'O'};
            //Data is returned to second user.
            res.json({id: playerId, player: 'O'});
        }
    }
})


//Receives the move made by the player.
app.post('/move', (req, res) => {
    const dataM = req.body;
    console.log('Received data:', dataM);
    currentMove = dataM.move;
    //ID of that user is stored with that move so that the correct symbol/name is displayed on screen.
    id = dataM.id;

    //Checks which mode was picked prior and makes the given move within the correct game mode.
    if (currentMode == "PvP") {
        pvp(currentMove);
    }else if (currentMode == "random") {
        random(currentMove);
    }else if (currentMode == "intermediate") {
        intermediate(currentMove);
    }else if (currentMode == "O-PVP") {
        onlinePVP(currentMove, dataM.id);
    }else if (currentMode == "minMax") {
        minmaxPlay(currentMove)
    }

    //Data is returned to player to their screen can be updated locally.
    console.log(board, currentPlayer);
    res.json({ message: 'Move accepted', board, currentPlayer, winner, draw});
});


"use strict";


//Global server variables necessary across all/most game modes being initialized.
let board = Array(9).fill(null);
let currentPlayer = 'X'; 
let winner = null; 
let filled = Array(9).fill(false);
let threeLine = false;
let count = 1;
let playerInput = null; 
let lastPlayer = null;
let currentMove = null;
let reset = null;
let currentMode = null; 
let draw = false;


//Function to reset the global variables so when returned to user makes everything blank.
function resetFunc() {
    board = Array(9).fill(null); 
    currentPlayer = 'X'; 
    winner = null; 
    filled = Array(9).fill(false);
    threeLine = false;
    count = 1;
    playerInput = null; 
    lastPlayer = null;
    currentMove = null;
    draw = false;
}


//Checks if the grid on screen is completely full.
function filledGrid() {
    for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
            return false;
        }
    }

    //If the screen is full true is returned so the game knows not to allow any more moves.
    return true;
}


//Function to check if there is a winner for the game.
function checkWinner() {
    //Looks for the winning combination.
    if (board[0] == board[1] && board[1] == board[2] ) {
        //Who ever started that winning combination has their name identified by finding who's name is on the first position of the pattern (process is the same for each pattern).
        winner = board[0];
        //Updates user's local database with the winner, if the winner has won before the score is incremented by 1 and updated in table.
        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            //Error handling.
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }

    if (board[3] == board[4] && board[4] == board[5]) {
        winner = board[3];
        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {

            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }

    if (board[6] == board[7] && board[7] == board[8]) {
        winner = board[6];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
    
    if (board[0] == board[4] && board[4] == board[8]) {
        winner = board[0];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
    
    if (board[2] == board[4] && board[4] == board[6]) {
        winner = board[2];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
    
    if (board[0] == board[3] && board[3] == board[6]) {
        winner = board[0];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
    
    if (board[1] == board[4] && board[4] == board[7]) {
        winner = board[1];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
    
    if (board[2] == board[5] && board[5] == board[8]) {
        winner = board[2];

        database.run(`INSERT INTO scores (id, score) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET score = score + 1`, [winner], function (err) {
            if (err) {
                console.error('Error inserting scores:', err.message);
            }else {
                console.log('Data inserted');
            }
        });

        return;
    }
}


//Function to check if a winning pattern has been completed by a user (3 of same symbol in a row).
function rowCheck() {
    //Checks board against all of the winning combinations until one is found.
    if (board[0] == board[1] && board[1] == board[2] ) {
        if (board[0] != null) {
            threeLine = true;
        }
    }
    else if (board[3] == board[4] && board[4] == board[5]) {
        if (board[3] != null) {
            threeLine = true;
        }
    }
    else if (board[6] == board[7] && board[7] == board[8]) {
        if (board[6] != null) {
            threeLine = true;
        }
    }
    else if (board[0] == board[4] && board[4] == board[8]) {
        if (board[0] != null) {
            threeLine = true;
        }
    }
    else if (board[2] == board[4] && board[4] == board[6]) {
        if (board[2] != null) {
            threeLine = true;
        }
    }
    else if (board[0] == board[3] && board[3] == board[6]) {
        if (board[0] != null) {
            threeLine = true;
        }
    }
    else if (board[1] == board[4] && board[4] == board[7]) {
        if (board[1] != null) {
            threeLine = true;
        }
    }
    else if (board[2] == board[5] && board[5] == board[8]) {
        if (board[2] != null) {
            threeLine = true;
        }
    }else{
        //If no winning combination is found then 'threeLine' variable remains false and the game continues until it is true.
        threeLine = false;
    }
}




function checkWinnerMin() {
    //Looks for the winning combination.
    if (board[0] == board[1] && board[1] == board[2] ) {
        //Who ever started that winning combination has their name identified by finding who's name is on the first position of the pattern (process is the same for each pattern).

        return board[0];
    }

    if (board[3] == board[4] && board[4] == board[5]) {


        return board[3];
    }

    if (board[6] == board[7] && board[7] == board[8]) {
        



        return board[6];
    }
    
    if (board[0] == board[4] && board[4] == board[8]) {



        return board[0];
    }
    
    if (board[2] == board[4] && board[4] == board[6]) {



        return board[2];
    }
    
    if (board[0] == board[3] && board[3] == board[6]) {



        return board[0];
    }
    
    if (board[1] == board[4] && board[4] == board[7]) {


        return board[1];
    }
    
    if (board[2] == board[5] && board[5] == board[8]) {



        return board[2];
    }
}


//Function for handling local multiplayer PVP.
function pvp(cell) {
    console.log("Processing PvP move at index:", cell);
    //Ensues the selected 'cell' the player is trying to place their symbol at isn't already occupied.
    if (board[cell] === null) {
        //If true the player's symvol is placed at the desired position.
        board[cell] = currentPlayer;
        console.log(`Placed ${currentPlayer} at position ${cell}`);

        currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
    } else {
        //If not true the player symbol won't place and the player may attempt until they select an empty 'cell'.
        console.warn("Cell already occupied!", cell);
    }

    console.log("Updated board:", board);

    //Checks for valid winning pattern (see function).
    rowCheck();

    if (threeLine == true) {
        //If there is a valid pattern the winner is determined (see function).
        checkWinner()
    }
    else if (filledGrid() === true) {
        //If the grid is full but no winning patterns are on board the user is notified that this is a draw.
        console.log("Draw!")
        draw = true
    }
}


//Sets first turn to player: X.
let turn = 'X';
//Function for online PVP which takes the player's move and unique ID so that the server knows which connected player made the move.
function onlinePVP(cell, id) {
    console.log("Processing online PvP move at index:", cell);

    //Checks if the selected 'cell' is empty and it is the turn of the player requesting the move.
    if (board[cell] === null && turn === players[id].player) {
        //If this is true the current  player is updated to the symbol of the player who's turn it is.
        currentPlayer = players[id].player
        //The position on board requested it updated to the symbol of the player.
        board[cell] = players[id].player
        console.log(`Placed ${currentPlayer} at position ${cell}`);
        //The turn is then switched by checking who's turn it is and then changing it to the opposite.
        turn = (turn) === 'X'? 'O' : 'X';
        //The same logic is used for the current player.
        currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
    } else {
        //Player can't make move if it is not their turn or cell is occupied.
        console.log('Turn:', turn, 'Player symbol:', players[id].player);
        console.warn("Cell already occupied!", cell);
    }

    console.log("Updated board:", board);

    //Winning combination is checked (see function).
    rowCheck();

    if (threeLine == true) {
        //Winning combination is checked (see function).
        checkWinner()
    }
    else if (filledGrid() === true) {
        //A draw is determined if the grid is full but no winning combination.
        console.log("Draw!")
        draw = true
    }
}


//Function to generate a random position for 'random AI' to place it's symbol at.
function randomRoll() {
    let randomButton = Math.floor(Math.random() * 9);

    //Generates again until the position is not one that is currently occupied.
    while (board[randomButton] != null) {
        randomButton = Math.floor(Math.random() * 9);
    }

    return randomButton;
}


//Function to handle 'random AI' game mode logic.
function random(cell) {
    console.log("Processing Random move at index:", cell);

    if (board[cell] === null) {
        board[cell] = currentPlayer;
        console.log(`Placed ${currentPlayer} at position ${cell}`);
        console.log("Updated board:", board)

        rowCheck();

        if (threeLine === true) {
            checkWinner();
            return;
        }

        currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
        console.log("Player O's turn.");

        if (filledGrid() == false && currentPlayer === 'O') {
            let AiNum = randomRoll();

            while (board[AiNum] !== null) { 
                AiNum = randomRoll();
            }
    
            board[AiNum] = currentPlayer;
            currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
            console.log("Player X's turn.");
        }
    }else {
        console.warn("Cell already occupied!", cell);
    }

    //Winning combination is checked (see function).
    rowCheck();

    if (threeLine == true) {
        //Winner is checked (see function).
        checkWinner()
    }
    else if (filledGrid() === true) {
        //A draw is determined if the grid is full but no winning combination.
        console.log("Draw!")
        draw = true
    }
}


//Function to find winning move for intermediate AI.
function findWinMov(symbol) {
    //Loops through board spaces and if they are blank it temporarily places symbol to see if a winning combination is possible for given symbol.
    for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
            board[i] = symbol;

            rowCheck();

            //Returns position if resulting in winning combination.
            if (threeLine === true) {
                board[i] = null;
                threeLine = false;

                return i;
            }

            board[i] = null;
        }
    }

    return null;
}


//Function for intermediate AI game logic.
function intermediate(cell) {
    threeLine = false;

    //Handles player's move.
    if (board[cell] === null) {
        board[cell] = currentPlayer;
        console.log(`Placed ${currentPlayer} at position ${cell}`);
        console.log("Updated board:", board)

        //Checks for winner before AI to prevent invalid moves.
        rowCheck();

        if (threeLine === true) {
            checkWinner(); 
            return; 
        }

        //Switches player.
        currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
        console.log("Player O's turn.");
        
        //AI's move logic, checks for winning combinations for both AI and player.
        if (filledGrid() === false && currentPlayer === "O") {
            let winMovO = findWinMov("O");
            let winMovX = findWinMov("X");

            if (winMovO !== null && board[winMovO] === null) {
                board[winMovO] = currentPlayer;
                /*debug*/
                console.log(board[winMovO], winMovO, currentPlayer);
            }   
            else if (winMovX !== null && board[winMovX] === null) {
                board[winMovX] = currentPlayer;
                /*debug*/
                console.log(board[winMovX], winMovX, currentPlayer);
            //If no winning combinations are there a random move is picked.
            }else {
            let AiNum = randomRoll();

            while (board[AiNum] !== null) { 
            AiNum = randomRoll();
            }

            board[AiNum] = currentPlayer;
            /*debug*/
            console.log(board[AiNum], AiNum, currentPlayer);
            }

            currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
            console.log("Current player is X");
        }
    }

    //Winner checking.

    rowCheck();

    if (threeLine == true) {
        checkWinner()
        
        for (let i = 0; i < 9; i++) {
            console.log(board[i], i);
        }
    }
    else if (filledGrid() === true) {
        for (let i = 0; i < 9; i++) {
            console.log(board[i], i);
        }

        console.log("Draw!")
        draw = true
    }
}


//Runs Min-Max algorithm.
function minMaxAi(maximising) {
    let bestScore = maximising ? -Infinity : +Infinity;
    let move = null;

    rowCheck();
    let winner = checkWinnerMin();

    //Assigns weighting value based on who is winning or losing.
    if (winner === 'X' && threeLine === true){
        return {score: -1};
    }else if (winner === 'O' && threeLine === true) {
        return {score: 1};
    } else if (filledGrid() === true) {
        return {score: 0};
    }
    
    //Loops over board and simulates moves for each player by temporarily placing symbol.
    for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
            if (maximising === true) {
                board[i] = 'O';
            }else {
                board[i] = 'X';
            }

            //Updates score by recursive call and resets board position back to null.
            let score = minMaxAi(!maximising).score;
            board[i] = null;
            
            //Maximizes AI's score to try and win.
            if (maximising === true) {
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            //Minimsises player's chance of winning by blocking move.
            }else {
                if (maximising === false) {
                    if (score < bestScore) {
                        bestScore = score;
                        move = i;
                    }
                }
            }
        }
    }

    //The best score is returned and depending on whether the space was blank the move is returned.
    if (move != null) {
        return {score: bestScore, move: move};
    }else {
        return {score: bestScore};
    }
} 


//Function to set AI's move.
function aiMove() {
    let result = minMaxAi(true);
    let position = result.move;
    board[position] = currentPlayer;
    currentPlayer = 'X';
}


//Function to initiate Min-Max mode and set player's move.
function minmaxPlay(cell) {
    if (board[cell] === null) {
        board[cell] = currentPlayer;
        currentPlayer = 'O';
        console.log(`Placed ${currentPlayer} at position ${cell}`);
        console.log("Updated board:", board)

        aiMove();
    }

    //Winner checking process.
    rowCheck();

    if (threeLine == true) {
        checkWinnerMin()
        
        for (let i = 0; i < 9; i++) {
            console.log(board[i], i);
        }
    }
    else if (filledGrid() === true) {
        for (let i = 0; i < 9; i++) {
            console.log(board[i], i);
        }

        console.log("Draw!")
        draw = true
    }


}


//Database setup and creation.
const sqlite3 = require('sqlite3').verbose();
const database = new sqlite3.Database('./TicTacToeData1.db', (err) => {

    if (err) {
        console.error('Error opening database:', err.message);
    }else {
        console.log('Connected to local database.');
    }
});

//Create table for database
database.run(`CREATE TABLE IF NOT EXISTS scores (
    id STRING PRIMARY KEY,
    score INTEGER
)`);

process.on('SIGINT', () => {
    database.close((err) => {
        if (err) {
            console.error("Unable to close database:", err.message);
        } else {
            console.log("Successfully closed database.");
        }
        process.exit(0);
    });
});


app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});