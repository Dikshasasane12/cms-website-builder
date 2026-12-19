namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IUserContext
{
	int UserId { get; }
	string? Username { get; }
	string? Role { get; }
	string? RoleId { get; }
	string? OrganizationId { get; }
	string? BusinessUnitId { get; }
	string? Applications { get; }
	string? Permissions { get; }
	bool IsAuthenticated { get; }
}