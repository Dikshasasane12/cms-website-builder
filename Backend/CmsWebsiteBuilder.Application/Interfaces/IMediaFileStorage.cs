namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IMediaFileStorage
{
	Task SaveAsync(string storedName, Stream content, CancellationToken cancellationToken);
	Task DeleteAsync(string storedName);
}