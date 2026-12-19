using CmsWebsiteBuilder.Api.Auth;
using CmsWebsiteBuilder.Api.Common;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsWebsiteBuilder.Api.Controllers;

// Thin controller: forwards to IFormSubmissionService and returns its result.
[ApiController]
[Route("api/websites/{websiteId}/form-submissions")]
public class FormSubmissionsController(IFormSubmissionService service, IUserContext userContext) : ControllerBase
{
	private readonly IFormSubmissionService _service = service;
	private readonly IUserContext _userContext = userContext;

	// Public: no [Authorize], visitors of the published site call this.
	[HttpPost]
	public async Task<IActionResult> Submit(Guid websiteId, SubmitFormRequest request)
	{
		ServiceResult<FormSubmissionResponse> result = await _service.SubmitAsync(websiteId, request);
		return result.ToActionResult(this);
	}

	[Authorize(AuthenticationSchemes = CmsAuthDefaults.Scheme)]
	[HttpGet]
	public async Task<IActionResult> GetAll(Guid websiteId)
	{
		ServiceResult<List<FormSubmissionResponse>> result = await _service.GetByWebsiteAsync(websiteId, _userContext.UserId);
		return result.ToActionResult(this);
	}

	[Authorize(AuthenticationSchemes = CmsAuthDefaults.Scheme)]
	[HttpDelete("{id}")]
	public async Task<IActionResult> Delete(Guid websiteId, Guid id)
	{
		ServiceResult<bool> result = await _service.DeleteAsync(websiteId, id, _userContext.UserId);
		return result.ToActionResult(this);
	}
}
