namespace CmsWebsiteBuilder.Application.Dtos;

public record SaveSectionTemplateRequest(string Name, string DataJson);
public record SectionTemplateResponse(Guid Id, string Name, string DataJson, DateTime CreatedAt);