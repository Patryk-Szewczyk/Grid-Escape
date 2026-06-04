using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;

namespace Grid_Escape.Models {
    public class ModelEntitiesUserRankingStats {
        public class UserRankingStats {
            public int UserAccountId { get; set; }  // id konta użytkownika
            public long TotalPlayTimeMilliseconds { get; set; }  // całkowita długośc gry liczona z sumy wszystkich rozegranych maze runs w milisekundach
            public int CompletedMazes { get; set; }  // całkowita liczba ukończonych labiryntów z sumy wszystkich ukończonych labiryntów w maze runs
            public int[]? BiggestSize { get; set; } // największy rozmair mapy wśród wszystkich maze runs
            public int BestMazeSingleScore { get; set; } // najwyższy wynik uzyskany z najlepszego przejścia jednego labiryntu w sesji maze run (właściwość "BestScore" z JSON)
            public int BestMazeRunScore { get; set; } // najwyższy wynik uzyskany z najlepszego przejscia sesji maze run (właściwość "TotalScore" z JSON)
        }
    }
}