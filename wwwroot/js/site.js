// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.


class Config {
    static board = {
        size_X: 7, // MIN: 7 // 70
        size_Y: 7, // MIN: 7 // 50
        sideInviolacy: 50 // % // MIN: 50
    };
    static path = {
        // size_XY: 1,
        // amplitudeMin: 2, // MIN: 2 
        // amplitudeMax: 4,
        // amplitudePower: 50,
    };
}





function setBoard() {
    // Waidacja na poprawne wymiary planszy:
    if (Config.board.size_X < 7) Config.board.size_X = 7;
    if (Config.board.size_Y < 7) Config.board.size_Y = 7;
    if (((Config.board.size_X - 7) / 4) % 2 != 0) {
        while (((Config.board.size_X - 7) / 4) % 2 != 0) {
            Config.board.size_X++;
        }
    }
    if (((Config.board.size_Y - 7) / 4) % 2 != 0) {
        while (((Config.board.size_Y - 7) / 4) % 2 != 0) {
            Config.board.size_Y++;
        }
    }

    const board = Array.from({ length: Config.board.size_Y }, () => new Uint8Array(Config.board.size_X));
    
    return board;
}

function setBoundaries(board) {
    const size_X = Config.board.size_X;
    const size_Y = Config.board.size_Y;
    for (let i = 0; i < size_Y; i++) {
        if (i == 0) {
            for (let j = 0; j < size_X; j++) {
                board[i][j] = BoardLegend.Boundary;
            }
        }
        if (i == size_Y - 1) {
            for (let j = 0; j < size_X; j++) {
                board[i][j] = BoardLegend.Boundary;
            }
        }
        for (let j = 0; j < size_X; j++) {
            if (j == 0) {
                board[i][j] = BoardLegend.Boundary;
            }
            if (j == size_X - 1) {
                board[i][j] = BoardLegend.Boundary;
            }
        }
    }
    return board;
}

function setWalls(board) {
    const size_X = Config.board.size_X;
    const size_Y = Config.board.size_Y;

    for (let i = 2; i < size_Y - 2; i=i+2) {
        for (let j = 2; j < size_X - 2; j=j+2) {
            board[i][j] = BoardLegend.Wall;
        }
    }

    return board;
}

function setJoints(board) {
    const size_X = Config.board.size_X;
    const size_Y = Config.board.size_Y;

    for (let i = 1; i < size_Y - 1; i++) {
        if (i % 2 != 0) {
            for (let j = 2; j < size_X - 2; j=j+2) {
                board[i][j] = BoardLegend.Joint;
            }
        } else {
            for (let j = 1; j < size_X - 1; j=j+2) {
                board[i][j] = BoardLegend.Joint;
            }
        }
    }

    return board;
}

const BoardLegend = {
    Empty: 0,
    Start: 1,
    End: 2,
    Joint: 7,
    Wall: 8,
    Boundary: 9
}

const GateSides = {
    Left: 0,
    Top: 1,
    Right: 2,
    Bottom: 3
}
function setGates(board) {
    if (Config.board.sideInviolacy < 50) Config.board.sideInviolacy = 50;

    let sides = [0, 1, 2, 3];
    const startGateDir = sides[Math.floor(Math.random() * sides.length)];
    sides.splice(startGateDir, 1);
    const endGateDir = sides[Math.floor(Math.random() * sides.length)];

    let topIndexes = [];
    let bottomIndexes = [];
    let leftIndexes = [];
    let rightIndexes = [];
    const size_X = Config.board.size_X;
    const size_Y = Config.board.size_Y;
    for (let i = 0; i < size_Y; i++) {
        if (i == 0) {
            for (let j = 0; j < size_X; j++) {
                topIndexes.push([i, j]);
            }
        }
        if (i == size_Y - 1) {
            for (let j = 0; j < size_X; j++) {
                bottomIndexes.push([i, j]);
            }
        }
        for (let j = 0; j < size_X; j++) {
            if (j == 0) {
                leftIndexes.push([i, j]);
            }
            if (j == size_X - 1) {
                rightIndexes.push([i, j]);
            }
        }
    }

    topIndexes = reduceArray_Odd(topIndexes);
    bottomIndexes = reduceArray_Odd(bottomIndexes);
    leftIndexes = reduceArray_Odd(leftIndexes);
    rightIndexes = reduceArray_Odd(rightIndexes);
    function reduceArray_Odd(array) {
        const newArray = [];
        for (let i = 1; i < array.length; i+=2) {
            newArray.push(array[i]);
        }
        return newArray;
    }

    console.log(topIndexes);
    console.log(bottomIndexes);
    console.log(leftIndexes);
    console.log(rightIndexes);

    const sideRemainder_X = Math.floor(topIndexes.length * (Config.board.sideInviolacy / 100));
    const sideRemainder_Y = Math.floor(leftIndexes.length * (Config.board.sideInviolacy / 100));
    console.log(sideRemainder_X);
    console.log(sideRemainder_Y);
    const gatesDir = [startGateDir, endGateDir].join(',');
    console.log(gatesDir);
    switch (gatesDir) {
        case '0,1':
        case '1,0':
            console.log('0,1 | 1,0');
            // TODO: Weź to do FOR
            switch (gatesDir[0]) {
                case '0':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                    break;
                case '1':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                    break;
            }
            switch (gatesDir[2]) {
                case '0':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                    break;
                case '1':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                    break;
            }
            break;
        case '0,3':
        case '3,0':
            console.log('0,3 | 3,0');
            switch (gatesDir[0]) {
                case '0':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                    break;
                case '3':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                    break;
            }
            switch (gatesDir[2]) {
                case '0':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                    break;
                case '3':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                    break;
            }
            break;
        case '2,1':
        case '1,2':
            console.log('2,1 | 1,2');
            switch (gatesDir[0]) {
                case '2':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                    break;
                case '1':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                    break;
            }
            switch (gatesDir[2]) {
                case '2':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                    break;
                case '1':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                    break;
            }
            break;
        case '2,3':
        case '3,2':
            console.log('2,3 | 3,2');
            switch (gatesDir[0]) {
                case '2':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                    break;
                case '3':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                    break;
            }
            switch (gatesDir[2]) {
                case '2':
                    leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                    break;
                case '3':
                    topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                    break;
            }
            break;
    }
    function reduceArray_Remainder(reduceValue, array, isStart) {
        let newArray = [];
        if (isStart) {
            for (let i = reduceValue; i < array.length; i++) {
                newArray.push(array[i]);
            }
        } else {
            for (let i = 0; i < array.length - reduceValue; i++) {
                newArray.push(array[i]);
            }
        }

        return newArray;
    }

    console.log(topIndexes);
    console.log(bottomIndexes);
    console.log(leftIndexes);
    console.log(rightIndexes);

    let startGate = [];
    let endGate = [];
    let randomGate = 0;
    switch (startGateDir) {
        case GateSides.Top:
            startGate = getCorrectRandomGate(topIndexes);
            break;
        case GateSides.Bottom:
            startGate = getCorrectRandomGate(bottomIndexes);
            break;
        case GateSides.Left:
            startGate = getCorrectRandomGate(leftIndexes);
            break;
        case GateSides.Right:
            startGate = getCorrectRandomGate(rightIndexes);
            break;
    }
    switch (endGateDir) {
        case GateSides.Top:
            endGate = getCorrectRandomGate(topIndexes);
            break;
        case GateSides.Bottom:
            endGate = getCorrectRandomGate(bottomIndexes);
            break;
        case GateSides.Left:
            endGate = getCorrectRandomGate(leftIndexes);
            break;
        case GateSides.Right:
            endGate = getCorrectRandomGate(rightIndexes);
            break;
    }
    function getCorrectRandomGate(indexes) {
        let randomGate = 0;

        randomGate = Math.floor(Math.random() * indexes.length);
        correctRandomGate = indexes[randomGate];

        return correctRandomGate;
    }

    let isStartGate = false;
    [startGate, endGate].forEach(gate => {
        for (let i = 0; i < size_Y; i++) {
            if (i == gate[0]) {
                for (let j = 0; j < size_X; j++) {
                    if (isStartGate && j == gate[1]) {
                        board[i][j] = BoardLegend.End;
                        break;
                    }
                    if (!isStartGate && j == gate[1]) {
                        board[i][j] = BoardLegend.Start;
                        isStartGate = true;
                        return
                    }
                }
            }
        }
    });

    console.log(`start: ${startGateDir}\nend: ${endGateDir}`);
    console.log(`start: ${startGate}\nend: ${endGate}`);

    return board;
}

function setExitPath(board = [], gates = []) {
    if (Config.path.amplitudeMin < 2) Config.path.amplitudeMin = 2;
    // TODO:
    // Zmień to całkowicie:
    // Zrób pivot dla start i end i w pętli operuj na nich w wyznaczaniu ścieżki.
    // Po zakończenu tworzenia kolejnego punktu ścieżki rób "A* search" w celu
    // znalezienia wspólnego łącza ze start do end.
    const size_X = Config.board.size_X;
    const size_Y = Config.board.size_Y;
    const start = gates.startGate;
    // Wywal to i zrób walidację kolizji na współrzędne graniczne:
    let isTop = false;
    let isBottom = false;
    let isLeft = false;
    let isRight = false;
    // - - - - - - - - - - -
    for (let i = 0; i < size_Y; i++) {
        for (let j = 0; j < size_X; j++) {
            if (i == start[0] && j == start[1]) {
                // console.log(`znaleziono: [${i}, ${j}]`);
                if (start[0] == 0) isTop = true;
                if (start[0] == size_Y - 1) isBottom = true;
                if (start[1] == 0) isLeft = true;
                if (start[1] == size_X - 1) isRight = true;
                // if (start)
            }
        }
    }

    console.log(`isTop: ${isTop}`);
    console.log(`isBottom: ${isBottom}`);
    console.log(`isLeft: ${isLeft}`);
    console.log(`isRight: ${isRight}`);

    function setPathPortion() {
        let availableNextDir = [];
        if (isTop) {
            // availableNextDir = ['bottom', 'left', 'right'];
        }
    }
    
    return board;
}



let board = setBoard();
board = setBoundaries(board);
board = setWalls(board);
board = setJoints(board);
board = setGates(board);
console.log(board);

//board = setExitPath(board, gates);





