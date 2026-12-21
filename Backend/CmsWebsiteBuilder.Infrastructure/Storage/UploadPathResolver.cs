using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;

namespace CmsWebsiteBuilder.Infrastructure.Storage;

public static class UploadPathResolver
{
	public static string Resolve(IWebHostEnvironment environment, IConfiguration configuration)
	{
		string configuredPath = configuration["Storage:UploadsPath"] ?? "Uploads";
		string uploadsPath = string.IsNullOrWhiteSpace(configuredPath) ? "Uploads" : configuredPath.Trim();
		return Path.GetFullPath(
			Path.IsPathRooted(uploadsPath)
				? uploadsPath
				: Path.Combine(environment.ContentRootPath, uploadsPath));
	}
}
