using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Application.Interfaces;

public interface ITokenService
{
	string CreateToken(CmsUser user);
}