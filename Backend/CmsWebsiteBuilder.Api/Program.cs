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
using Microsoft.AspNetCore.HttpOverrides;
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
		ValidateProductionSettings(builder.Configuration, builder.Environment);

		string[] allowedOrigins = (builder.Configuration["Cors:AllowedOrigins"] ?? string.Empty)
			.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
		_ = builder.Services.AddCors(options =>
		{
			options.AddPolicy("Frontend", policy =>
			{
				policy.WithOrigins(allowedOrigins)
					.AllowAnyHeader()
					.WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
			});
		});
		_ = builder.Services.Configure<ForwardedHeadersOptions>(options =>
		{
			options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
			options.KnownIPNetworks.Clear();
			options.KnownProxies.Clear();
		});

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
			builder.Configuration.GetConnectionString("AMFDBConnectionString")
			?? builder.Configuration.GetConnectionString("DefaultConnection")
			?? throw new InvalidOperationException("ConnectionStrings:AMFDBConnectionString is not configured.");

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
		string uploadsDirectory = UploadPathResolver.Resolve(app.Environment, app.Configuration);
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

		_ = app.UseForwardedHeaders();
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
		_ = app.UseCors("Frontend");
		_ = app.UseRateLimiter();
		_ = app.UseAuthentication();
		_ = app.UseAuthorization();
		_ = app.MapControllers();
		_ = app.MapGet("/health", () => Results.Ok(new { status = "ok" })).AllowAnonymous();
	}

	private static void ValidateProductionSettings(ConfigurationManager configuration, IHostEnvironment environment)
	{
		if (environment.IsDevelopment())
		{
			return;
		}

		string? authKey = configuration["CmsAuth:Key"];
		if (string.IsNullOrWhiteSpace(authKey) ||
			authKey.Length < 32 ||
			LocalSettings.IsPlaceholderCmsAuthKey(authKey))
		{
			throw new InvalidOperationException(
				"Production startup blocked: CmsAuth:Key must be at least 32 characters and must not use the LocalSettings placeholder.");
		}

		string? connectionString =
			configuration.GetConnectionString("AMFDBConnectionString") ??
			configuration.GetConnectionString("DefaultConnection");
		if (string.IsNullOrWhiteSpace(connectionString) || IsLocalOrWindowsAuthConnection(connectionString))
		{
			throw new InvalidOperationException(
				"Production startup blocked: ConnectionStrings:AMFDBConnectionString must use a non-local SQL Server connection string without Windows authentication.");
		}
	}

	private static bool IsLocalOrWindowsAuthConnection(string connectionString)
	{
#if DEBUG
		if (string.Equals(
			connectionString.Trim(),
			LocalSettings.ConnectionString,
			StringComparison.OrdinalIgnoreCase))
		{
			return true;
		}
#endif

		foreach (string item in connectionString.Split(';', StringSplitOptions.RemoveEmptyEntries))
		{
			int separator = item.IndexOf('=');
			if (separator < 0)
			{
				continue;
			}

			string key = item[..separator].Trim();
			string value = item[(separator + 1)..].Trim().Trim('"', '\'');
			if (key.Equals("Server", StringComparison.OrdinalIgnoreCase) ||
				key.Equals("Data Source", StringComparison.OrdinalIgnoreCase) ||
				key.Equals("Address", StringComparison.OrdinalIgnoreCase) ||
				key.Equals("Addr", StringComparison.OrdinalIgnoreCase) ||
				key.Equals("Network Address", StringComparison.OrdinalIgnoreCase))
			{
				string host = value.StartsWith("tcp:", StringComparison.OrdinalIgnoreCase)
					? value[4..]
					: value;
				if (host.Contains("localhost", StringComparison.OrdinalIgnoreCase) ||
					host.Contains("(localdb)", StringComparison.OrdinalIgnoreCase) ||
					host.Equals(".", StringComparison.Ordinal) ||
					host.StartsWith(@".\", StringComparison.Ordinal) ||
					host.Equals("127.0.0.1", StringComparison.Ordinal) ||
					host.Equals("::1", StringComparison.Ordinal))
				{
					return true;
				}
			}

			if ((key.Equals("Trusted_Connection", StringComparison.OrdinalIgnoreCase) ||
				key.Equals("Integrated Security", StringComparison.OrdinalIgnoreCase)) &&
				(value.Equals("true", StringComparison.OrdinalIgnoreCase) ||
				value.Equals("yes", StringComparison.OrdinalIgnoreCase) ||
				value.Equals("sspi", StringComparison.OrdinalIgnoreCase)))
			{
				return true;
			}

			if (value.Contains("<password>", StringComparison.OrdinalIgnoreCase))
			{
				return true;
			}
		}

		return false;
	}
}