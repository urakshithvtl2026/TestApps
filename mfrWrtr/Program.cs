using System;
using System.Windows.Forms;
using Microsoft.Extensions.DependencyInjection;
using Serilog;

namespace MFWriter.Desktop
{
    static class Program
    {
        /// <summary>
        /// The main entry point for the application.
        /// </summary>
        [STAThread]
        static void Main()
        {
            // Configure logging
            Log.Logger = new LoggerConfiguration()
                .MinimumLevel.Debug()
                .WriteTo.File("logs\\mfwriter-.txt", rollingInterval: RollingInterval.Day)
                .CreateLogger();

            try
            {
                Log.Information("MFWriter Desktop Application starting");

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                
                // Enable high DPI support
                Application.SetHighDpiMode(HighDpiMode.SystemAware);

                // Setup dependency injection
                var services = new ServiceCollection();
                ConfigureServices(services);
                var serviceProvider = services.BuildServiceProvider();

                // Launch main form
                Application.Run(serviceProvider.GetRequiredService<MainForm>());

                Log.Information("MFWriter Desktop Application closed successfully");
            }
            catch (Exception ex)
            {
                Log.Fatal(ex, "MFWriter Desktop Application terminated unexpectedly");
                MessageBox.Show(
                    $"Critical error: {ex.Message}\n\nCheck the log file for more details.",
                    "MFWriter - Fatal Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
            }
            finally
            {
                Log.CloseAndFlush();
            }
        }

        private static void ConfigureServices(IServiceCollection services)
        {
            // Register views
            services.AddScoped<MainForm>();

            // Register services
            // TODO: Add your services here
            // services.AddScoped<IWriteOperationService, WriteOperationService>();
            // services.AddScoped<ISectorService, SectorService>();
            // services.AddScoped<IMonitoringService, MonitoringService>();

            // Register utilities
            services.AddSingleton<ThemeManager>();
            services.AddSingleton<ShortcutManager>();
        }
    }
}
