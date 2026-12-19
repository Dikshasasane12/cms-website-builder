using System.Text.Json;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Services;

public class SectionTemplateService(ISectionTemplateRepository repository) : ISectionTemplateService
{
	private const int MaxContentJsonLength = 2_000_000;
	private readonly ISectionTemplateRepository _repository = repository;

	public async Task<ServiceResult<List<SectionTemplateResponse>>> ListAsync(int ownerId)
	{
		List<SectionTemplate> templates = await _repository.ListAsync(ownerId);
		return ServiceResult.Ok(templates.Select(ToResponse).ToList());
	}

	public async Task<ServiceResult<SectionTemplateResponse>> CreateAsync(
		int ownerId,
		SaveSectionTemplateRequest request)
	{
		string name = request.Name?.Trim() ?? "";
		string contentJson = request.DataJson ?? "";

		if (name.Length == 0 || name.Length > 150)
		{
			return ServiceResult.BadRequest<SectionTemplateResponse>("Template name must be between 1 and 150 characters.");
		}

		if (contentJson.Length == 0 || contentJson.Length > MaxContentJsonLength)
		{
			return ServiceResult.BadRequest<SectionTemplateResponse>("Template content must be between 1 and 2,000,000 characters.");
		}

		try
		{
			using JsonDocument document = JsonDocument.Parse(contentJson);
			if (document.RootElement.ValueKind != JsonValueKind.Object ||
				!document.RootElement.TryGetProperty("children", out JsonElement children) ||
				children.ValueKind != JsonValueKind.Array)
			{
				return ServiceResult.BadRequest<SectionTemplateResponse>("Template content must contain a children array.");
			}
		}
		catch (JsonException)
		{
			return ServiceResult.BadRequest<SectionTemplateResponse>("Template content must be valid JSON.");
		}

		SectionTemplate template = new()
		{
			OwnerId = ownerId,
			Name = name,
			ContentJson = contentJson,
			CreatedAt = DateTime.UtcNow,
		};

		SectionTemplate saved = await _repository.AddAsync(template);
		return ServiceResult.Ok(ToResponse(saved));
	}

	public async Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId)
	{
		SectionTemplate? template = await _repository.GetByIdAsync(id, ownerId);
		if (template is null)
		{
			return ServiceResult.NotFound<bool>();
		}

		bool deleted = await _repository.DeleteAsync(template);
		return deleted ? ServiceResult.NoContent<bool>() : ServiceResult.NotFound<bool>();
	}

	private static SectionTemplateResponse ToResponse(SectionTemplate template)
	{
		return new(template.Id, template.Name, template.ContentJson, template.CreatedAt);
	}
}