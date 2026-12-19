using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IMediaService
{
	Task<ServiceResult<MediaListResponse>> ListAsync(int ownerId, int page, int pageSize);
	Task<ServiceResult<MediaFileResponse>> UploadAsync(
		int ownerId,
		string fileName,
		long sizeBytes,
		Stream content,
		CancellationToken cancellationToken);
	Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId);
}