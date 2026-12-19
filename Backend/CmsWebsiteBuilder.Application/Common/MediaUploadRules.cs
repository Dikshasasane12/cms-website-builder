using System.Text;

namespace CmsWebsiteBuilder.Application.Common;

public sealed record MediaFileType(string Kind, string ContentType, long MaxSizeBytes);

public static class MediaUploadRules
{
	public const long ImageMaxBytes = 10L * 1024 * 1024;
	public const long VideoMaxBytes = 200L * 1024 * 1024;
	public const long AudioMaxBytes = 20L * 1024 * 1024;
	public const long MaxRequestBodyBytes = VideoMaxBytes + 1024L * 1024;

	private static readonly Dictionary<string, MediaFileType> FileTypes = new(StringComparer.OrdinalIgnoreCase)
	{
		[".png"] = new("Image", "image/png", ImageMaxBytes),
		[".jpg"] = new("Image", "image/jpeg", ImageMaxBytes),
		[".jpeg"] = new("Image", "image/jpeg", ImageMaxBytes),
		[".gif"] = new("Image", "image/gif", ImageMaxBytes),
		[".webp"] = new("Image", "image/webp", ImageMaxBytes),
		[".mp4"] = new("Video", "video/mp4", VideoMaxBytes),
		[".webm"] = new("Video", "video/webm", VideoMaxBytes),
		[".mp3"] = new("Audio", "audio/mpeg", AudioMaxBytes),
		[".wav"] = new("Audio", "audio/wav", AudioMaxBytes),
		[".ogg"] = new("Audio", "audio/ogg", AudioMaxBytes),
		[".m4a"] = new("Audio", "audio/mp4", AudioMaxBytes),
	};

	public static string? ValidateFileName(string fileName)
	{
		if (string.IsNullOrWhiteSpace(fileName) ||
			fileName.Contains('/') ||
			fileName.Contains('\\') ||
			fileName is "." or ".." ||
			fileName.Any(char.IsControl) ||
			!string.Equals(Path.GetFileName(fileName), fileName, StringComparison.Ordinal) ||
			fileName.Length > 255)
		{
			return "The file name is invalid.";
		}

		return null;
	}

	public static bool TryGetFileType(string fileName, out MediaFileType fileType)
	{
		string extension = Path.GetExtension(fileName);
		return FileTypes.TryGetValue(extension, out fileType!);
	}

	public static bool IsSupportedExtension(string extension)
	{
		return FileTypes.ContainsKey(extension);
	}

	public static string? ValidateSize(MediaFileType fileType, long sizeBytes)
	{
		if (sizeBytes <= 0)
		{
			return "The file is empty.";
		}

		if (sizeBytes > fileType.MaxSizeBytes)
		{
			long limitMegabytes = fileType.MaxSizeBytes / (1024 * 1024);
			return $"{fileType.Kind} files can be at most {limitMegabytes} MB.";
		}

		return null;
	}

	public static async Task<bool> HasValidSignatureAsync(
		Stream content,
		string extension,
		CancellationToken cancellationToken)
	{
		if (!content.CanSeek)
		{
			return false;
		}

		long originalPosition = content.Position;
		byte[] header = new byte[12];
		int read = 0;

		try
		{
			while (read < header.Length)
			{
				int count = await content.ReadAsync(header.AsMemory(read), cancellationToken);
				if (count == 0) break;
				read += count;
			}
		}
		finally
		{
			content.Position = originalPosition;
		}

		return extension.ToLowerInvariant() switch
		{
			".png" => read >= 8 && header.AsSpan(0, 8).SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
			".jpg" or ".jpeg" => read >= 3 && header[0] == 0xff && header[1] == 0xd8 && header[2] == 0xff,
			".gif" => read >= 6 && Encoding.ASCII.GetString(header, 0, 3) == "GIF" &&
				(Encoding.ASCII.GetString(header, 3, 3) == "87a" || Encoding.ASCII.GetString(header, 3, 3) == "89a"),
			".webp" => read >= 12 && Encoding.ASCII.GetString(header, 0, 4) == "RIFF" &&
				Encoding.ASCII.GetString(header, 8, 4) == "WEBP",
			".mp4" or ".m4a" => read >= 8 && Encoding.ASCII.GetString(header, 4, 4) == "ftyp",
			".webm" => read >= 4 && header[0] == 0x1a && header[1] == 0x45 && header[2] == 0xdf && header[3] == 0xa3,
			".mp3" => read >= 3 && (Encoding.ASCII.GetString(header, 0, 3) == "ID3" ||
				(header[0] == 0xff && (header[1] & 0xe0) == 0xe0)),
			".wav" => read >= 12 && Encoding.ASCII.GetString(header, 0, 4) == "RIFF" &&
				Encoding.ASCII.GetString(header, 8, 4) == "WAVE",
			".ogg" => read >= 4 && Encoding.ASCII.GetString(header, 0, 4) == "OggS",
			_ => false,
		};
	}
}