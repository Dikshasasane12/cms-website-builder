using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IFormSubmissionRepository
{
	Task<FormSubmission> CreateAsync(FormSubmission submission);
	Task<List<FormSubmission>> GetByWebsiteAsync(Guid websiteId);
	Task<bool> DeleteAsync(Guid id);
}