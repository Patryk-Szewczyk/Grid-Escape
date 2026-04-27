using Microsoft.AspNetCore.Mvc;

namespace Grid_Escape.Controllers {
    [Route("page")]
    public class PagesController : Controller {
        [HttpGet("screen")]
        public IActionResult Screen() {
            return View("~/Views/Pages/Screen/Screen.cshtml");
        }

        [HttpGet("game")]
        public IActionResult Game() {
            return View("~/Views/Pages/Game/Game.cshtml");
        }

        [HttpGet("menu")]
        public IActionResult Menu() {
            return View("~/Views/Pages/Menu/Menu.cshtml");
        }

        [HttpGet("options")]
        public IActionResult Options() {
            return View("~/Views/Pages/Options/Options.cshtml");
        }

        [HttpGet("ranking")]
        public IActionResult Ranking() {
            return View("~/Views/Pages/Ranking/Ranking.cshtml");
        }

        [HttpGet("credits")]
        public IActionResult Credits() {
            return View("~/Views/Pages/Credits/Credits.cshtml");
        }

        [HttpGet("users")]
        public IActionResult Users() {
            return View("~/Views/Pages/Users/Users.cshtml");
        }
    }
}