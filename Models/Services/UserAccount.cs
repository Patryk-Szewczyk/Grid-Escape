using User = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
// using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using ModelFile = Grid_Escape.Models.ModelFileJson;
using System.Text.Json;
// using Microsoft.AspNetCore.Mvc;

namespace Grid_Escape.Models {
    public class ModelServicesUserAccount {
        public static class UserAccount {
            private static List<User>? UsersList = null;
            public static User? loggedUser = null;
            public static readonly string usersJsonPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Models",
                "Repositories",
                "UsersAccount.json"
            );

            public static User? FindUserById(int userId) {
                if (UsersList == null) {
                    return null;
                }
                for (int i = 0; i < UsersList.Count; i++) {
                    if (UsersList[i].Id == userId) {
                        return UsersList[i];
                    }
                }
                return null;
            }
            public static (User?, bool[]) RegisterUser(string name, string email, string password) {
                if (UsersList == null) {
                    UsersList = GetAllUsersFromJson().ToList();
                }
                // ModelConsole.ConsoleWriteList(UsersList);
                bool isEmptyName = string.IsNullOrWhiteSpace(name);
                bool isEmptyEmail = string.IsNullOrWhiteSpace(email);
                bool isEmptyPassword = string.IsNullOrWhiteSpace(password);
                bool isTheSameName = false;
                bool isTheSameEmail = false;
                for (int i = 0; i < UsersList.Count; i++) {
                    if (string.Equals(UsersList[i].Name, name, StringComparison.OrdinalIgnoreCase)) {
                        isTheSameName = true;
                        break;
                    }
                }
                for (int i = 0; i < UsersList.Count; i++) {
                    if (string.Equals(UsersList[i].Email, email, StringComparison.Ordinal)) {
                        isTheSameEmail = true;
                        break;
                    }
                }
                if (
                    isEmptyName
                    || isEmptyEmail
                    || isEmptyPassword
                    || isTheSameName
                    || isTheSameEmail
                ) {
                    return (null, [isEmptyName, isEmptyEmail, isEmptyPassword, isTheSameName, isTheSameEmail]);
                }
                User user = new User {
                    Id = (UsersList.Count == 0) ? 1 : UsersList.Count + 1,
                    Name = name.Trim(),
                    Email = email.Trim(),
                    Password = password,
                    // CompletedMazes = 0,
                    // TotalRankingScore = 0,
                    // BestRankingScore = 0,
                    // TotalPlayTimeMilliseconds = 0,
                    // MazeRuns = new List<MazeRun>()
                };
                UsersList.Add(user);
                SaveUsersToJson(UsersList);
                return (user, [isEmptyName, isEmptyEmail, isEmptyPassword, isTheSameName, isTheSameEmail]);
            }
            public static (User?, bool[]) LoginUser(string email, string password) {
                if (UsersList == null) {
                    UsersList = GetAllUsersFromJson().ToList();
                }
                bool isEmptyEmail = string.IsNullOrWhiteSpace(email);
                bool isEmptyPassword = string.IsNullOrWhiteSpace(password);
                bool isIncorrectLogin = false;
                User? user = null;
                if (isEmptyEmail || isEmptyPassword) {
                    return (user, [isEmptyEmail, isEmptyPassword, isIncorrectLogin]);
                }
                for (int i = 0; i < UsersList.Count; i++) {
                    if (
                        string.Equals(UsersList[i].Email, email, StringComparison.OrdinalIgnoreCase)
                        && string.Equals(UsersList[i].Password, password, StringComparison.Ordinal)
                    ) {
                        user = UsersList[i];
                        return (user, [isEmptyEmail, isEmptyPassword, isIncorrectLogin]);
                    }
                }
                if (user == null) {
                    isIncorrectLogin = true;
                }
                return (user, [isEmptyEmail, isEmptyPassword, isIncorrectLogin]);
            }
            // Dopiero po przejściu labiryntu
            // public static MazeRun? CreateMazeRun(int userId, int[] size, long timeMilliseconds, int score, byte[][] map) {
            //     if (UsersList == null) {
            //         return null;
            //     }
            //     User? user = FindUserById(userId);
            //     if (user == null) {
            //         return null;
            //     }
            //     int mazeRunsCount = user.MazeRuns.Count;
            //     MazeRun mazeRun = new MazeRun {
            //         Id = (mazeRunsCount == 0) ? 1 : mazeRunsCount + 1,
            //         Size = [size[0], size[1]],
            //         TimeMilliseconds = timeMilliseconds,
            //         Score = score,
            //         Map = map
            //     };
            //     user.MazeRuns.Add(mazeRun); // TODO: Przetestuj czy to działa
            //     SaveUsersToJson(UsersList); // TODO: Przetestuj czy to działa
            //     return mazeRun;
            // }
            public static IReadOnlyList<User>? GetAllUsers() {
                if (UsersList == null) {
                    return null;
                }
                return UsersList.AsReadOnly();
            }
            public static IReadOnlyList<User> GetAllUsersFromJson() {
                ModelFile.EnsureJsonFileExists(usersJsonPath);
                string json = File.ReadAllText(usersJsonPath);
                if (string.IsNullOrWhiteSpace(json)) {
                    return new List<User>();
                }
                List<User>? users = JsonSerializer.Deserialize<List<User>>(json, ModelFile.jsonOptions);
                if (users == null) {
                    return new List<User>();
                }
                return users;
            }
            private static void SaveUsersToJson(List<User> users) {
                ModelFile.EnsureJsonDirectoryExists(usersJsonPath);
                string json = JsonSerializer.Serialize(users, ModelFile.jsonOptions);
                File.WriteAllText(usersJsonPath, json);
            }
            public static bool DeleteUserFromJson(int userId) {
                List<User> users = GetAllUsersFromJson().ToList();
                User? userToDelete = null;
                for (int i = 0; i < users.Count; i++) {
                    if (Equals(users[i].Id, userId)) {
                        userToDelete = users[i];
                        break;
                    }
                }
                if (userToDelete == null) {
                    return false;
                }
                users.Remove(userToDelete);
                SaveUsersToJson(users);
                return true;
            }
            // public static bool AddCompleteMaze(int userId) {
            //     User? user = FindUserById(userId);
            //     if (user == null || UsersList == null) {
            //         return false;
            //     }
            //     user.CompletedMazes++;
            //     SaveUsersToJson(UsersList);
            //     return true;
            // }
            // public static bool UpdateTotalPlayTime(int userId, long timeMilliseconds) {
            //     User? user = FindUserById(userId);
            //     if (user == null || UsersList == null) {
            //         return false;
            //     }
            //     user.TotalPlayTimeMilliseconds += timeMilliseconds;
            //     SaveUsersToJson(UsersList);
            //     return true;
            // }
        //     public static bool AddRankingPoints(int userId, int[] mazeSize, long timeMilliseconds) {
        //         User? user = FindUserById(userId);
        //         if (user == null || UsersList == null) {
        //             return false;
        //         }
        //         int width = mazeSize[0];
        //         int height = mazeSize[1];
        //         int cellCount = width * height;
        //         long expectedTimeMilliseconds = cellCount * 250L;
        //         int basePoints = cellCount;
        //         int speedBonus;
        //         if (timeMilliseconds <= expectedTimeMilliseconds) {
        //             speedBonus = cellCount;
        //         }
        //         else {
        //             speedBonus = (int)Math.Max(1, cellCount * expectedTimeMilliseconds / timeMilliseconds);
        //         }
        //         user.TotalRankingScore += basePoints + speedBonus;
        //         SaveUsersToJson(UsersList);
        //         return true;
        //     }
        }
    }
}