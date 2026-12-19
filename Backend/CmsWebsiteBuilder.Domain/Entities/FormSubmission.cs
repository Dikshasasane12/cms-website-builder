namespace CmsWebsiteBuilder.Domain.Entities;

// One visitor submission of a Form component published on a website.
public class FormSubmission
{
	public Guid Id { get; set; } = Guid.NewGuid();

	// Which website this came from (foreign key, see AppDbContext).
	public Guid WebsiteId { get; set; }

	// The Form component's own id (WebsiteComponent.id on the frontend) —
	// lets you tell submissions apart when a page has more than one form.
	public string FormComponentId { get; set; } = string.Empty;

	public long PageId { get; set; }

	// Captured at submit time so the list still reads well even if the
	// form is later renamed, moved, or the page itself is renamed.
	public string FormTitle { get; set; } = string.Empty;
	public string PageName { get; set; } = string.Empty;

	// Submitted field values as raw JSON, free-form because form fields are user-defined.
	public string DataJson { get; set; } = "{}";

	public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
}