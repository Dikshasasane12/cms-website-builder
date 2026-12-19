using CmsWebsiteBuilder.Api.Auth;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsWebsiteBuilder.Api.Controllers;

[Authorize(AuthenticationSchemes = CmsAuthDefaults.Scheme)]
[ApiController]
[Route("api/media")]
public class MediaController(IMediaService service, IUserContext userContext) : ControllerBase
{
	private readonly IMediaService _service = service;
	private readonly IUserContext _userContext = userContext;

	[HttpGet]
	public async Task<IActionResult> List([FromQuery] int page = 1, [FromQuery] int pageSize = 100)
	{
		ServiceResult<MediaListResponse> result = await _service.ListAsync(_userContext.UserId, page, pageSize);
		return ToActionResult(result);
	}

	[HttpPost]
	[RequestSizeLimit(MediaUploadRules.MaxRequestBodyBytes)]
	[RequestFormLimits(MultipartBodyLengthLimit = MediaUploadRules.MaxRequestBodyBytes)]
	public async Task<IActionResult> Upload(
		[FromForm(Name = "file")] IFormFile? file,
		CancellationToken cancellationToken)
	{
		if (file is null)
		{
			return BadRequest(new { message = "Select a file to upload." });
		}

		await using Stream content = file.OpenReadStream();
		ServiceResult<MediaFileResponse> result = await _service.UploadAsync(
			_userContext.UserId,
			file.FileName,
			file.Length,
			content,
			cancellationToken);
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