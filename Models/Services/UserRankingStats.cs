using User = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
using ServiceUserAccount = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;
using ServiceMazeRun = Grid_Escape.Models.ModelServicesMazeRun.ServiceMazeRun;
using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using UserRankingStats = Grid_Escape.Models.ModelEntitiesUserRankingStats.UserRankingStats;
using ModelFile = Grid_Escape.Models.ModelFileJson;
using System.Text.Json;
using ModelConsole = Grid_Escape.Models.ModelConsole;

namespace Grid_Escape.Models {
    public class ModelServicesUserRankingStats {
        public static class ServiceUserRankingStats {
            public static List<UserRankingStats>? UserRankingStatsList = null;
            public static readonly string usersRankingStatsJsonPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Models",
                "Repositories",
                "UsersRankingStats.json"
            );
            public static void UpdateUserRankingStats() {
                List<MazeRun>? MazeRunsList = ServiceMazeRun.GetAllMazeRunsFromJson()?.ToList();

                if (MazeRunsList == null) {
                    MazeRunsList = new List<MazeRun>();
                }

                int? id = ServiceUserAccount.loggedUser?.Id;
                if (id == null) {
                    return;
                }
                int UserAccountId = id.Value;

                List<UserRankingStats>? UsersRankingStats = GetAllUsersRankingStatsFromJson()?.ToList();
                if (UsersRankingStats == null) {
                    UsersRankingStats = new List<UserRankingStats>();
                }

                long TotalPlayTimeMilliseconds = 0;
                int CompletedMazes = 0;
                int[]? BiggestSize = null;
                long BiggestSizeArea = -1;
                int BiggestSizeSum = -1;
                int BestMazeSingleScore = 0;
                int BestMazeRunScore = 0;

                for (int i = 0; i < MazeRunsList.Count; i++) {
                    MazeRun CurrentMazeRun = MazeRunsList[i];
                    if (CurrentMazeRun == null) {
                        continue;
                    }
                    if (CurrentMazeRun.UserId == null) {
                        continue;
                    }
                    if (CurrentMazeRun.UserId.Value != UserAccountId) {
                        continue;
                    }

                    TotalPlayTimeMilliseconds += CurrentMazeRun.TimeMilliseconds;
                    CompletedMazes += CurrentMazeRun.CompletedMazes;

                    if (CurrentMazeRun.BestScore > BestMazeSingleScore) {
                        BestMazeSingleScore = CurrentMazeRun.BestScore;
                    }
                    if (CurrentMazeRun.TotalScore > BestMazeRunScore) {
                        BestMazeRunScore = CurrentMazeRun.TotalScore;
                    }

                    if (CurrentMazeRun.BiggestSize != null && CurrentMazeRun.BiggestSize.Length >= 2) {
                        int SizeX = CurrentMazeRun.BiggestSize[0];
                        int SizeY = CurrentMazeRun.BiggestSize[1];
                        long CurrentSizeArea = (long)SizeX * SizeY;
                        int CurrentSizeSum = SizeX + SizeY;
                        if (
                            BiggestSize == null ||
                            CurrentSizeArea > BiggestSizeArea ||
                            CurrentSizeArea == BiggestSizeArea && CurrentSizeSum > BiggestSizeSum
                        ) {
                            BiggestSize = new int[] {
                                SizeX,
                                SizeY
                            };
                            BiggestSizeArea = CurrentSizeArea;
                            BiggestSizeSum = CurrentSizeSum;
                        }
                    }
                }

                UserRankingStats? CurrentUserRankingStats = null;

                for (int i = 0; i < UsersRankingStats.Count; i++) {
                    if (UsersRankingStats[i].UserAccountId == UserAccountId) {
                        CurrentUserRankingStats = UsersRankingStats[i];
                        break;
                    }
                }

                if (CurrentUserRankingStats == null) {
                    CurrentUserRankingStats = new UserRankingStats();
                    CurrentUserRankingStats.UserAccountId = UserAccountId;
                    UsersRankingStats.Add(CurrentUserRankingStats);
                }

                CurrentUserRankingStats.TotalPlayTimeMilliseconds = TotalPlayTimeMilliseconds;
                CurrentUserRankingStats.CompletedMazes = CompletedMazes;
                CurrentUserRankingStats.BiggestSize = BiggestSize;
                CurrentUserRankingStats.BestMazeSingleScore = BestMazeSingleScore;
                CurrentUserRankingStats.BestMazeRunScore = BestMazeRunScore;

                SaveUserRankingStatsToJson(UsersRankingStats);
            }
            // public static IReadOnlyList<UserRankingStats>? GetAllUsersRankingStats() {  
            //     if (UserRankingStatsList == null) {
            //         return null;
            //     }
            //     return UserRankingStatsList.AsReadOnly();
            // }
            public static IReadOnlyList<UserRankingStats> GetAllUsersRankingStatsFromJson() {
                ModelFile.EnsureJsonFileExists(usersRankingStatsJsonPath);
                string json = File.ReadAllText(usersRankingStatsJsonPath);
                if (string.IsNullOrWhiteSpace(json)) {
                    return new List<UserRankingStats>();
                }
                List<UserRankingStats>? usersRankingStats = JsonSerializer.Deserialize<List<UserRankingStats>>(json, ModelFile.jsonOptions);
                if (usersRankingStats == null) {
                    return new List<UserRankingStats>();
                }
                return usersRankingStats;
            }
            private static void SaveUserRankingStatsToJson(List<UserRankingStats> usersRankingStats) {
                ModelFile.EnsureJsonDirectoryExists(usersRankingStatsJsonPath);
                string json = JsonSerializer.Serialize(usersRankingStats, ModelFile.jsonOptions);
                File.WriteAllText(usersRankingStatsJsonPath, json);
            }
            public static bool DeleteMazeRunFromJson() {
                if (ServiceUserAccount.loggedUser == null) {
                    return false;
                }
                List<UserRankingStats> usersRankingStats = GetAllUsersRankingStatsFromJson().ToList();
                UserRankingStats? userRankingStatsToDelete = null;
                for (int i = usersRankingStats.Count - 1; i >= 0; i--) {
                    if (Equals(usersRankingStats[i].UserAccountId, ServiceUserAccount.loggedUser.Id)) {
                        userRankingStatsToDelete = usersRankingStats[i];
                    }
                    if (userRankingStatsToDelete != null) {
                        usersRankingStats.Remove(userRankingStatsToDelete);
                    }
                }
                SaveUserRankingStatsToJson(usersRankingStats);
                return true;
            }
        }
    }
}