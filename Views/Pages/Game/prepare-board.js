import { ConfigBoard, BoardLegend } from './config-board.js';

export class PrepareBoard {
    static setBoard() {
        return _setBoard();
    }
    static setBoundaries(board) {
        return _setBoundaries(board);
    }
    static setWalls(board) {
        return _setWalls(board);
    }
    static setJoints(board) {
        return _setJoints(board);
    }
    static setGates(board) {
        return _setGates(board);
    }
    static setPath(board, targets) {
        return _setPath(board, targets);
    }
    static setOffshoots(board) {
        return _setOffshoots(board);
    }
}

function _setBoard() {
    // Waidacja na poprawne wymiary planszy:
    if (ConfigBoard.board.size_X < 7) ConfigBoard.board.size_X = 7;
    if (ConfigBoard.board.size_Y < 7) ConfigBoard.board.size_Y = 7;
    while ((ConfigBoard.board.size_X - 7) % 2 !== 0) {
        ConfigBoard.board.size_X++;
    }

    while ((ConfigBoard.board.size_Y - 7) % 2 !== 0) {
        ConfigBoard.board.size_Y++;
    }

    const board = Array.from({ length: ConfigBoard.board.size_Y * 2 }, () => new Uint8Array(ConfigBoard.board.size_X));

    return board;
}

function _setBoundaries(board) {
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;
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

function _setWalls(board) {
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;

    for (let i = 2; i < size_Y - 2; i = i + 2) {
        for (let j = 2; j < size_X - 2; j = j + 2) {
            board[i][j] = BoardLegend.Boundary;
        }
    }

    return board;
}

function _setJoints(board) {
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;

    for (let i = 1; i < size_Y - 1; i++) {
        if (i % 2 != 0) {
            for (let j = 2; j < size_X - 2; j = j + 2) {
                board[i][j] = BoardLegend.Joint;
            }
        } else {
            for (let j = 1; j < size_X - 1; j = j + 2) {
                board[i][j] = BoardLegend.Joint;
            }
        }
    }

    return board;
}

const GateSides = Object.freeze({
    Left: 0,
    Top: 1,
    Right: 2,
    Bottom: 3
});
function _setGates(board) {
    if (ConfigBoard.board.sideInviolacy < 50) ConfigBoard.board.sideInviolacy = 50;

    let sides = [
        GateSides.Left,
        GateSides.Top,
        GateSides.Right,
        GateSides.Bottom
    ];
    const startGateDir = sides[Math.floor(Math.random() * sides.length)];
    sides.splice(startGateDir, 1);
    const endGateDir = sides[Math.floor(Math.random() * sides.length)];

    // const startGateDir = 1;
    // const endGateDir = 0;

    let topIndexes = [];
    let bottomIndexes = [];
    let leftIndexes = [];
    let rightIndexes = [];
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;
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
        for (let i = 1; i < array.length; i += 2) {
            newArray.push(array[i]);
        }
        return newArray;
    }

    const sideRemainder_X = Math.floor(topIndexes.length * (ConfigBoard.board.sideInviolacy / 100));
    const sideRemainder_Y = Math.floor(leftIndexes.length * (ConfigBoard.board.sideInviolacy / 100));
    const gatesDir = [startGateDir, endGateDir].join(',');
    switch (gatesDir) {
        case '0,1':
        case '1,0':
            for (let i = 0; i < gatesDir.length; i += 2) {
                switch (gatesDir[i]) {
                    case '0':
                        leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                        break;
                    case '1':
                        topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                        break;
                }
            }
            break;
        case '0,3':
        case '3,0':
            for (let i = 0; i < gatesDir.length; i += 2) {
                switch (gatesDir[i]) {
                    case '0':
                        leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                        break;
                    case '3':
                        bottomIndexes = reduceArray_Remainder(sideRemainder_X, bottomIndexes, true);
                        break;
                }
            }
            break;
        case '2,1':
        case '1,2':
            for (let i = 0; i < gatesDir.length; i += 2) {
                switch (gatesDir[i]) {
                    case '2':
                        rightIndexes = reduceArray_Remainder(sideRemainder_Y, rightIndexes, true);
                        break;
                    case '1':
                        topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                        break;
                }
            }
            break;
        case '2,3':
        case '3,2':
            for (let i = 0; i < gatesDir.length; i += 2) {
                switch (gatesDir[i]) {
                    case '2':
                        rightIndexes = reduceArray_Remainder(sideRemainder_Y, rightIndexes, false);
                        break;
                    case '3':
                        bottomIndexes = reduceArray_Remainder(sideRemainder_X, bottomIndexes, false);
                        break;
                }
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
        let randomGate = Math.floor(Math.random() * indexes.length);
        return indexes[randomGate];
    }

    let isStartGate = false;
    let gatesBeginPathPoints = [];
    [startGate, endGate].forEach(gate => {
        for (let i = 0; i < size_Y; i++) {
            if (i == gate[0]) {
                for (let j = 0; j < size_X; j++) {
                    if (isStartGate && j == gate[1]) {
                        board[i][j] = BoardLegend.End;
                        gatesBeginPathPoints.push(determineGateBeginPathPoint(i, j, endGateDir));
                        break;
                    }
                    if (!isStartGate && j == gate[1]) {
                        board[i][j] = BoardLegend.Start;
                        gatesBeginPathPoints.push(determineGateBeginPathPoint(i, j, startGateDir));
                        isStartGate = true;
                        return
                    }
                }
            }
        }
    });
    function determineGateBeginPathPoint(y, x, side) {
        // console.log(`x: ${x}, y: ${y}, side: ${side}`);
        switch (side) {
            case GateSides.Left: x++; break;
            case GateSides.Top: y++; break;
            case GateSides.Right: x--; break;
            case GateSides.Bottom: y--; break;
        }
        // console.log(`x: ${x}, y: ${y}`);
        return [x, y];
    }

    return [board, gatesBeginPathPoints];
}

function _setPath(board = [], gatesBeginPathPoints = []) {
    // WAŻNE!
    // Z powodu ścisłego terminu zaliczeń i braku czasu zdecydowałem się na 
    // zaimplementowanie generowania ścieżki tylko po jednej stronie: "Start".
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;
    let isCollide = false;
    let pathPointStart = gatesBeginPathPoints[0];
    let pathPointEnd = gatesBeginPathPoints[1];
    let pathCoordinatesStart = [pathPointStart];
    let data = [];
    let newPathPoint = [];
    let pathDirection = 0;
    let isPathInit = true;

    while (!isCollide) {
        setPathSign(pathPointStart, 'PathFinish');
        setPathSign(pathPointEnd, 'PathFinish');
        if (ConfigBoard.path.generatingFromPaths == 1) {
            // Jedna ścieżka na raz:
            if (isPathInit) {
                data = determineNewPathPoint(pathPointStart, true);
                isPathInit = false
            } else {
                data = determineNewPathPoint(newPathPoint, false, pathDirection);
            }
            newPathPoint = data[0];
            pathDirection = data[1];
            setPathSign(newPathPoint, 'PathSketch');
            CollideCurrentPathReduce(pathCoordinatesStart, newPathPoint);
            if (isCollidePathFinish(newPathPoint, 'End')) {
                isCollide = true;
            }
        } else {
            // Dwie ścieżki na raz:
        }
    }
    setPathRim(pathCoordinatesStart);

    function setPathSign(pathPoint, type) {
        switch (type) {
            case 'PathSketch':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathSketch;
                break;
            case 'PathFinish':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathFinish;
                break;
            case 'Boundary':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.Boundary;
                break;
            case 'PathDone':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathDone;
                break;
        }
    }
    function determineNewPathPoint(currentPathPoint, isInit, pathDirection = -1) {
        let sides = [
            GateSides.Left,
            GateSides.Top,
            GateSides.Right,
            GateSides.Bottom
        ];
        
        let oppositeDirection = -1;
        switch(pathDirection) {
            case GateSides.Left: oppositeDirection =  GateSides.Right; break;
            case GateSides.Top: oppositeDirection =  GateSides.Bottom; break;
            case GateSides.Right: oppositeDirection =  GateSides.Left; break;
            case GateSides.Bottom: oppositeDirection =  GateSides.Top; break;
        }
        if (!isInit) {
            sides.splice(oppositeDirection, 1);
        }
        let x = 0;
        let y = 0;
        let direction = 0;
        let isCorrectSide = false;

        while (!isCorrectSide) {
            x = currentPathPoint[0];
            y = currentPathPoint[1];
            direction = sides[Math.floor(Math.random() * sides.length)];
            switch (direction) {
                case GateSides.Left: x = x - 2; break;
                case GateSides.Right: x = x + 2; break;
                case GateSides.Top: y = y + 2; break;
                case GateSides.Bottom: y = y - 2; break;
            }
            if (
                x > 0
                && y > 0
                && x < size_X - 1
                && y < size_Y - 1
            ) {
                isCorrectSide = true
            }
        }

        pathCoordinatesStart.push([x, y]);

        return [[x, y], direction];
    }
    function CollideCurrentPathReduce(pathCoordinates, newPathPoint) {
        let validationPathCoordinates = pathCoordinates.slice(0, -1);
        for (let i = 0; i < validationPathCoordinates.length; i++) {
            if (
                validationPathCoordinates[i][0] == newPathPoint[0]
                && validationPathCoordinates[i][1] == newPathPoint[1]
            ) {
                const collidePathPoints = pathCoordinates.slice(i + 1, pathCoordinates.length - 1);
                for (let i = 0; i < collidePathPoints.length; i++) {
                    const x = collidePathPoints[i][0];
                    const y = collidePathPoints[i][1];
                    board[y][x] = BoardLegend.Empty;
                }
                pathCoordinatesStart = pathCoordinates.slice(0, i + 1);
            }
        }
    }
    function isCollidePathFinish(newPathPoint, pathType) {
        if (pathType == 'Start') {
            if (
                newPathPoint[0] == gatesBeginPathPoints[0][0]
                && newPathPoint[1] == gatesBeginPathPoints[0][1]
            ) {
                return true;
            }
        } else {
            if (
                newPathPoint[0] == gatesBeginPathPoints[1][0]
                && newPathPoint[1] == gatesBeginPathPoints[1][1]
            ) {
                return true;
            }
        }
        return false;
    }
    function setPathRim(pathCoordinates) {
        let x = 0;
        let y = 0;
        for (let i = 1; i < pathCoordinates.length - 1; i++) {
            const currentPoint = pathCoordinates[i];
            const prevPoint = pathCoordinates[i - 1];
            const nextPoint = pathCoordinates[i + 1];
            const directionPrev = checkDirection(currentPoint, prevPoint);
            const directionNext = checkDirection(currentPoint, nextPoint);
            const x = currentPoint[0];
            const y = currentPoint[1];

            setPathSign(currentPoint, 'PathDone');
            switch (directionNext) {
                case GateSides.Left:
                    setPathSign([x - 1, y], 'PathDone');
                    break;
                case GateSides.Right:
                    setPathSign([x + 1, y], 'PathDone');
                    break;
                case GateSides.Top:
                    setPathSign([x, y - 1], 'PathDone');
                    break;
                case GateSides.Bottom:
                    setPathSign([x, y + 1], 'PathDone');
                    break;
            }

            const neighbours = [
                [[x - 1, y], GateSides.Left],
                [[x + 1, y], GateSides.Right],
                [[x, y - 1], GateSides.Top],
                [[x, y + 1], GateSides.Bottom]
            ];
            const pointsToWall = [];
            for (let i = 0; i < neighbours.length; i++) {
                if (
                    neighbours[i][1] !== directionPrev
                    && neighbours[i][1] !== directionNext
                ) {
                    pointsToWall.push(neighbours[i][0]);
                }
            }
            for (let i = 0; i < pointsToWall.length; i++) {
                setPathSign(pointsToWall[i], 'Boundary');
            }
        }

        const startPoint = pathCoordinates[0];
        const endPoint = pathCoordinates[pathCoordinates.length - 1];
        const nextPoint = pathCoordinates[1];
        const prevPoint = pathCoordinates[pathCoordinates.length - 2];
        const directionNext = checkDirection(startPoint, nextPoint);
        let pointsToPathDone = [startPoint, endPoint];
        switch (checkDirection(startPoint, nextPoint)) {
            case GateSides.Left:
                pointsToPathDone.push([startPoint[0] - 1, startPoint[1]]);
                break;
            case GateSides.Right:
                pointsToPathDone.push([startPoint[0] + 1, startPoint[1]]);
                break;
            case GateSides.Top:
                pointsToPathDone.push([startPoint[0], startPoint[1] - 1]);
                break;
            case GateSides.Bottom:
                pointsToPathDone.push([startPoint[0], startPoint[1] + 1]);
                break;
        }
        for (let i = 0; i < pointsToPathDone.length; i++) {
            setPathSign(pointsToPathDone[i], 'PathDone');
        }
        let pointsStart = [];
        pointsStart[0] = [board[startPoint[1]][startPoint[0] - 1], [startPoint[0] - 1, startPoint[1]]];
        pointsStart[1] = [board[startPoint[1]][startPoint[0] + 1], [startPoint[0] + 1, startPoint[1]]];
        pointsStart[2] = [board[startPoint[1] - 1][startPoint[0]], [startPoint[0], startPoint[1] - 1]];
        pointsStart[3] = [board[startPoint[1] + 1][startPoint[0]], [startPoint[0], startPoint[1] + 1]];
        let pointsEnd = [];
        pointsEnd[0] = [board[endPoint[1]][endPoint[0] - 1], [endPoint[0] - 1, endPoint[1]]];
        pointsEnd[1] = [board[endPoint[1]][endPoint[0] + 1], [endPoint[0] + 1, endPoint[1]]];
        pointsEnd[2] = [board[endPoint[1] - 1][endPoint[0]], [endPoint[0], endPoint[1] - 1]];
        pointsEnd[3] = [board[endPoint[1] + 1][endPoint[0]], [endPoint[0], endPoint[1] + 1]];
        const points = [pointsStart, pointsEnd];
        for (let i = 0; i < points.length; i++) {
            for (let j = 0; j < points[i].length; j++) {
                if (points[i][j][0] == BoardLegend.Joint) {
                    setPathSign(points[i][j][1], 'Boundary');
                }
            }
        }

        function checkDirection(a, b) {
            const x = a[0] - b[0];
            const y = a[1] - b[1];
            if (y == 0) {
                if (x > 0) {
                    return GateSides.Left;
                } else if (x < 0) {
                    return GateSides.Right;
                }
            }
            if (x == 0) {
                if (y > 0) {
                    return GateSides.Top;
                } else {
                    return GateSides.Bottom;
                }
            }
        }
    }

    return board;
}





function _setOffshoots(board = []) {
    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;
    let availableFields = createAvailableFields();

    while (availableFields.length > 0) {
        const startPoint = availableFields[Math.floor(Math.random() * availableFields.length)];
        let offshootCoordinates = [startPoint];
        let currentPoint = startPoint;
        let pathDirection = -1;
        let isCollide = false;

        while (!isCollide) {
            const data = determineNewOffshootPoint(currentPoint, pathDirection);
            const newPathPoint = data[0];
            pathDirection = data[1];
            const loopIndex = findPointIndex(offshootCoordinates, newPathPoint);
            // Wycinanie pętli: jeżeli ścieżka wróciła do własnego punktu, zostawiamy tylko fragment ścieżki do tego punktu:
            if (loopIndex !== -1) {
                offshootCoordinates = offshootCoordinates.slice(0, loopIndex + 1);
            } else {
                offshootCoordinates.push(newPathPoint);
            }
            currentPoint = newPathPoint;
            // Zetknięcie z istniejącą ścieżką: zakceptacja ścieżki i koniec jej tworzenia
            if (isExistingPathPoint(newPathPoint)) {
                isCollide = true;
            }
        }
        
        if (!isCollide) {
            removePointFromAvailable(availableFields, startPoint);
            continue;
        }
        setOffshootRim(offshootCoordinates);
        for (let i = 0; i < offshootCoordinates.length; i++) {
            removePointFromAvailable(availableFields, offshootCoordinates[i]);
        }
    }
    return board;

    function createAvailableFields() {
        const fields = [];
        for (let y = 1; y < size_Y - 1; y += 2) {
            for (let x = 1; x < size_X - 1; x += 2) {
                fields.push([x, y]);
            }
        }
        for (let i = fields.length - 1; i >= 0; i--) {
            const x = fields[i][0];
            const y = fields[i][1];

            if (board[y][x] !== BoardLegend.Empty) {
                fields.splice(i, 1);
            }
        }
        return fields;
    }
    function determineNewOffshootPoint(currentPathPoint, pathDirection = -1) {
        let possibleSides = [];
        const x = currentPathPoint[0];
        const y = currentPathPoint[1];
        const candidates = [
            [[x - 2, y], GateSides.Left],
            [[x, y - 2], GateSides.Top],
            [[x + 2, y], GateSides.Right],
            [[x, y + 2], GateSides.Bottom]
        ];

        for (let i = 0; i < candidates.length; i++) {
            const point = candidates[i][0];
            const direction = candidates[i][1];

            if (isCorrectOffshootPoint(point)) {
                possibleSides.push([point, direction]);
            }
        }

        if (possibleSides.length > 1) {
            let oppositeDirection = -1;
            switch (pathDirection) {
                case GateSides.Left:
                    oppositeDirection = GateSides.Right;
                    break;
                case GateSides.Top:
                    oppositeDirection = GateSides.Bottom;
                    break;
                case GateSides.Right:
                    oppositeDirection = GateSides.Left;
                    break;
                case GateSides.Bottom:
                    oppositeDirection = GateSides.Top;
                    break;
            }
            for (let i = possibleSides.length - 1; i >= 0; i--) {
                if (possibleSides[i][1] === oppositeDirection) {
                    possibleSides.splice(i, 1);
                    break;
                }
            }
        }

        const randomIndex = Math.floor(Math.random() * possibleSides.length);

        return possibleSides[randomIndex];
    }
    function isCorrectOffshootPoint(point) {
        const x = point[0];
        const y = point[1];
        if (
            x <= 0
            || y <= 0
            || x >= size_X - 1
            || y >= size_Y - 1
        ) {
            return false;
        }
        // Odnoga może iść po pustych polach albo zakończyć się przez wejście w istniejącą ścieżkę.
        return (
            board[y][x] === BoardLegend.Empty
            || isExistingPathPoint(point)
        );
    }
    function findPointIndex(pathCoordinates, point) {
        for (let i = 0; i < pathCoordinates.length; i++) {
            if (
                pathCoordinates[i][0] === point[0]
                && pathCoordinates[i][1] === point[1]
            ) {
                return i;
            }
        }

        return -1;
    }
    function isExistingPathPoint(point) {
        const x = point[0];
        const y = point[1];
        return (
            board[y][x] === BoardLegend.PathDone
            || board[y][x] === BoardLegend.PathFinish
        );
    }
    function setOffshootRim(pathCoordinates) {
        if (pathCoordinates.length < 2) {
            return;
        }

        // Ostatni punkt jest już istniejącą ścieżką.
        // Nie budujemy wokół niego nowych ścian, tylko podłączamy do niego odnogę.
        for (let i = 0; i < pathCoordinates.length - 1; i++) {
            const currentPoint = pathCoordinates[i];
            const nextPoint = pathCoordinates[i + 1];
            const prevPoint = i > 0 ? pathCoordinates[i - 1] : null;
            const x = currentPoint[0];
            const y = currentPoint[1];
            const usedDirections = [];

            if (prevPoint !== null) {
                usedDirections.push(checkDirection(currentPoint, prevPoint));
            }
            usedDirections.push(checkDirection(currentPoint, nextPoint));

            setPathSign(currentPoint, 'PathDone');
            const setBetweenPoints_x = (currentPoint[0] + nextPoint[0]) / 2;
            const setBetweenPoints_y = (currentPoint[1] + nextPoint[1]) / 2;
            setPathSign([setBetweenPoints_x, setBetweenPoints_y], 'PathDone');

            const neighbours = [
                [[x - 1, y], GateSides.Left],
                [[x, y - 1], GateSides.Top],
                [[x + 1, y], GateSides.Right],
                [[x, y + 1], GateSides.Bottom]
            ];

            for (let j = 0; j < neighbours.length; j++) {
                const neighbourPoint = neighbours[j][0];
                const neighbourDirection = neighbours[j][1];

                if (!usedDirections.includes(neighbourDirection)) {
                    const neighbour_x = neighbourPoint[0];
                    const neighbour_y = neighbourPoint[1];

                    if (
                        neighbour_x > 0
                        && neighbour_y > 0
                        && neighbour_x < size_X - 1
                        && neighbour_y < size_Y - 1
                        && board[neighbour_y][neighbour_x] !== BoardLegend.PathDone
                    ) {
                        setPathSign(neighbourPoint, 'Boundary');
                    }
                }
            }
        }

        const lastPoint = pathCoordinates[pathCoordinates.length - 1];
        setPathSign(lastPoint, 'PathDone');
    }
    function checkDirection(a, b) {
        const x = a[0] - b[0];
        const y = a[1] - b[1];
        if (y === 0) {
            if (x > 0) {
                return GateSides.Left;
            }
            if (x < 0) {
                return GateSides.Right;
            }
        }
        if (x === 0) {
            if (y > 0) {
                return GateSides.Top;
            }
            if (y < 0) {
                return GateSides.Bottom;
            }
        }
        return -1;
    }
    function setPathSign(pathPoint, type) {
        switch (type) {
            case 'PathSketch':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathSketch;
                break;
            case 'PathFinish':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathFinish;
                break;
            case 'Boundary':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.Boundary;
                break;
            case 'PathDone':
                board[pathPoint[1]][pathPoint[0]] = BoardLegend.PathDone;
                break;
        }
    }
    function removePointFromAvailable(fields, point) {
        for (let i = fields.length - 1; i >= 0; i--) {
            if (
                fields[i][0] === point[0]
                && fields[i][1] === point[1]
            ) {
                fields.splice(i, 1);
                return;
            }
        }
    }
}








// console.log('UPDATE');