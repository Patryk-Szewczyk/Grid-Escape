using Grid_Escape.Models;
using Microsoft.AspNetCore.Mvc;
using UserAccount = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
using UserAccountServices = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;
using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using MazeRunServices = Grid_Escape.Models.ModelServicesMazeRun.ServiceMazeRun;
using ServiceUserRankingStats = Grid_Escape.Models.ModelServicesUserRankingStats.ServiceUserRankingStats;
using UserRankingStats = Grid_Escape.Models.ModelEntitiesUserRankingStats.UserRankingStats;
using ServiceUserAccount = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;

namespace Grid_Escape.Controllers {
    [Route("page")]
    public class PagesController : Controller {
        [HttpGet("screen")]
        public IActionResult Screen() {
            return View("~/Views/Pages/Screen/Screen.cshtml");
        }

        [HttpGet("login")]
        public IActionResult Login() {
            return View("~/Views/Pages/Login/Login.cshtml");
        }
        
        [HttpGet("register")]
        public IActionResult CreateAccount() {
            return View("~/Views/Pages/Register/Register.cshtml");
        }

        [HttpGet("profile")]
        public IActionResult Profile() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }

            List<MazeRun>? mazeRuns = MazeRunServices.GetUserMazeRunsFromJson()?.ToList();
            if (mazeRuns == null) {
                mazeRuns = new List<MazeRun>();
            }

            return View("~/Views/Pages/Profile/Profile.cshtml", mazeRuns);
        }

        [HttpGet("game")]
        public IActionResult Game() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }
            return View("~/Views/Pages/Game/Game.cshtml");
        }

        [HttpGet("menu")]
        public IActionResult Menu() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }
            return View("~/Views/Pages/Menu/Menu.cshtml");
        }

        [HttpGet("instruction")]
        public IActionResult Options() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }
            return View("~/Views/Pages/Instruction/Instruction.cshtml");
        }

        [HttpGet("ranking")]
        public IActionResult Ranking() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }

            List<UserRankingStats>? usersRankingStats = ServiceUserRankingStats.GetAllUsersRankingStatsFromJson()?.ToList();
            if (usersRankingStats == null) {
                usersRankingStats = new List<UserRankingStats>();
            }

            return View("~/Views/Pages/Ranking/Ranking.cshtml", usersRankingStats);
        }

        [HttpGet("credits")]
        public IActionResult Credits() {
            if (ServiceUserAccount.loggedUser == null) {
                return Redirect("/page/login");
            }
            return View("~/Views/Pages/Credits/Credits.cshtml");
        }
    }

    [Route("account")]
    public class AccountController : Controller {
        [HttpPost("register")]
        [ValidateAntiForgeryToken]
        public IActionResult RegisterAccount(string name, string email, string password) {
            // ModelConsole.ConsoleWriteCurrentTime(HttpContext.TraceIdentifier, name);
            var tuple = UserAccountServices.RegisterUser(name, email, password);
            UserAccount? user = tuple.Item1;
            bool[] userValidationResults = tuple.Item2;
            ViewData["isEmptyName"] = userValidationResults[3] ? false : userValidationResults[0];
            ViewData["isEmptyEmail"] = userValidationResults[4] ? false : userValidationResults[1];
            ViewData["isEmptyPassword"] = userValidationResults[2];
            ViewData["isTheSameName"] = userValidationResults[3];
            ViewData["isTheSameEmail"] = userValidationResults[4];
            if (user == null) {
                return View("~/Views/Pages/Register/Register.cshtml");
            }
            return Redirect("/page/login");
        }

        [HttpPost("login")]
        [ValidateAntiForgeryToken]
        public IActionResult LoginAccount(string email, string password) {
            var tuple = UserAccountServices.LoginUser(email, password);
            UserAccount? user = tuple.Item1;
            bool[] userValidationResults = tuple.Item2;
            ViewData["isEmptyEmail"] = userValidationResults[2] ? false : userValidationResults[0];
            ViewData["isEmptyPassword"] = userValidationResults[2] ? false : userValidationResults[1];
            ViewData["isIncorrectLogin"] = userValidationResults[2];
            if (user == null) {
                return View("~/Views/Pages/Login/Login.cshtml");
            }
            UserAccountServices.loggedUser = user;
            // ModelConsole.ConsoleWriteList(new List<UserAccount> {user});
            return Redirect("/page/menu");
        }

        [HttpGet("logout")]
        public IActionResult LogoutAccount() {
            UserAccountServices.loggedUser = null;
            // ModelConsole.ConsoleWriteList(new List<User> {Users.loggedUser});
            return Redirect("/page/login");
        }

        [HttpDelete("delete")]
        public IActionResult DeleteAccount() {
            UserAccountServices.DeleteUserFromJson();
            MazeRunServices.DeleteMazeRunFromJson();
            ServiceUserRankingStats.DeleteUserRankingStats();
            UserAccountServices.loggedUser = null;
            return Redirect("page/login");
        }
    }

    [Route("game")]
    public class GameController : Controller {
        [HttpPost("save-maze-run")]
        public IActionResult SaveMazeRun([FromBody] MazeRun mazeRun) {
            if (mazeRun == null) {
                return BadRequest(new { success = false });
            }
            MazeRunServices.CreateMazeRun(
                mazeRun.TimeMilliseconds,
                mazeRun.CompletedMazes,
                (mazeRun.BiggestSize == null) ? [0, 0] : [mazeRun.BiggestSize[0], mazeRun.BiggestSize[1]],
                mazeRun.TotalScore,
                mazeRun.BestScore
            );
            return Ok(new { success = true });
        }

        [HttpPost("update-user-ranking-stats")]
        public IActionResult UpdateUserRankingStats() {
            ServiceUserRankingStats.UpdateUserRankingStats();
            return Ok(new { success = true });
        }
    }
}