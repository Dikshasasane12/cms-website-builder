namespace CmsWebsiteBuilder.Domain.Entities;

public class SectionTemplate
{
	public Guid Id { get; set; } = Guid.NewGuid();
	public int OwnerId { get; set; }
	public string Name { get; set; } = string.Empty;
	public string ContentJson { get; set; } = string.Empty;
	public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}