namespace CmsWebsiteBuilder.Application.Dtos;

// Sent by the published site (PublicSite.tsx / FormRenderer.tsx) when a
// visitor submits a Form component.
public record SubmitFormRequest(
	string FormComponentId,
	long PageId,
	string FormTitle,
	string PageName,
	Dictionary<string, string> Data
);

public record FormSubmissionResponse(
	Guid Id,
	Guid WebsiteId,
	string FormComponentId,
	long PageId,
	string FormTitle,
	string PageName,
	Dictionary<string, string> Data,
	DateTime SubmittedAt
);