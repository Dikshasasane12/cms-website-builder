namespace CmsWebsiteBuilder.Application.Dtos;

// Domain: null = leave as is (on update), "" = remove it, otherwise the new name.
public record SaveWebsiteRequest(string Name, string ContentJson, string? Domain = null);
public record WebsiteResponse(Guid Id, string Name, string ContentJson, DateTime UpdatedAt, string? Domain = null);