using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;

namespace Grid_Escape.Models {
    public class ModelEntitiesUsersProfile{
        public class UsersProfile {
            public int UserAccountId { get; set; }
            public List<MazeRun>? MazeRuns { get; set ; }
        }
    }
}