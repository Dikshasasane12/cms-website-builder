using CmsWebsiteBuilder.Application.Common;
using CmsWebsiteBuilder.Application.Dtos;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface IAuthService
{
	Task<ServiceResult<AuthResponse>> RegisterAsync(RegisterRequest request);
	Task<ServiceResult<AuthResponse>> LoginAsync(LoginRequest request);
}