namespace CmsWebsiteBuilder.Application.Common;

public enum ServiceStatus
{
	Ok,
	NoContent,
	NotFound,
	BadRequest,
	Conflict,
}

// What a service hands back to a controller. It carries an outcome (and the
// data or message that goes with it) but knows nothing about HTTP; the
// controller layer turns it into the actual response.
public class ServiceResult<T>
{
	internal ServiceResult(ServiceStatus status, T? value, string? message)
	{
		Status = status;
		Value = value;
		Message = message;
	}

	public ServiceStatus Status { get; }
	public T? Value { get; }
	public string? Message { get; }
}

// Factory methods live on this non-generic class (analyzer rule CA1000 does not
// allow static members on generic types). Usage: ServiceResult.Ok(value),
// ServiceResult.NotFound<WebsiteResponse>(), ServiceResult.Conflict<WebsiteResponse>("message").
public static class ServiceResult
{
	public static ServiceResult<T> Ok<T>(T value)
	{
		return new ServiceResult<T>(ServiceStatus.Ok, value, null);
	}

	public static ServiceResult<T> NoContent<T>()
	{
		return new ServiceResult<T>(ServiceStatus.NoContent, default, null);
	}

	public static ServiceResult<T> NotFound<T>(string? message = null)
	{
		return new ServiceResult<T>(ServiceStatus.NotFound, default, message);
	}

	public static ServiceResult<T> BadRequest<T>(string message)
	{
		return new ServiceResult<T>(ServiceStatus.BadRequest, default, message);
	}

	public static ServiceResult<T> Conflict<T>(string message)
	{
		return new ServiceResult<T>(ServiceStatus.Conflict, default, message);
	}
}
