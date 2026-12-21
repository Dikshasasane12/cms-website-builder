using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Configuration.Memory;

namespace CmsWebsiteBuilder.Api.Configuration;

/// <summary>
/// Settings kept in code instead of appsettings.json.
/// Edit the values below for your machine. They have the LOWEST priority, so environment
/// variables and command-line arguments still override them if you ever set any.
/// </summary>
public static class LocalSettings
{
	// ---- EDIT THESE ------------------------------------------------------------------
#if DEBUG
	public const string ConnectionString =
		"Server=localhost;Database=cmsdb;Trusted_Connection=True;TrustServerCertificate=True;";

	// Server must match the name shown in SSMS, e.g. .\SQLEXPRESS or (localdb)\MSSQLLocalDB.
	// SQL login alternative: Server=localhost;Database=cmsdb;User Id=sa;Password=<password>;TrustServerCertificate=True;

	// Development-only signing key (must be at least 32 characters). Change it for anything real.
	public const string CmsAuthKey = "DEV-ONLY-change-this-signing-key-0123456789";
#endif
	public const string AllowedOrigins = "http://localhost:5173,http://127.0.0.1:5173";
	public const string UploadsPath = "Uploads";

	// Leave false and run `dotnet ef database update` yourself (see README).
	// Set true to apply pending migrations automatically whenever the API starts.
	public const bool ApplyMigrationsOnStartup = false;
	public const int LoginRateLimitPerMinute = 10;
	public const int LoginRateLimitWindowSeconds = 60;
	// -----------------------------------------------------------------------------------

	public static bool IsPlaceholderCmsAuthKey(string? key)
	{
#if DEBUG
		return string.Equals(key, CmsAuthKey, StringComparison.Ordinal);
#else
		return key?.StartsWith("DEV-ONLY-", StringComparison.Ordinal) == true;
#endif
	}

	public static void AddTo(IConfigurationBuilder configuration)
	{
		Dictionary<string, string?> defaults = new()
		{
			["CmsAuth:Issuer"] = "WebsiteBuilderApi",
			["CmsAuth:Audience"] = "WebsiteBuilderClient",
			["Cors:AllowedOrigins"] = AllowedOrigins,
			["Storage:UploadsPath"] = UploadsPath,
			["WebsiteBuilder:ApplyMigrationsOnStartup"] = ApplyMigrationsOnStartup.ToString(),
			["Logging:LogLevel:Default"] = "Information",
			["Logging:LogLevel:Microsoft.AspNetCore"] = "Warning",
			["AllowedHosts"] = "*",
		};

#if DEBUG
		defaults["ConnectionStrings:AMFDBConnectionString"] = ConnectionString;
		defaults["CmsAuth:Key"] = CmsAuthKey;
#endif

		// Index 0 = lowest priority, so anything configured elsewhere wins.
		configuration.Sources.Insert(0, new MemoryConfigurationSource { InitialData = defaults });
	}
}
