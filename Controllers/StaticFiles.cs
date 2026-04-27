using Microsoft.Extensions.FileProviders;

namespace Grid_Escape.Controllers.StaticFiles {
    public class StaticFiles {
        public static void SetStaticFiles(WebApplication app,WebApplicationBuilder builder) {
            var viewsPath = Path.Combine(builder.Environment.ContentRootPath, "Views");

            var mainJsPath = Path.Combine(viewsPath,"main.js");

            Console.WriteLine("=== STATIC FILES DEBUG ===");
            Console.WriteLine($"ContentRootPath: {builder.Environment.ContentRootPath}");
            Console.WriteLine($"Views path: {viewsPath}");
            Console.WriteLine($"Views exists: {Directory.Exists(viewsPath)}");
            Console.WriteLine($"main.js path: {mainJsPath}");
            Console.WriteLine($"main.js exists: {File.Exists(mainJsPath)}");
            Console.WriteLine("==========================");

            app.UseStaticFiles(new StaticFileOptions {
                FileProvider = new PhysicalFileProvider(viewsPath),
                RequestPath = "/view"
            });
        }
    }
}
