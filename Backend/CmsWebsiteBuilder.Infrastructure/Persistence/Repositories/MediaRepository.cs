using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;

public class MediaRepository(AppDbContext db) : IMediaRepository
{
	private readonly AppDbContext _db = db;

	public async Task<(List<MediaFile> Items, int Total)> ListAsync(int ownerId, int page, int pageSize)
	{
		IQueryable<MediaFile> ownedFiles = _db.MediaFiles.Where(file => file.OwnerId == ownerId);
		int total = await ownedFiles.CountAsync();
		List<MediaFile> items = await ownedFiles
			.OrderByDescending(file => file.CreatedAt)
			.ThenBy(file => file.Id)
			.Skip((page - 1) * pageSize)
			.Take(pageSize)
			.ToListAsync();
		return (items, total);
	}

	public async Task<MediaFile> AddAsync(MediaFile mediaFile)
	{
		_ = _db.MediaFiles.Add(mediaFile);
		_ = await _db.SaveChangesAsync();
		return mediaFile;
	}

	public Task<MediaFile?> GetByIdAsync(Guid id, int ownerId)
	{
		return _db.MediaFiles.FirstOrDefaultAsync(file => file.Id == id && file.OwnerId == ownerId);
	}

	public async Task<bool> DeleteAsync(MediaFile mediaFile)
	{
		_ = _db.MediaFiles.Remove(mediaFile);
		return await _db.SaveChangesAsync() > 0;
	}
}