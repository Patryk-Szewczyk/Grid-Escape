using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;

namespace Grid_Escape.Models {
    public class ModelEntitiesUserRankingStats {
        public class UserRankingStats {
            public int UserAccountId { get; set; }
            public long TotalPlayTimeMilliseconds { get; set; }
            public int CompletedMazes { get; set; }
            public int[]? BiggestSize { get; set; }
            public int BestRankingScore { get; set; }
            public int TotalRankingScore { get; set; }
        }
    }
}