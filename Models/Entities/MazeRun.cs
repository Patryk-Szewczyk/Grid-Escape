namespace Grid_Escape.Models {
    public class ModelEntitiesMazeRun {
        public class MazeRun {
            public int Id { get; set; }
            public int? UserId { get; set; }
            public long TimeMilliseconds { get; set; }
            public int CompletedMazes { get; set; }
            public int[]? BiggestSize { get; set; }
            public int BestScore { get; set; }
            public int TotalScore { get; set; }
            
        }
    }
}