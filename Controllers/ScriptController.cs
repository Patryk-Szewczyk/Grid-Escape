using System;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Hosting;

namespace Grid_Escape.Controllers {
    [Route("scripts")]
    public class ScriptsController : Controller {
        private readonly IWebHostEnvironment environment;
        public ScriptsController(IWebHostEnvironment _environment) {
            environment = _environment;
        }
        [HttpGet("home-index")]
        public IActionResult HomeIndex() {
            return ReturnPhysicalFile("Views", "Home", "index.js");
        }
        [HttpGet("game")]
        public IActionResult Main() {
            return ReturnPhysicalFile("Views", "Pages", "Game", "game.js");
        }
        [HttpGet("WebGPU/init.js")]
        public IActionResult WebGpuInit() {
            return ReturnPhysicalFile("Views", "WebGPU", "init.js");
        }
        [HttpGet("WebGPU/triangle.js")]
        public IActionResult WebGpuTriangle() {
            return ReturnPhysicalFile("Views", "WebGPU", "triangle.js");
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
            if (!Path.GetExtension(fullPath).Equals(".js",StringComparison.OrdinalIgnoreCase)) {
                //Console.WriteLine("ERROR 3");
                return StatusCode(StatusCodes.Status403Forbidden,"Forbidden");
            }
            return PhysicalFile(fullPath,"text/javascript");
        }
        [HttpGet("test-leak")]
        public IActionResult TestWyciek() {
            return ReturnPhysicalFile(".", "appsettings.json");
        }
        //http://localhost:5109/scripts/test-leak
    }
}