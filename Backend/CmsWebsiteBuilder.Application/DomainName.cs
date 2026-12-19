using System.Text.RegularExpressions;

namespace CmsWebsiteBuilder.Application;

// Rules for the custom domain name a user can give a website.
public static partial class DomainName
{
	// dot-separated labels of letters/digits/hyphens, ending in letters: www.samplesite.test
	// dot-separated labels of letters/digits/hyphens, ending in letters: www.samplesite.test
	[GeneratedRegex(@"^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$")]
	private static partial Regex Pattern();

	public static string Normalize(string? raw)
	{
		return (raw ?? string.Empty).Trim().ToLowerInvariant();
	}

	public static bool IsValid(string domain)
	{
		return Pattern().IsMatch(domain);
	}
}

// Thrown when another website already owns the domain (database unique index).
public class DomainTakenException : Exception
{
	public DomainTakenException() : base("That domain name is already taken. Please choose another.") { }
}
