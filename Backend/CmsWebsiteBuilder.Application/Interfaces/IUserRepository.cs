using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IUserRepository
{
	Task<CmsUser?> GetByEmailAsync(string email);
	Task<CmsUser> AddAsync(CmsUser user);
}