export class ConfigBoard {
    static board = {
        size_X: 100, // MIN: 7
        size_Y: 100, // MIN: 7
        sideInviolacy: 50 // % // MIN: 50
    };
    static path = {
        generatingFromPaths: 1 // 1-2
    };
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