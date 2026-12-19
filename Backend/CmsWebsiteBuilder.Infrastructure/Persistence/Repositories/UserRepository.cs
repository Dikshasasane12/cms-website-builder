using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;

public class UserRepository(AppDbContext db) : IUserRepository
{
	private readonly AppDbContext _db = db;

	public Task<CmsUser?> GetByEmailAsync(string email)
	{
		return _db.CmsUsers.FirstOrDefaultAsync(u => u.Email == email);
	}

	public async Task<CmsUser> AddAsync(CmsUser user)
	{
		_ = _db.CmsUsers.Add(user);
		_ = await _db.SaveChangesAsync();
		return user;
	}
}