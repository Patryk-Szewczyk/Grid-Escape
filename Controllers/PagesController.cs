using Grid_Escape.Models;
using Microsoft.AspNetCore.Mvc;
using UserAccount = Grid_Escape.Models.ModelEntitiesUserAccount.UserAccount;
using UserAccountServices = Grid_Escape.Models.ModelServicesUserAccount.ServiceUserAccount;
using MazeRun = Grid_Escape.Models.ModelEntitiesMazeRun.MazeRun;
using MazeRunServices = Grid_Escape.Models.ModelServicesMazeRun.ServiceMazeRun;

namespace Grid_Escape.Controllers {
    [Route("page")]
    public class PagesController : Controller {
        [HttpGet("screen")]
        public IActionResult Screen() {
            return View("~/Views/Pages/Screen/Screen.cshtml");
        }

        [HttpGet("login")]
        public IActionResult Users() {
            return View("~/Views/Pages/Login/Login.cshtml");
        }
        
        [HttpGet("register")]
        public IActionResult CreateAccount() {
            return View("~/Views/Pages/Register/Register.cshtml");
        }

        [HttpGet("profile")]
        public IActionResult Profile() {
            return View("~/Views/Pages/Profile/Profile.cshtml");
        }

        [HttpGet("game")]
        public IActionResult Game() {
            return View("~/Views/Pages/Game/Game.cshtml");
        }

        [HttpGet("menu")]
        public IActionResult Menu() {
            return View("~/Views/Pages/Menu/Menu.cshtml");
        }

        [HttpGet("instruction")]
        public IActionResult Options() {
            return View("~/Views/Pages/Instruction/Instruction.cshtml");
        }

        [HttpGet("ranking")]
        public IActionResult Ranking() {
            return View("~/Views/Pages/Ranking/Ranking.cshtml");
        }

        [HttpGet("credits")]
        public IActionResult Credits() {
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
            ModelConsole.ConsoleWriteList(new List<UserAccount> {user});
            return Redirect("/page/menu");
        }

        [HttpGet("logout")]
        public IActionResult LogoutAccount() {
            UserAccountServices.loggedUser = null;
            // ModelConsole.ConsoleWriteList(new List<User> {Users.loggedUser});
            return Redirect("/page/login");
        }
    }

    [Route("game")]
    public class GameController : Controller {
        [HttpPost("save-maze-run")]
        public IActionResult SaveMazeRun([FromBody] MazeRun mazeRun) {
            if (mazeRun == null) {
                Console.WriteLine("MazeRun == null");
                return BadRequest(new {
                    success = false,
                    message = "Nie odebrano danych MazeRun."
                });
            }

            Console.WriteLine("SaveMazeRun");
            Console.WriteLine($"Time: {mazeRun.TimeMilliseconds}");
            Console.WriteLine($"Completed mazes: {mazeRun.CompletedMazes}");
            Console.WriteLine($"Best score: {mazeRun.BestScore}");
            Console.WriteLine($"Total score: {mazeRun.TotalScore}");

            if (mazeRun.BiggestSize != null) {
                Console.WriteLine($"Biggest size: {mazeRun.BiggestSize[0]} x {mazeRun.BiggestSize[1]}");
            }

            MazeRunServices.CreateMazeRun(
                mazeRun.TimeMilliseconds,
                mazeRun.CompletedMazes,
                [mazeRun.BiggestSize[0], mazeRun.BiggestSize[1]],
                mazeRun.TotalScore,
                mazeRun.BestScore
            );

            return Ok(new {
                success = true,
                message = "MazeRun zapisany poprawnie."
            });
        }
    }
}