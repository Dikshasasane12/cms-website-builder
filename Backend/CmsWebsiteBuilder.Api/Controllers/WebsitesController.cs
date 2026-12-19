using CmsWebsiteBuilder.Api.Auth;
using CmsWebsiteBuilder.Api.Common;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsWebsiteBuilder.Api.Controllers;

[Authorize(AuthenticationSchemes = CmsAuthDefaults.Scheme)]
[ApiController]
[Route("api/[controller]")]
public class WebsitesController(IWebsiteService service, IUserContext userContext) : ControllerBase
{
	private readonly IWebsiteService _service = service;
	private readonly IUserContext _userContext = userContext;

	// The logged-in user's id, read from the JWT by the host.
	private int CurrentUserId => _userContext.UserId;

	[HttpPost]
	public async Task<IActionResult> Create(SaveWebsiteRequest request)
	{
		ServiceResult<WebsiteResponse> result = await _service.CreateAsync(request, CurrentUserId);
		return result.ToActionResult(this);
	}

	[HttpPut("{id}")]
	public async Task<IActionResult> Update(Guid id, SaveWebsiteRequest request)
	{
		ServiceResult<WebsiteResponse> result = await _service.UpdateAsync(id, request, CurrentUserId);
		return result.ToActionResult(this);
	}

	[HttpGet("{id}")]
	public async Task<IActionResult> GetById(Guid id)
	{
		ServiceResult<WebsiteResponse> result = await _service.GetByIdAsync(id, CurrentUserId);
		return result.ToActionResult(this);
	}

	[AllowAnonymous]
	[HttpGet("{id}/public")]
	public async Task<IActionResult> GetPublicById(Guid id)
	{
		ServiceResult<WebsiteResponse> result = await _service.GetPublicByIdAsync(id);
		return result.ToActionResult(this);
	}

	[AllowAnonymous]
	[HttpGet("by-domain/{domain}")]
	public async Task<IActionResult> GetPublicByDomain(string domain)
	{
		ServiceResult<WebsiteResponse> result = await _service.GetPublicByDomainAsync(domain);
		return result.ToActionResult(this);
	}

	[HttpGet]
	public async Task<IActionResult> GetAll()
	{
		ServiceResult<List<WebsiteResponse>> result = await _service.GetAllAsync(CurrentUserId);
		return result.ToActionResult(this);
	}

	[HttpDelete("{id}")]
	public async Task<IActionResult> Delete(Guid id)
	{
		ServiceResult<bool> result = await _service.DeleteAsync(id, CurrentUserId);
		return result.ToActionResult(this);
	}
}