using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;

public class SectionTemplateRepository(AppDbContext db) : ISectionTemplateRepository
{
	private readonly AppDbContext _db = db;

	public Task<List<SectionTemplate>> ListAsync(int ownerId)
	{
		return _db.SectionTemplates
			.Where(template => template.OwnerId == ownerId)
			.OrderByDescending(template => template.CreatedAt)
			.ThenBy(template => template.Id)
			.ToListAsync();
	}

	public async Task<SectionTemplate> AddAsync(SectionTemplate sectionTemplate)
	{
		_ = _db.SectionTemplates.Add(sectionTemplate);
		_ = await _db.SaveChangesAsync();
		return sectionTemplate;
	}

	public Task<SectionTemplate?> GetByIdAsync(Guid id, int ownerId)
	{
		return _db.SectionTemplates.FirstOrDefaultAsync(template =>
			template.Id == id && template.OwnerId == ownerId);
	}

	public async Task<bool> DeleteAsync(SectionTemplate sectionTemplate)
	{
		_ = _db.SectionTemplates.Remove(sectionTemplate);
		return await _db.SaveChangesAsync() > 0;
	}
}