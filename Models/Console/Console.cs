using System.Text.Json;

namespace Grid_Escape.Models {
    public class ModelConsole {
        public static void ConsoleWriteList<Type>(List<Type> list) {
            Console.WriteLine(JsonSerializer.Serialize(
                list,
                new JsonSerializerOptions { WriteIndented = true }
            ));
        }
        public static void ConsoleWriteCurrentTime(string traceIdentifie, string name) {
            Console.WriteLine(
                $"POST /create/account | {DateTime.Now:HH:mm:ss.fff} | Trace: {traceIdentifie} | name: {name}"
            );
        }
    }
}