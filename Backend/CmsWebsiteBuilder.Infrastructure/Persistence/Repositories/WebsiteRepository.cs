using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.EntityFrameworkCore;
using CmsWebsiteBuilder.Domain.Entities;
using CmsWebsiteBuilder.Application;

namespace CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;

public class WebsiteRepository(AppDbContext db) : IWebsiteRepository
{
	private readonly AppDbContext _db = db;

	// Only ever return a site if it belongs to this owner — a site that
	// exists but belongs to someone else behaves exactly like a site that
	// doesn't exist (404), so you can't probe for other users' ids.
	public async Task<Website?> GetByIdAsync(Guid id, int ownerId)
	{
		return await _db.Websites.FirstOrDefaultAsync(w => w.Id == id && w.OwnerId == ownerId);
	}

	public async Task<List<Website>> GetAllAsync(int ownerId)
	{
		return await _db.Websites.Where(w => w.OwnerId == ownerId)
						   .OrderByDescending(w => w.UpdatedAt)
						   .ToListAsync();
	}

	public async Task<Website> CreateAsync(Website website)
	{
		_ = _db.Websites.Add(website);
		await SaveAsync();
		return website;
	}

	// Turns the database's "domain already used" error into a clear exception.
	private async Task SaveAsync()
	{
		try
		{
			_ = await _db.SaveChangesAsync();
		}
		catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("IX_Websites_Domain") == true)
		{
			throw new DomainTakenException();
		}
	}

	public async Task<bool> DeleteAsync(Guid id, int ownerId)
	{
		Website? site = await _db.Websites.FirstOrDefaultAsync(w => w.Id == id && w.OwnerId == ownerId);
		if (site is null)
		{
			return false;
		}

		_ = _db.Websites.Remove(site);
		_ = await _db.SaveChangesAsync();
		return true;
	}

	public async Task<Website?> UpdateAsync(Guid id, string content, string name, string? domain, int ownerId)
	{
		Website? site = await _db.Websites.FirstOrDefaultAsync(w => w.Id == id && w.OwnerId == ownerId);
		if (site is null)
		{
			return null;
		}

		site.Content = content;
		site.Name = name;

		// null = keep the current domain, "" = remove it
		if (domain is not null)
		{
			site.Domain = domain.Length == 0 ? null : domain;
		}

		site.UpdatedAt = DateTime.UtcNow;
		await SaveAsync();
		return site;
	}

	// No owner check — this is for callers that just need to know a
	// website id is real (e.g. a public form submission from an
	// anonymous visitor), not whether the current logged-in user owns it.
	public async Task<bool> ExistsAsync(Guid id)
	{
		return await _db.Websites.AnyAsync(w => w.Id == id);
	}

	// No owner check — this is the published, shareable view. Anyone with
	// the link can see it, logged in or not, same as before auth existed.
	public async Task<Website?> GetPublicByIdAsync(Guid id)
	{
		return await _db.Websites.FindAsync(id);
	}

	// Public view by address or legacy domain value.
	public async Task<Website?> GetPublicByDomainAsync(string domain)
	{
		return await _db.Websites.FirstOrDefaultAsync(w => w.Domain != null &&
			EF.Functions.Collate(w.Domain, "Latin1_General_100_CI_AS") == domain);
	}

	public async Task<bool> IsDomainTakenAsync(string domain, Guid? exceptWebsiteId)
	{
		return await _db.Websites.AnyAsync(w => w.Domain != null &&
			EF.Functions.Collate(w.Domain, "Latin1_General_100_CI_AS") == domain && w.Id != exceptWebsiteId);
	}
}