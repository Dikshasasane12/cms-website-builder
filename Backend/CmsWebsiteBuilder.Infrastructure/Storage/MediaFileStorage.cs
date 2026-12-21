using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;

namespace CmsWebsiteBuilder.Infrastructure.Storage;

public class MediaFileStorage(IWebHostEnvironment environment, IConfiguration configuration) : IMediaFileStorage
{
	private readonly string _uploadsDirectory = UploadPathResolver.Resolve(environment, configuration);

	public async Task SaveAsync(string storedName, Stream content, CancellationToken cancellationToken)
	{
		Directory.CreateDirectory(_uploadsDirectory);
		string path = ResolvePath(storedName);

		try
		{
			await using FileStream destination = new(
				path,
				FileMode.CreateNew,
				FileAccess.Write,
				FileShare.None,
				81920,
				FileOptions.Asynchronous | FileOptions.SequentialScan);
			await content.CopyToAsync(destination, cancellationToken);
		}
		catch
		{
			if (File.Exists(path)) File.Delete(path);
			throw;
		}
	}

	public Task DeleteAsync(string storedName)
	{
		string path = ResolvePath(storedName);
		if (File.Exists(path)) File.Delete(path);
		return Task.CompletedTask;
	}

	private string ResolvePath(string storedName)
	{
		if (storedName != Path.GetFileName(storedName) ||
			storedName.Contains('/') ||
			storedName.Contains('\\') ||
			!Guid.TryParseExact(Path.GetFileNameWithoutExtension(storedName), "N", out _) ||
			!MediaUploadRules.IsSupportedExtension(Path.GetExtension(storedName)))
		{
			throw new InvalidOperationException("Stored media file name is invalid.");
		}

		return Path.Combine(_uploadsDirectory, storedName);
	}
}