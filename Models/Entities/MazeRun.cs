namespace Grid_Escape.Models {
    public class ModelEntitiesMazeRun {
        public class MazeRun {
            public int Id { get; set; }
            public int[]? Size { get; set; }
            public long TimeMilliseconds { get; set; }
            public int Score { get; set; }
            public byte[][]? Map { get; set; }
        }
    }
}