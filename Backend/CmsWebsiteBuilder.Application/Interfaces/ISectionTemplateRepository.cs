using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface ISectionTemplateRepository
{
	Task<List<SectionTemplate>> ListAsync(int ownerId);
	Task<SectionTemplate> AddAsync(SectionTemplate sectionTemplate);
	Task<SectionTemplate?> GetByIdAsync(Guid id, int ownerId);
	Task<bool> DeleteAsync(SectionTemplate sectionTemplate);
}