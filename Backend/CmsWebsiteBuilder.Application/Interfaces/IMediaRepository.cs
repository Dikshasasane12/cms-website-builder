using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IMediaRepository
{
	Task<(List<MediaFile> Items, int Total)> ListAsync(int ownerId, int page, int pageSize);
	Task<MediaFile> AddAsync(MediaFile mediaFile);
	Task<MediaFile?> GetByIdAsync(Guid id, int ownerId);
	Task<bool> DeleteAsync(MediaFile mediaFile);
}