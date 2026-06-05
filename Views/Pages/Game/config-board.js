export class ConfigBoard {
    static board = {
        size_X: 7, // MIN: 7
        size_Y: 7, // MIN: 7
        sideInviolacy: 50 // % // MIN: 50
    };
    static path = {
        generatingFromPaths: 1 // 1-2 | Obecnie 1, bo nie miałem czasu na 2
    };
    static gameLoop = {  // Powinienem przenieść tu stałe z gameLoop.js, ale nie miałem na to czasu
        SIZE_field: 1.0,  // ^ i tak w pzyszłości wrzucę projekt na githuba ale jak posprzątam go i ulepszę ;)
        SIZE_wall_joint: 0.2,  // ^ więc i tak wiele rzeczy będzie zmienionych i nieaktyalnych
        SIZE_player: 0.5,
        SPEED_player: 5.0
    }
}

export const BoardLegend = Object.freeze({
    Empty: 0,
    Start: 1,
    End: 2,
    PathSketch: 3,
    PathDone: 4,
    PathFinish: 5,
    Joint: 7,
    Wall: 8,
    Boundary: 9
});

export const Shapes = Object.freeze({
    SHAPE_rectangle: 6
});