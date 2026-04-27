using Microsoft.AspNetCore.Mvc;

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
        private IActionResult ReturnPhysicalFile(params string[] pathParts) {
            string[] fullPathParts = new string[pathParts.Length + 1];
            fullPathParts[0] = environment.ContentRootPath;
            for (int i = 0; i < pathParts.Length; i++) {
                fullPathParts[i + 1] = pathParts[i];
            }
            string path = Path.Combine(fullPathParts);
            return PhysicalFile(path, "text/javascript");
        }
    }
}
