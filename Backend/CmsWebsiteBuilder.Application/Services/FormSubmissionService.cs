using System.Text.Json;
using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Services;

// Whatever should happen when a visitor submits a Form component is done here
// (check the site exists, store the answers). Anything added later, like
// sending an email, goes in this class and the controller stays untouched.
public class FormSubmissionService(IFormSubmissionRepository repo, IWebsiteRepository websites) : IFormSubmissionService
{
	private readonly IFormSubmissionRepository _repo = repo;
	private readonly IWebsiteRepository _websites = websites;

	private static FormSubmissionResponse ToResponse(FormSubmission submission)
	{
		return new(
			submission.Id,
			submission.WebsiteId,
			submission.FormComponentId,
			submission.PageId,
			submission.FormTitle,
			submission.PageName,
			JsonSerializer.Deserialize<Dictionary<string, string>>(submission.DataJson) ?? [],
			submission.SubmittedAt
		);
	}

	public async Task<ServiceResult<FormSubmissionResponse>> SubmitAsync(Guid websiteId, SubmitFormRequest request)
	{
		bool exists = await _websites.ExistsAsync(websiteId);
		if (!exists)
		{
			return ServiceResult.NotFound<FormSubmissionResponse>("Website not found.");
		}

		FormSubmission submission = new()
		{
			WebsiteId = websiteId,
			FormComponentId = request.FormComponentId,
			PageId = request.PageId,
			FormTitle = request.FormTitle,
			PageName = request.PageName,
			DataJson = JsonSerializer.Serialize(request.Data),
		};

		FormSubmission created = await _repo.CreateAsync(submission);
		return ServiceResult.Ok(ToResponse(created));
	}

	public async Task<ServiceResult<List<FormSubmissionResponse>>> GetByWebsiteAsync(Guid websiteId, int ownerId)
	{
		Website? site = await _websites.GetByIdAsync(websiteId, ownerId);
		if (site is null)
		{
			return ServiceResult.NotFound<List<FormSubmissionResponse>>("Website not found.");
		}

		List<FormSubmission> submissions = await _repo.GetByWebsiteAsync(websiteId);
		return ServiceResult.Ok(submissions.Select(ToResponse).ToList());
	}

	public async Task<ServiceResult<bool>> DeleteAsync(Guid websiteId, Guid id, int ownerId)
	{
		Website? site = await _websites.GetByIdAsync(websiteId, ownerId);
		if (site is null)
		{
			return ServiceResult.NotFound<bool>("Website not found.");
		}

		// Make sure this submission really belongs to that website.
		List<FormSubmission> submissions = await _repo.GetByWebsiteAsync(websiteId);
		if (!submissions.Any(s => s.Id == id))
		{
			return ServiceResult.NotFound<bool>();
		}

		bool deleted = await _repo.DeleteAsync(id);
		return deleted ? ServiceResult.NoContent<bool>() : ServiceResult.NotFound<bool>();
	}
}
