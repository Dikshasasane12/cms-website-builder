namespace CmsWebsiteBuilder.Application.Dtos;

public record RegisterRequest(string Name, string Email, string Password);
public record LoginRequest(string Email, string Password);
public record AuthUserDto(int Id, string Name, string Email);
public record AuthResponse(string Token, AuthUserDto User);