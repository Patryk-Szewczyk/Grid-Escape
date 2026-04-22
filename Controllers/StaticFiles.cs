using Microsoft.Extensions.FileProviders;

namespace Grid_Escape.Controllers.StaticFiles {
    public class StaticFiles {
        public static void SetStaticFiles(WebApplication app, WebApplicationBuilder builder) {
            var webGpuPath = Path.Combine(builder.Environment.ContentRootPath,"Views","WebGPU");

            app.UseStaticFiles(new StaticFileOptions {
                FileProvider = new PhysicalFileProvider(webGpuPath),
                RequestPath = "/webgpu"
            });
        }
    }
}
