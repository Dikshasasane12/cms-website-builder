using System.Security.Claims;
using CmsWebsiteBuilder.Application.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CmsWebsiteBuilder.Infrastructure.Security;

public class UserContext(IHttpContextAccessor httpContextAccessor) : IUserContext
{
	private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

	public bool IsAuthenticated => User?.Identity?.IsAuthenticated == true;
	public int UserId => int.Parse(User?.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
	public string? Username => User?.FindFirst(ClaimTypes.Name)?.Value;
	public string? Role => User?.FindFirst(ClaimTypes.Role)?.Value;
	public string? RoleId => User?.FindFirst("RoleId")?.Value;
	public string? OrganizationId => User?.FindFirst("OrganizationId")?.Value;
	public string? BusinessUnitId => User?.FindFirst("BusinessUnitId")?.Value;
	public string? Applications => User?.FindFirst("Applications")?.Value;
	public string? Permissions => User?.FindFirst("Permissions")?.Value;
}