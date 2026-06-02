using User = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
using ServiceUserAccount = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;
// using UsersList = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using ModelFile = Grid_Escape.Models.ModelFileJson;
using System.Text.Json;
// using Microsoft.AspNetCore.Mvc;

namespace Grid_Escape.Models {
    public class ModelServicesMazeRun {
        public static class ServiceMazeRun {
            public static List<MazeRun>? MazeRunsList;
            public static readonly string mazeRunsJsonPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Models",
                "Repositories",
                "UsersProfile.json"
            );
            public static MazeRun? CreateMazeRun(long timeMilliseconds, int completedMazes, int[] biggestSize, int totalScore, int bestScore) {
                if (MazeRunsList == null) {
                    MazeRunsList = GetAllMazeRunsFromJson().ToList();
                }
                int mazeRunsCount = (MazeRunsList == null) ? 0 : MazeRunsList.Count;
                MazeRun mazeRun = new MazeRun {
                    Id = (mazeRunsCount == 0) ? 1 : mazeRunsCount + 1,
                    UserId = (ServiceUserAccount.loggedUser == null) ? null : ServiceUserAccount.loggedUser.Id,
                    TimeMilliseconds = timeMilliseconds,
                    CompletedMazes = completedMazes,
                    BiggestSize = [biggestSize[0], biggestSize[1]],
                    TotalScore = totalScore,
                    BestScore = bestScore
                };
                MazeRunsList.Add(mazeRun);
                SaveMazeRunToJson(MazeRunsList);
                return mazeRun;
            }
            public static IReadOnlyList<MazeRun>? GetAllMazeRuns() {  
                if (MazeRunsList == null) {
                    return null;
                }
                return MazeRunsList.AsReadOnly();
            }
            public static IReadOnlyList<MazeRun> GetAllMazeRunsFromJson() {
                ModelFile.EnsureJsonFileExists(mazeRunsJsonPath);
                string json = File.ReadAllText(mazeRunsJsonPath);
                if (string.IsNullOrWhiteSpace(json)) {
                    return new List<MazeRun>();
                }
                List<MazeRun>? mazes = JsonSerializer.Deserialize<List<MazeRun>>(json, ModelFile.jsonOptions);
                if (mazes == null) {
                    return new List<MazeRun>();
                }
                return mazes;
            }
            private static void SaveMazeRunToJson(List<MazeRun> mazes) {
                ModelFile.EnsureJsonDirectoryExists(mazeRunsJsonPath);
                string json = JsonSerializer.Serialize(mazes, ModelFile.jsonOptions);
                File.WriteAllText(mazeRunsJsonPath, json);
            }
            public static bool DeleteMazeRunFromJson() {
                if (ServiceUserAccount.loggedUser == null) {
                    return false;
                }
                List<MazeRun> mazes = GetAllMazeRunsFromJson().ToList();
                MazeRun? mazeToDelete = null;
                for (int i = mazes.Count - 1; i >= 0; i--) {
                    if (Equals(mazes[i].UserId, ServiceUserAccount.loggedUser.Id)) {
                        mazeToDelete = mazes[i];
                    }
                    if (mazeToDelete != null) {
                        mazes.Remove(mazeToDelete);
                    }
                }
                SaveMazeRunToJson(mazes);
                return true;
            }
        }
    }
}