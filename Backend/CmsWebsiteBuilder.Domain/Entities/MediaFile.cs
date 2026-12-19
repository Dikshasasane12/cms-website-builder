namespace CmsWebsiteBuilder.Domain.Entities;

public class MediaFile
{
	public Guid Id { get; set; } = Guid.NewGuid();
	public int OwnerId { get; set; }
	public string OriginalName { get; set; } = string.Empty;
	public string StoredName { get; set; } = string.Empty;
	public string ContentType { get; set; } = string.Empty;
	public long SizeBytes { get; set; }
	public string Kind { get; set; } = string.Empty;
	public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}