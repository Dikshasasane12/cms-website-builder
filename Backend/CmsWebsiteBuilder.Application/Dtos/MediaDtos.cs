namespace CmsWebsiteBuilder.Application.Dtos;

public record MediaFileResponse(Guid Id, string Name, string Type, string Src, long Size);
public record MediaListResponse(List<MediaFileResponse> Items, int Total);