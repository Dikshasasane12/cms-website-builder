using CmsWebsiteBuilder.Api.Common;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace CmsWebsiteBuilder.Api.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/cms-auth")]
public class CmsAuthController(IAuthService service) : ControllerBase
{
	private readonly IAuthService _service = service;

	[HttpPost("register")]
	[EnableRateLimiting("cms-auth")]
	public async Task<IActionResult> Register(RegisterRequest request)
	{
		ServiceResult<AuthResponse> result = await _service.RegisterAsync(request);
		return result.ToActionResult(this);
	}

	[HttpPost("login")]
	[EnableRateLimiting("cms-auth")]
	public async Task<IActionResult> Login(LoginRequest request)
	{
		ServiceResult<AuthResponse> result = await _service.LoginAsync(request);
		return result.ToActionResult(this);
	}
}