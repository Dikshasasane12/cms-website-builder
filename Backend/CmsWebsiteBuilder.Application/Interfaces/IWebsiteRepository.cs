using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IWebsiteRepository
{
	Task<Website?> GetByIdAsync(Guid id, int ownerId);
	Task<Website?> GetPublicByIdAsync(Guid id);
	Task<Website?> GetPublicByDomainAsync(string domain);
	Task<bool> IsDomainTakenAsync(string domain, Guid? exceptWebsiteId);
	Task<bool> ExistsAsync(Guid id);
	Task<List<Website>> GetAllAsync(int ownerId);
	Task<Website> CreateAsync(Website website);
	Task<Website?> UpdateAsync(Guid id, string content, string name, string? domain, int ownerId);
	Task<bool> DeleteAsync(Guid id, int ownerId);
}