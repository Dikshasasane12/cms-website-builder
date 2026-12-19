using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;
using System.Net.Mail;

namespace CmsWebsiteBuilder.Application.Services;

public class AuthService(IUserRepository users, IPasswordService passwords, ITokenService tokens) : IAuthService
{
	private readonly IUserRepository _users = users;
	private readonly IPasswordService _passwords = passwords;
	private readonly ITokenService _tokens = tokens;

	private const string BadLogin = "Invalid email or password.";

	private AuthResponse Build(CmsUser u)
	{
		return new(_tokens.CreateToken(u), new AuthUserDto(u.Id, u.Name, u.Email));
	}

	public async Task<ServiceResult<AuthResponse>> RegisterAsync(RegisterRequest request)
	{
		string name = (request.Name ?? "").Trim();
		string email = (request.Email ?? "").Trim().ToLowerInvariant();

		if (name.Length == 0)
		{
			return ServiceResult.BadRequest<AuthResponse>("Please enter your name.");
		}

		if (!IsValidEmail(email))
		{
			return ServiceResult.BadRequest<AuthResponse>("Please enter a valid email address.");
		}

		if (name.Length > 100)
		{
			return ServiceResult.BadRequest<AuthResponse>("Name must be 100 characters or fewer.");
		}

		if (email.Length > 200)
		{
			return ServiceResult.BadRequest<AuthResponse>("Please enter a valid email address.");
		}

		if (!IsValidPassword(request.Password ?? ""))
		{
			return ServiceResult.BadRequest<AuthResponse>(
				"Password must be at least 8 characters and include a letter and a number.");
		}

		if (await _users.GetByEmailAsync(email) is not null)
		{
			return ServiceResult.Conflict<AuthResponse>("This email is already registered. Please log in.");
		}

		CmsUser user = await _users.AddAsync(new CmsUser
		{
			Name = name,
			Email = email,
			PasswordHash = _passwords.Hash(request.Password!),
		});

		return ServiceResult.Ok(Build(user));
	}

	public async Task<ServiceResult<AuthResponse>> LoginAsync(LoginRequest request)
	{
		string email = (request.Email ?? "").Trim().ToLowerInvariant();
		if (!IsValidEmail(email) || email.Length > 200)
		{
			return ServiceResult.BadRequest<AuthResponse>(BadLogin);
		}

		CmsUser? user = await _users.GetByEmailAsync(email);

		if (user is null || !_passwords.Verify(user.PasswordHash, request.Password ?? ""))
		{
			return ServiceResult.BadRequest<AuthResponse>(BadLogin);   // same message for both cases
		}

		return ServiceResult.Ok(Build(user));
	}

	private static bool IsValidEmail(string email)
	{
		int atIndex = email.IndexOf('@');
		return email.Length >= 5
			&& atIndex > 0
			&& atIndex < email.Length - 3
			&& email.LastIndexOf('.') > atIndex + 1
			&& email.LastIndexOf('.') < email.Length - 1
			&& MailAddress.TryCreate(email, out MailAddress? parsed)
			&& string.Equals(parsed.Address, email, StringComparison.OrdinalIgnoreCase);
	}

	private static bool IsValidPassword(string password)
	{
		return password.Length >= 8
			&& password.Any(char.IsLetter)
			&& password.Any(char.IsDigit);
	}
}