using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface ISectionTemplateService
{
	Task<ServiceResult<List<SectionTemplateResponse>>> ListAsync(int ownerId);
	Task<ServiceResult<SectionTemplateResponse>> CreateAsync(int ownerId, SaveSectionTemplateRequest request);
	Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId);
}