using System.Text.RegularExpressions;

namespace CmsWebsiteBuilder.Application;

// Rules for the public address stored in Website.Domain.
public static partial class DomainName
{
	private static readonly HashSet<string> ReservedNames =
		["api", "cms", "login", "signup", "s", "uploads", "admin", "www", "assets", "health"];

	[GeneratedRegex(@"^(?=.{3,40}$)(?!.*--)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$")]
	private static partial Regex Pattern();

	public static string Normalize(string? raw)
	{
		return (raw ?? string.Empty).Trim().ToLowerInvariant();
	}

	public static bool IsValid(string domain)
	{
		return Pattern().IsMatch(domain) && !ReservedNames.Contains(domain);
	}
}

// Thrown when another website already owns the address (database unique index).
public class DomainTakenException : Exception
{
	public DomainTakenException() : base("That address is already taken. Please choose another.") { }
}
