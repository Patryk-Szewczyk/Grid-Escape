using System;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;

namespace Grid_Escape.Controllers {
    [Route("script")]
    public class ScriptsController : Controller {
        private readonly IWebHostEnvironment environment;
        public ScriptsController(IWebHostEnvironment _environment) {
            environment = _environment;
        }
        [HttpGet("home-index.js")]
        public IActionResult HomeIndex() {
            return ReturnPhysicalFile("Home", "index.js");
        }

        [HttpGet("page/ranking.js")]
        public IActionResult Ranking() {
            return ReturnPhysicalFile("Pages", "Ranking", "ranking.js");
        }

        [HttpGet("page/profile.js")]
        public IActionResult Profile() {
            return ReturnPhysicalFile("Pages", "Profile", "profile.js");
        }

        [HttpGet("page/game.js")]
        public IActionResult Game() {
            return ReturnPhysicalFile("Pages", "Game", "game.js");
        }
        [HttpGet("page/config-board.js")]
        public IActionResult WebGPU_ConfigBoard() {
            return ReturnPhysicalFile("Pages", "Game", "config-board.js");
        }
        [HttpGet("page/prepare-board.js")]
        public IActionResult WebGPU_PrepareBoard() {
            return ReturnPhysicalFile("Pages", "Game", "prepare-board.js");
        }
        [HttpGet("page/game-loop.js")]
        public IActionResult GameLoop() {
            return ReturnPhysicalFile("Pages", "Game", "game-loop.js");
        }

        [HttpGet("webgpu/init.js")]
        public IActionResult WebGPU_Init() {
            return ReturnPhysicalFile("WebGPU", "init.js");
        }
        [HttpGet("webgpu/triangle.js")]
        public IActionResult WebGPU_Triangle() {
            return ReturnPhysicalFile("WebGPU", "triangle.js");
        }
        [HttpGet("webgpu/board-init.js")]
        public IActionResult WebGPU_BoardInit() {
            return ReturnPhysicalFile("WebGPU","board-init.js");
        }

        private IActionResult ReturnPhysicalFile(params string[] pathParts) {  // TODO: Zostaw to dla dokumentacji
            //string[] fullPathParts = new string[pathParts.Length + 1];
            //fullPathParts[0] = environment.ContentRootPath;
            //for (int i = 0; i < pathParts.Length; i++) {
            //    fullPathParts[i + 1] = pathParts[i];
            //}
            //string path = Path.Combine(fullPathParts);
            //return PhysicalFile(path,"text/javascript");

            string viewsRoot = Path.GetFullPath(
                Path.Combine(environment.ContentRootPath,"Views")
            );
            string requestedPath = Path.Combine(pathParts);
            string fullPath = Path.GetFullPath(
                Path.Combine(viewsRoot,requestedPath)
            );
            string safeViewsRoot = Path.TrimEndingDirectorySeparator(viewsRoot) + Path.DirectorySeparatorChar;
            if (!fullPath.StartsWith(safeViewsRoot,StringComparison.OrdinalIgnoreCase)) {
                //Console.WriteLine("ERROR 1");
                return StatusCode(StatusCodes.Status403Forbidden,"Forbidden");
            }
            if (!System.IO.File.Exists(fullPath)) {
                //Console.WriteLine("ERROR 2");
                return NotFound();
            }
            if (!Path.GetExtension(fullPath).Equals(".js",StringComparison.Ordinal)) {
                //Console.WriteLine("ERROR 3");
                return StatusCode(StatusCodes.Status403Forbidden,"Forbidden");
            }
            return PhysicalFile(fullPath,"text/javascript");
        }
        [HttpGet("test-leak.js")]
        public IActionResult TestLeak() {
            return ReturnPhysicalFile(".", "appsettings.json");
        }
        //http://localhost:5109/scripts/test-leak
    }
}