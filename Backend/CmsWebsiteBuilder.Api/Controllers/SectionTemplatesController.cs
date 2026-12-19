using CmsWebsiteBuilder.Api.Auth;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsWebsiteBuilder.Api.Controllers;

[Authorize(AuthenticationSchemes = CmsAuthDefaults.Scheme)]
[ApiController]
[Route("api/section-templates")]
public class SectionTemplatesController(
	ISectionTemplateService service,
	IUserContext userContext) : ControllerBase
{
	private readonly ISectionTemplateService _service = service;
	private readonly IUserContext _userContext = userContext;

	[HttpGet]
	public async Task<IActionResult> List()
	{
		ServiceResult<List<SectionTemplateResponse>> result = await _service.ListAsync(_userContext.UserId);
		return ToActionResult(result);
	}

	[HttpPost]
	public async Task<IActionResult> Create(SaveSectionTemplateRequest request)
	{
		ServiceResult<SectionTemplateResponse> result = await _service.CreateAsync(_userContext.UserId, request);
		return ToActionResult(result);
	}

	[HttpDelete("{id:guid}")]
	public async Task<IActionResult> Delete(Guid id)
	{
		ServiceResult<bool> result = await _service.DeleteAsync(id, _userContext.UserId);
		return ToActionResult(result);
	}

	private IActionResult ToActionResult<T>(ServiceResult<T> result)
	{
		return result.Status switch
		{
			ServiceStatus.Ok => Ok(result.Value),
			ServiceStatus.NoContent => NoContent(),
			ServiceStatus.BadRequest => BadRequest(new { message = result.Message }),
			ServiceStatus.Conflict => Conflict(new { message = result.Message }),
			ServiceStatus.NotFound when result.Message is not null => NotFound(new { message = result.Message }),
			_ => NotFound(),
		};
	}
}