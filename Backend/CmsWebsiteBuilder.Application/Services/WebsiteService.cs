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
		"Domain name is not valid. Use letters, numbers and hyphens, e.g. www.samplesite.test";

	private const string DomainTakenMessage =
		"That domain name is already taken. Please choose another.";

	private static WebsiteResponse ToResponse(Website w)
	{
		return new(w.Id, w.Name, w.Content, w.UpdatedAt, w.Domain);
	}

	public async Task<ServiceResult<WebsiteResponse>> CreateAsync(SaveWebsiteRequest request, int ownerId)
	{
		string domain = DomainName.Normalize(request.Domain);
		if (domain.Length > 0)
		{
			if (!DomainName.IsValid(domain))
			{
				return ServiceResult.BadRequest<WebsiteResponse>(InvalidDomainMessage);
			}

			if (await _repo.IsDomainTakenAsync(domain, null))
			{
				return ServiceResult.Conflict<WebsiteResponse>(DomainTakenMessage);
			}
		}

		Website website = new()
		{
			Name = request.Name,
			Content = request.ContentJson,
			OwnerId = ownerId,
			Domain = domain.Length > 0 ? domain : null,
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
		// null = leave the domain unchanged, "" = remove it
		string? domain = request.Domain is null ? null : DomainName.Normalize(request.Domain);
		if (!string.IsNullOrEmpty(domain))
		{
			if (!DomainName.IsValid(domain))
			{
				return ServiceResult.BadRequest<WebsiteResponse>(InvalidDomainMessage);
			}

			if (await _repo.IsDomainTakenAsync(domain, id))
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

	// The published site registered for a custom domain name (e.g. www.samplesite.test).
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
