using User = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
// using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using ModelFile = Grid_Escape.Models.ModelFileJson;
using System.Text.Json;
// using Microsoft.AspNetCore.Mvc;

namespace Grid_Escape.Models {
    public class ModelServicesUserAccount {
        public static class ServiceUserAccount {
            public static List<User>? UsersList = null;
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
            public static string GetUserName(int userId) {
                User? user = FindUserById(userId);
                if (user == null) {
                    return "";
                }
                if (user.Name == null) {
                    return "";
                }
                return user.Name;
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
                    Id = setNewUserId(),
                    Name = name.Trim(),
                    Email = email.Trim(),
                    Password = password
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
            private static int setNewUserId() {
                if (UsersList == null) {
                    return -1;
                }
                if (UsersList.Count == 0) {
                    return 1;
                }
                int maxId = UsersList[0].Id;
                for (int i = 1; i < UsersList.Count; i++) {
                    if (UsersList[i].Id > maxId) {
                        maxId = UsersList[i].Id;
                    }
                }
                return maxId + 1;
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
            public static bool DeleteUserFromJson() {
                if (loggedUser == null) {
                    return false;
                }
                List<User> users = GetAllUsersFromJson().ToList();
                User? userToDelete = null;
                for (int i = 0; i < users.Count; i++) {
                    if (Equals(users[i].Id, loggedUser.Id)) {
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
        }
    }
}