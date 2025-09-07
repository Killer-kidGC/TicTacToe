const board = [];
for (let i = 1; i <= 9; i++) {

    board.push(i);

    if (i % 3 === 0) {
        board.push("\n");
    }

}
console.log(board.join(""));