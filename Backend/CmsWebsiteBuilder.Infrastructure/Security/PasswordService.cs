using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using Microsoft.AspNetCore.Identity;

namespace CmsWebsiteBuilder.Infrastructure.Security;

// Passwords are stored only as a salted hash, never as text.
public class PasswordService : IPasswordService
{
	private readonly PasswordHasher<CmsUser> _hasher = new();

	public string Hash(string password)
	{
		return _hasher.HashPassword(new CmsUser(), password);
	}

	public bool Verify(string hash, string password)
	{
		return _hasher.VerifyHashedPassword(new CmsUser(), hash, password) != PasswordVerificationResult.Failed;
	}
}