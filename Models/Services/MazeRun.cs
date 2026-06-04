using ServiceUserAccount = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;
using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using ModelFile = Grid_Escape.Models.ModelFileJson;
using System.Text.Json;

namespace Grid_Escape.Models {
    public class ModelServicesMazeRun {
        public static class ServiceMazeRun {
            public static List<MazeRun>? MazeRunsList;
            public static readonly string mazeRunsJsonPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Models",
                "Repositories",
                "MazeRuns.json"
            );
            public static MazeRun? CreateMazeRun(long timeMilliseconds, int completedMazes, int[] biggestSize, int totalScore, int bestScore) {
                if (MazeRunsList == null) {
                    MazeRunsList = GetAllMazeRunsFromJson().ToList();
                }
                MazeRun mazeRun = new MazeRun {
                    Id = setNewMazeRunId(),
                    UserId = (ServiceUserAccount.loggedUser == null) ? null : ServiceUserAccount.loggedUser.Id,
                    TimeMilliseconds = timeMilliseconds,
                    CompletedMazes = completedMazes,
                    BiggestSize = [biggestSize[0], biggestSize[1]],
                    TotalScore = totalScore,
                    BestScore = bestScore
                };
                if (MazeRunsList == null) {
                    MazeRunsList = new List<MazeRun>();
                }
                MazeRunsList.Add(mazeRun);
                SaveMazeRunToJson(MazeRunsList);
                return mazeRun;
            }
            private static int setNewMazeRunId() {
                if (MazeRunsList == null) {
                    return -1;
                }
                if (MazeRunsList.Count == 0) {
                    return 1;
                }
                int maxId = MazeRunsList[0].Id;
                for (int i = 1; i < MazeRunsList.Count; i++) {
                    if (MazeRunsList[i].Id > maxId) {
                        maxId = MazeRunsList[i].Id;
                    }
                }
                return maxId + 1;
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
            public static IReadOnlyList<MazeRun> GetUserMazeRunsFromJson() {
                if (ServiceUserAccount.loggedUser == null) {
                    return new List<MazeRun>();
                }

                ModelFile.EnsureJsonFileExists(mazeRunsJsonPath);
                string json = File.ReadAllText(mazeRunsJsonPath);
                if (string.IsNullOrWhiteSpace(json)) {
                    return new List<MazeRun>();
                }
                List<MazeRun>? mazes = JsonSerializer.Deserialize<List<MazeRun>>(json, ModelFile.jsonOptions);
                if (mazes == null) {
                    return new List<MazeRun>();
                }

                List<MazeRun> userMazeRuns = new List<MazeRun>();
                for (int i = 0; i < mazes.Count; i++) {
                    if (mazes[i].UserId == ServiceUserAccount.loggedUser.Id) {
                        userMazeRuns.Add(mazes[i]);
                    }
                }

                return userMazeRuns;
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