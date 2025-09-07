//Function to send game option to server.
function selectOption(buttonLabel) {
    //Takes the button clicked.
    const data = {
        choice: buttonLabel
    };
    
    //Sends to option selection postal point in server.
    fetch('http://127.0.0.1:3000', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        //Sends data in JSON.
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(responseData => {
        console.log('Server response:', responseData);
    })
    .catch(error => {
        console.error('Error', error);
    })
};


//Polling function to allow player's screen to continuously update to match server's data.
function pollingBoard() {
    fetch('http://127.0.0.1:3000/polling')
    .then(response => response.json())
    .then(responseData => {
        updateBoard(responseData.board);
        updateCurrentPlayer(responseData.currentPlayer);

        //Deactivates buttons when online PVP winner has been decided to eliminate invalid moves, winner is determined by server.
        if (responseData.winner) {
            deactivateButtons();
        }
    })

    .catch(error => console.error('Error getting board', error));
}
//Interval at which the screen refreshes with server data.
setInterval(pollingBoard, 500);


//Function which sends the move made by the user to the server, including the player's ID incase the mode is online.
function makeMove(buttonID) {
    const data = {
        move: buttonID,
        id: playerId
    };
    
    fetch('http://127.0.0.1:3000/move', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(responseData => {
        console.log('Server response:', responseData);

        if (responseData.message === 'Move accepted') {
            //Data returned from server used to update the board and current player.
            updateBoard(responseData.board);
            updateCurrentPlayer(responseData.currentPlayer);

            //Checks if a winner has been received and if so notifies user the game is over.
            if (responseData.winner != null) {
                console.log("Game Over");

                alert("The winner is: " +  responseData.winner);
                setTimeout(() => {

                    deactivateButtons();

                }, 100);
            }
            else if (responseData.draw != false) {
                console.log("Draw")
                alert("Draw");
                setTimeout(() => {
                    deactivateButtons();
                }, 100);

            }
        } else {
            alert(responseData.Message);
        }
    })
    .catch(error => {
        console.error('Error', error);
    })
};


//Function to let the user tell the server they want to reset the game.
function  reset(buttonID) {
    const data = {
        //Sends the reset button ID when pressed.
        reset: buttonID
    };

    fetch('http://127.0.0.1:3000/reset', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })

    .then(response => response.json())
    .then(responseData => {
        console.log('Server response:', responseData); 

        if (responseData.reset === true) {
            //Game is reset.
            resetGame();
        }
    })
}


//Function allowing the user to join an online PVP game with a unique ID to that the server can differentiate between moves made by different people.
function onlinePVP() {
    const data = {
        //Sends player ID.
        id : playerId
    };

    fetch('http://127.0.0.1:3000/join', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })

    .then(response => response.json())
    .then(responseData => {
        console.log('Server response:', responseData.id);

        if (responseData.id === playerId) {
            console.log("playerID is set to: ", responseData.playerID);
        }
    })
}


//The reset function refreshes the users screen which will be blank again if the server has also received the 'reset' request.
function resetGame() {
    //Refreshes screen.
    location.reload();
}


//Function to locally update user's board current state of board from server taken as an argument.
function updateBoard(board) {
    board.forEach((cell, index) => {
        const button = document.getElementById(`Button${index}`);
        button.textContent = cell || '';
    });
}


//Function locally updates who's go turn it is on user's screen.
function updateCurrentPlayer(currentPlayer) {
    console.log("Current player is: ", currentPlayer);
    //Updates HTML element with the current player sent from the server.
    const currentPlayerDisplay = document.getElementById('currentPlayer');
    currentPlayerDisplay.textContent = `Current Player: ${currentPlayer}`;
}


//Deactivates all board buttons.
function deactivateButtons() {
    document.getElementById("Button0").disabled = true;
    document.getElementById("Button1").disabled = true;
    document.getElementById("Button2").disabled = true;
    document.getElementById("Button3").disabled = true;
    document.getElementById("Button4").disabled = true;
    document.getElementById("Button5").disabled = true;
    document.getElementById("Button6").disabled = true;
    document.getElementById("Button7").disabled = true;
    document.getElementById("Button8").disabled = true;
}


//Set unique player ID for each session.
let playerId = sessionStorage.getItem("playerId");

if (!playerId) {
    playerId = Math.random().toString(36).slice(2, 11); //Generates a random ID unique to each player in the session.
    sessionStorage.setItem("playerId", playerId); //The generated ID is stored for the current session.
}

console.log("Your player ID:", playerId);

//Assigns all HTML button elements for 'modes' in this Java Script file.
const pvp = document.getElementById("PvP");
const random = document.getElementById("Random");
const intermediate = document.getElementById("Intermediate");
const minMax = document.getElementById("Min-Max");
const oPVP = document.getElementById("O-PVP");

//Assigns all HTML button elements on the board to variables in this Java Script file.
const button0 = document.getElementById("Button0");
const button1 = document.getElementById("Button1");
const button2 = document.getElementById("Button2");
const button3 = document.getElementById("Button3");
const button4 = document.getElementById("Button4");
const button5 = document.getElementById("Button5");
const button6 = document.getElementById("Button6");
const button7 = document.getElementById("Button7");
const button8 = document.getElementById("Button8");

//Adds event listeners so that when buttons are clicked their intended function is executed.
pvp.addEventListener("click", () => selectOption("PvP"));
random.addEventListener("click", () => selectOption("random"));
intermediate.addEventListener("click", () => selectOption("intermediate"));
minMax.addEventListener("click", () => selectOption("minMax"));
oPVP.addEventListener("click", () => selectOption("O-PVP"));
oPVP.addEventListener("click", () => onlinePVP());

const resetButton = document.getElementById("reset");

resetButton.addEventListener("click", () => reset("reset"));
//Adds event listeners so that when buttons are clicked their intended function is executed.
button0.addEventListener("click", () => makeMove(0));
button1.addEventListener("click", () => makeMove(1));
button2.addEventListener("click", () => makeMove(2));
button3.addEventListener("click", () => makeMove(3));
button4.addEventListener("click", () => makeMove(4));
button5.addEventListener("click", () => makeMove(5));
button6.addEventListener("click", () => makeMove(6));
button7.addEventListener("click", () => makeMove(7));
button8.addEventListener("click", () => makeMove(8));



