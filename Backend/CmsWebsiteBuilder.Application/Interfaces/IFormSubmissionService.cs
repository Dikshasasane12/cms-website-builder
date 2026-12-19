using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IFormSubmissionService
{
	Task<ServiceResult<FormSubmissionResponse>> SubmitAsync(Guid websiteId, SubmitFormRequest request);
	Task<ServiceResult<List<FormSubmissionResponse>>> GetByWebsiteAsync(Guid websiteId, int ownerId);
	Task<ServiceResult<bool>> DeleteAsync(Guid websiteId, Guid id, int ownerId);
}
