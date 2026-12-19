using CmsWebsiteBuilder.Api.Auth;
using CmsWebsiteBuilder.Api.Configuration;
using CmsWebsiteBuilder.Application.Interfaces;
using CmsWebsiteBuilder.Application.Services;
using CmsWebsiteBuilder.Infrastructure.Persistence;
using CmsWebsiteBuilder.Infrastructure.Persistence.Repositories;
using CmsWebsiteBuilder.Infrastructure.Security;
using CmsWebsiteBuilder.Infrastructure.Storage;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using System.Globalization;
using System.Text;
using System.Threading.RateLimiting;

namespace CmsWebsiteBuilder.Api;

public class Program
{
	// Application entry point.
	public static async Task Main(string[] args)
	{
		WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

		// Settings live in code (Configuration/LocalSettings.cs) instead of appsettings.json
		LocalSettings.AddTo(builder.Configuration);

		// Controllers
		_ = builder.Services.AddControllers();
		_ = builder.Services.AddRateLimiter(options =>
		{
			options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
			options.OnRejected = async (context, cancellationToken) =>
			{
				HttpResponse response = context.HttpContext.Response;
				if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out TimeSpan retryAfter))
				{
					response.Headers.RetryAfter = Math.Ceiling(retryAfter.TotalSeconds)
						.ToString(CultureInfo.InvariantCulture);
				}
				else
				{
					response.Headers.RetryAfter = LocalSettings.LoginRateLimitWindowSeconds
						.ToString(CultureInfo.InvariantCulture);
				}

				await response.WriteAsJsonAsync(
					new { message = "Too many attempts. Please wait a minute and try again." },
					cancellationToken);
			};
			options.AddPolicy("cms-auth", httpContext =>
			{
				string clientIp = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
				string endpoint = httpContext.Request.Path.Value ?? string.Empty;
				return RateLimitPartition.GetFixedWindowLimiter(
					$"{clientIp}:{endpoint}",
					_ => new FixedWindowRateLimiterOptions
					{
						PermitLimit = LocalSettings.LoginRateLimitPerMinute,
						Window = TimeSpan.FromSeconds(LocalSettings.LoginRateLimitWindowSeconds),
						QueueLimit = 0,
						AutoReplenishment = true,
					});
			});
		});

		new Program().ConfigServices(builder);

		WebApplication app = builder.Build();
		await new Program().ConfigAppAsync(app);

		await app.RunAsync();
	}

	public void ConfigServices(WebApplicationBuilder builder)
	{
		// DbContext connection string
		string connectionString =
			builder.Configuration.GetConnectionString("DefaultConnection")
			?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured.");

		// Migration history is kept in the same "CMS" schema as the tables
		_ = builder.Services.AddDbContext<AppDbContext>(options =>
			options.UseSqlServer(connectionString, sql =>
				sql.MigrationsHistoryTable("__EFMigrationsHistory", "CMS")));

		// Repository
		_ = builder.Services.AddScoped<IWebsiteRepository, WebsiteRepository>();
		_ = builder.Services.AddScoped<IFormSubmissionRepository, FormSubmissionRepository>();
		_ = builder.Services.AddScoped<IMediaRepository, MediaRepository>();
		_ = builder.Services.AddScoped<ISectionTemplateRepository, SectionTemplateRepository>();
		_ = builder.Services.AddScoped<IMediaFileStorage, MediaFileStorage>();

		_ = builder.Services.AddScoped<IWebsiteService, WebsiteService>();
		_ = builder.Services.AddScoped<IFormSubmissionService, FormSubmissionService>();
		_ = builder.Services.AddScoped<IMediaService, MediaService>();
		_ = builder.Services.AddScoped<ISectionTemplateService, SectionTemplateService>();
		_ = builder.Services.AddHttpContextAccessor();
		_ = builder.Services.AddScoped<IUserContext, UserContext>();

		// NOTE: no CORS policy is registered here. In development the Vite proxy forwards /api
		// to this API. For a separately hosted frontend, add a CORS policy.

		_ = builder.Services.Configure<CmsAuthOptions>(builder.Configuration.GetSection("CmsAuth"));
		CmsAuthOptions cmsAuth = builder.Configuration.GetSection("CmsAuth").Get<CmsAuthOptions>() ?? new CmsAuthOptions();

		if (cmsAuth.Key.Length >= 32)
		{
			_ = builder.Services.AddAuthentication().AddJwtBearer(CmsAuthDefaults.Scheme, options =>
			{
				options.TokenValidationParameters = new TokenValidationParameters
				{
					ValidateIssuer = true,
					ValidIssuer = cmsAuth.Issuer,
					ValidateAudience = true,
					ValidAudience = cmsAuth.Audience,
					ValidateIssuerSigningKey = true,
					IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(cmsAuth.Key)),
					ValidateLifetime = true,
					ClockSkew = TimeSpan.Zero,
				};
			});
		}

		_ = builder.Services.AddScoped<IUserRepository, UserRepository>();
		_ = builder.Services.AddScoped<IPasswordService, PasswordService>();
		_ = builder.Services.AddScoped<ITokenService, JwtTokenService>();
		_ = builder.Services.AddScoped<IAuthService, AuthService>();
	}

	public async Task ConfigAppAsync(WebApplication app)
	{
		string uploadsDirectory = Path.Combine(app.Environment.ContentRootPath, "Uploads");
		Directory.CreateDirectory(uploadsDirectory);

		// Optional: apply pending EF migrations at startup. Off by default; the usual way is
		// `dotnet ef database update`. Enable via LocalSettings.ApplyMigrationsOnStartup.
		if (app.Configuration.GetValue<bool>("WebsiteBuilder:ApplyMigrationsOnStartup"))
		{
			using IServiceScope scope =
				app.Services.GetRequiredService<IServiceScopeFactory>().CreateScope();

			AppDbContext? dbContext = scope.ServiceProvider.GetService<AppDbContext>();
			if (dbContext is not null)
			{
				await dbContext.Database.MigrateAsync();
			}
		}

		_ = app.UseHttpsRedirection();
		FileExtensionContentTypeProvider contentTypeProvider = new();
		contentTypeProvider.Mappings[".m4a"] = "audio/mp4";
		contentTypeProvider.Mappings[".ogg"] = "audio/ogg";
		_ = app.UseStaticFiles(new StaticFileOptions
		{
			FileProvider = new PhysicalFileProvider(uploadsDirectory),
			RequestPath = "/uploads",
			ContentTypeProvider = contentTypeProvider,
		});
		_ = app.UseRouting();
		_ = app.UseRateLimiter();
		_ = app.UseAuthentication();
		_ = app.UseAuthorization();
		_ = app.MapControllers();
	}
}