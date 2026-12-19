using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IWebsiteService
{
	Task<ServiceResult<WebsiteResponse>> CreateAsync(SaveWebsiteRequest request, int ownerId);
	Task<ServiceResult<WebsiteResponse>> UpdateAsync(Guid id, SaveWebsiteRequest request, int ownerId);
	Task<ServiceResult<WebsiteResponse>> GetByIdAsync(Guid id, int ownerId);
	Task<ServiceResult<WebsiteResponse>> GetPublicByIdAsync(Guid id);
	Task<ServiceResult<WebsiteResponse>> GetPublicByDomainAsync(string domain);
	Task<ServiceResult<List<WebsiteResponse>>> GetAllAsync(int ownerId);
	Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId);
}
