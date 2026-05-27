using System.Text.Json;

namespace Grid_Escape.Models {
    public class ModelFileJson {
        public static void EnsureJsonFileExists(string path) {
            EnsureJsonDirectoryExists(path);
            if (!File.Exists(path)) {
                File.WriteAllText(path, "");
            }
        }
        public static void EnsureJsonDirectoryExists(string path) {
            string? directoryPath = Path.GetDirectoryName(path);
            if (directoryPath != null && !Directory.Exists(directoryPath)) {
                Directory.CreateDirectory(directoryPath);
            }
        }
        public static readonly JsonSerializerOptions jsonOptions = new JsonSerializerOptions {
            WriteIndented = true,
            PropertyNameCaseInsensitive = true
        };
    }
}