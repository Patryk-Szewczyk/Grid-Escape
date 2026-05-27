using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;

namespace Grid_Escape.Models {
    public class ModelEntitiesUser {
        public class User {
            public int Id { get; set; }
            public string? Name { get; set; }
            public string? Email { get; set; }
            public string? Password { get; set; }
            public int CompletedMazes { get; set; }
            public int TotalRankingScore { get; set; }
            public int BestRankingScore { get; set; }
            public long TotalPlayTimeMilliseconds { get; set; }
            public List<MazeRun>? MazeRuns { get; set ; }
        }
    }
}