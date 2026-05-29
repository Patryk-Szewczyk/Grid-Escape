export class ConfigBoard {
    static board = {
        size_X: 25, // MIN: 7
        size_Y: 25, // MIN: 7
        sideInviolacy: 50 // % // MIN: 50
    };
    static path = {
        generatingFromPaths: 1 // 1-2
    };
    static gameLoop = {
        SIZE_field: 1.0,
        SIZE_wall_joint: 0.2,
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