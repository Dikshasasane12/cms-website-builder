using CmsWebsiteBuilder.Application.Common;
using Microsoft.AspNetCore.Mvc;

namespace CmsWebsiteBuilder.Api.Common;

public static class ServiceResultExtensions
{
	// The one place a service result becomes an HTTP response.
	public static IActionResult ToActionResult<T>(this ServiceResult<T> result, ControllerBase controller)
	{
		return result.Status == ServiceStatus.Ok
			? controller.Ok(result.Value)
			: result.Status == ServiceStatus.NoContent
			? controller.NoContent()
			: result.Status == ServiceStatus.BadRequest
			? controller.BadRequest(result.Message)
			: result.Status == ServiceStatus.Conflict
			? controller.Conflict(result.Message)
			: result.Message is null ? controller.NotFound() : controller.NotFound(result.Message);
	}
}
