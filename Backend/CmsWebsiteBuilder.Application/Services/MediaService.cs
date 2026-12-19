using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Services;

public class MediaService(IMediaRepository repository, IMediaFileStorage storage) : IMediaService
{
	private readonly IMediaRepository _repository = repository;
	private readonly IMediaFileStorage _storage = storage;

	public async Task<ServiceResult<MediaListResponse>> ListAsync(int ownerId, int page, int pageSize)
	{
		if (page < 1 || pageSize < 1 || pageSize > 100)
		{
			return ServiceResult.BadRequest<MediaListResponse>("Page must be positive and pageSize must be between 1 and 100.");
		}

		(List<MediaFile> items, int total) = await _repository.ListAsync(ownerId, page, pageSize);
		return ServiceResult.Ok(new MediaListResponse(items.Select(ToResponse).ToList(), total));
	}

	public async Task<ServiceResult<MediaFileResponse>> UploadAsync(
		int ownerId,
		string fileName,
		long sizeBytes,
		Stream content,
		CancellationToken cancellationToken)
	{
		string? nameError = MediaUploadRules.ValidateFileName(fileName);
		if (nameError is not null)
		{
			return ServiceResult.BadRequest<MediaFileResponse>(nameError);
		}

		if (!MediaUploadRules.TryGetFileType(fileName, out MediaFileType fileType))
		{
			return ServiceResult.BadRequest<MediaFileResponse>(
				"Unsupported file type. Use PNG, JPEG, GIF, WebP, MP4, WebM, MP3, WAV, OGG or M4A.");
		}

		string? sizeError = MediaUploadRules.ValidateSize(fileType, sizeBytes);
		if (sizeError is not null)
		{
			return ServiceResult.BadRequest<MediaFileResponse>(sizeError);
		}

		string extension = Path.GetExtension(fileName).ToLowerInvariant();
		if (!await MediaUploadRules.HasValidSignatureAsync(content, extension, cancellationToken))
		{
			return ServiceResult.BadRequest<MediaFileResponse>("The file contents do not match the file type.");
		}

		string storedName = $"{Guid.NewGuid():N}{extension}";
		await _storage.SaveAsync(storedName, content, cancellationToken);

		MediaFile mediaFile = new()
		{
			OwnerId = ownerId,
			OriginalName = fileName,
			StoredName = storedName,
			ContentType = fileType.ContentType,
			SizeBytes = sizeBytes,
			Kind = fileType.Kind,
			CreatedAt = DateTime.UtcNow,
		};

		try
		{
			MediaFile saved = await _repository.AddAsync(mediaFile);
			return ServiceResult.Ok(ToResponse(saved));
		}
		catch
		{
			await _storage.DeleteAsync(storedName);
			throw;
		}
	}

	public async Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId)
	{
		MediaFile? mediaFile = await _repository.GetByIdAsync(id, ownerId);
		if (mediaFile is null)
		{
			return ServiceResult.NotFound<bool>();
		}

		await _storage.DeleteAsync(mediaFile.StoredName);
		bool deleted = await _repository.DeleteAsync(mediaFile);
		return deleted ? ServiceResult.NoContent<bool>() : ServiceResult.NotFound<bool>();
	}

	private static MediaFileResponse ToResponse(MediaFile mediaFile)
	{
		return new(
			mediaFile.Id,
			mediaFile.OriginalName,
			mediaFile.Kind,
			$"/uploads/{mediaFile.StoredName}",
			mediaFile.SizeBytes);
	}
}