export class ConfigBoard {
    static board = {
        size_X: 50, // MIN: 7
        size_Y: 50, // MIN: 7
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
    Path: 3,
    PathFinish: 4,
    Joint: 7,
    Wall: 8,
    Boundary: 9
});