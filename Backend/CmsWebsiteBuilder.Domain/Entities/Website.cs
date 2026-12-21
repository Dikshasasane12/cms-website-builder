namespace CmsWebsiteBuilder.Domain.Entities;

public class Website
{
	public Guid Id { get; set; } = Guid.NewGuid();

	// Not used yet — reserved for multi-tenant later.
	// Leave it Guid? / nullable so nothing breaks before tenancy exists.
	public Guid? TenantId { get; set; }

	// Which logged-in user this website belongs to. Set once, on create,
	// from the JWT's NameIdentifier claim — never from client input.
	public int OwnerId { get; set; }
	public string Name { get; set; } = string.Empty;

	public string Slug { get; set; } = string.Empty; // for public URLs later

	// Public address slug; pre-existing host values remain supported. Stored
	// lowercase and unique across all websites, so one address opens one site.
	// null = the site only has its /cms/site/{id} link.
	public string? Domain { get; set; }

	// The entire builder state (pages, components, navbar, footer) stored as raw JSON text.
	public string Content { get; set; } = "{}";

	public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
	public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}