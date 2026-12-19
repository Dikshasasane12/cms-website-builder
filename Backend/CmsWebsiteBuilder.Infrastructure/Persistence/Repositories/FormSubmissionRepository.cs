using Microsoft.EntityFrameworkCore;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;

public class FormSubmissionRepository(AppDbContext db) : IFormSubmissionRepository
{
	private readonly AppDbContext _db = db;

	public async Task<FormSubmission> CreateAsync(FormSubmission submission)
	{
		_ = _db.FormSubmissions.Add(submission);
		_ = await _db.SaveChangesAsync();
		return submission;
	}

	public async Task<List<FormSubmission>> GetByWebsiteAsync(Guid websiteId)
	{
		return await _db.FormSubmissions
			.Where(s => s.WebsiteId == websiteId)
			.OrderByDescending(s => s.SubmittedAt)
			.ToListAsync();
	}

	public async Task<bool> DeleteAsync(Guid id)
	{
		FormSubmission? submission = await _db.FormSubmissions.FindAsync(id);
		if (submission is null)
		{
			return false;
		}

		_ = _db.FormSubmissions.Remove(submission);
		_ = await _db.SaveChangesAsync();
		return true;
	}
}