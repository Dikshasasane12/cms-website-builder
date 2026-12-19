using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace CmsWebsiteBuilder.Api.Auth;

public static class CmsAuthDefaults
{
	public const string Scheme = "CmsBearer";   // separate from the company's JWT scheme
}

public class CmsAuthOptions
{
	public string Key { get; set; } = string.Empty;
	public string Issuer { get; set; } = "CmsWebsiteBuilder";
	public string Audience { get; set; } = "CmsWebsiteBuilder.Users";
	public int ExpiryHours { get; set; } = 8;
}

public class JwtTokenService(IOptions<CmsAuthOptions> options) : ITokenService
{
	private readonly CmsAuthOptions _o = options.Value;

	public string CreateToken(CmsUser user)
	{
		if (string.IsNullOrWhiteSpace(_o.Key) || _o.Key.Length < 32)
		{
			throw new InvalidOperationException("CmsAuth:Key is not configured (needs at least 32 characters).");
		}

		Claim[] claims =
		[
			new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),   // IUserContext.UserId reads this
			new Claim(ClaimTypes.Name, user.Name),
			new Claim(ClaimTypes.Email, user.Email),
		];

		SigningCredentials creds = new(
			new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_o.Key)), SecurityAlgorithms.HmacSha256);

		JwtSecurityToken token = new(_o.Issuer, _o.Audience, claims,
			expires: DateTime.UtcNow.AddHours(_o.ExpiryHours), signingCredentials: creds);

		return new JwtSecurityTokenHandler().WriteToken(token);
	}
}