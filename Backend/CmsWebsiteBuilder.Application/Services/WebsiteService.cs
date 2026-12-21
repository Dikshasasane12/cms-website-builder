using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Services;

// All the website rules live here (domain checks, ownership, mapping), so the
// controller only has to forward the request and return the result.
public class WebsiteService(IWebsiteRepository repo) : IWebsiteService
{
	private readonly IWebsiteRepository _repo = repo;

	private const string InvalidDomainMessage =
		"Address must be 3 to 40 characters, use lowercase letters, numbers and single hyphens, and cannot be a reserved word.";

	private const string DomainTakenMessage =
		"That address is already taken. Please choose another.";

	private static WebsiteResponse ToResponse(Website w)
	{
		return new(w.Id, w.Name, w.Content, w.UpdatedAt, w.Domain);
	}

	public async Task<ServiceResult<WebsiteResponse>> CreateAsync(SaveWebsiteRequest request, int ownerId)
	{
		string domain = DomainName.Normalize(request.Domain);
		if (!DomainName.IsValid(domain))
		{
			return ServiceResult.BadRequest<WebsiteResponse>(InvalidDomainMessage);
		}

		if (await _repo.IsDomainTakenAsync(domain, null))
		{
			return ServiceResult.Conflict<WebsiteResponse>(DomainTakenMessage);
		}

		Website website = new()
		{
			Name = request.Name,
			Content = request.ContentJson,
			OwnerId = ownerId,
			Domain = domain,
		};

		try
		{
			Website created = await _repo.CreateAsync(website);
			return ServiceResult.Ok(ToResponse(created));
		}
		catch (DomainTakenException ex)
		{
			return ServiceResult.Conflict<WebsiteResponse>(ex.Message);
		}
	}

	public async Task<ServiceResult<WebsiteResponse>> UpdateAsync(Guid id, SaveWebsiteRequest request, int ownerId)
	{
		Website? existing = await _repo.GetByIdAsync(id, ownerId);
		if (existing is null)
		{
			return ServiceResult.NotFound<WebsiteResponse>();
		}

		// null = leave the domain unchanged, "" = remove it
		string? domain = request.Domain is null ? null : DomainName.Normalize(request.Domain);
		if (domain is not null)
		{
			// Old saved domains (for example example.com) remain editable without
			// forcing an address migration. Any changed value must be a valid slug.
			bool unchangedLegacyDomain = string.Equals(existing.Domain, domain, StringComparison.OrdinalIgnoreCase)
				&& !DomainName.IsValid(domain);
			if (!DomainName.IsValid(domain) && !unchangedLegacyDomain)
			{
				return ServiceResult.BadRequest<WebsiteResponse>(InvalidDomainMessage);
			}

			if (!unchangedLegacyDomain && await _repo.IsDomainTakenAsync(domain, id))
			{
				return ServiceResult.Conflict<WebsiteResponse>(DomainTakenMessage);
			}
		}

		try
		{
			Website? updated = await _repo.UpdateAsync(id, request.ContentJson, request.Name, domain, ownerId);
			return updated is null
				? ServiceResult.NotFound<WebsiteResponse>()
				: ServiceResult.Ok(ToResponse(updated));
		}
		catch (DomainTakenException ex)
		{
			return ServiceResult.Conflict<WebsiteResponse>(ex.Message);
		}
	}

	public async Task<ServiceResult<WebsiteResponse>> GetByIdAsync(Guid id, int ownerId)
	{
		Website? site = await _repo.GetByIdAsync(id, ownerId);
		return site is null
			? ServiceResult.NotFound<WebsiteResponse>()
			: ServiceResult.Ok(ToResponse(site));
	}

	// The published view anyone can open.
	public async Task<ServiceResult<WebsiteResponse>> GetPublicByIdAsync(Guid id)
	{
		Website? site = await _repo.GetPublicByIdAsync(id);
		return site is null
			? ServiceResult.NotFound<WebsiteResponse>()
			: ServiceResult.Ok(ToResponse(site));
	}

	// Looks up the public address slug and continues to resolve legacy host values.
	public async Task<ServiceResult<WebsiteResponse>> GetPublicByDomainAsync(string domain)
	{
		Website? site = await _repo.GetPublicByDomainAsync(DomainName.Normalize(domain));
		return site is null
			? ServiceResult.NotFound<WebsiteResponse>()
			: ServiceResult.Ok(ToResponse(site));
	}

	public async Task<ServiceResult<List<WebsiteResponse>>> GetAllAsync(int ownerId)
	{
		List<Website> sites = await _repo.GetAllAsync(ownerId);
		return ServiceResult.Ok(sites.Select(ToResponse).ToList());
	}

	public async Task<ServiceResult<bool>> DeleteAsync(Guid id, int ownerId)
	{
		bool deleted = await _repo.DeleteAsync(id, ownerId);
		return deleted ? ServiceResult.NoContent<bool>() : ServiceResult.NotFound<bool>();
	}
}
