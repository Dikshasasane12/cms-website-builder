using Microsoft.EntityFrameworkCore;
using CmsWebsiteBuilder.Domain.Entities;

namespace CmsWebsiteBuilder.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
	public DbSet<Website> Websites => Set<Website>();

	public DbSet<FormSubmission> FormSubmissions => Set<FormSubmission>();
	public DbSet<CmsUser> CmsUsers => Set<CmsUser>();
	public DbSet<MediaFile> MediaFiles => Set<MediaFile>();
	public DbSet<SectionTemplate> SectionTemplates => Set<SectionTemplate>();

	protected override void OnModelCreating(ModelBuilder modelBuilder)
	{
		// All Website Builder tables (and its migration history) live in their own "cms" schema.
		_ = modelBuilder.HasDefaultSchema("CMS");

		_ = modelBuilder.Entity<Website>(entity =>
		{
			_ = entity.Property(w => w.Name).HasMaxLength(200);
			_ = entity.Property(w => w.Slug).HasMaxLength(450);
			_ = entity.Property(w => w.Content).HasColumnType("nvarchar(max)");
			_ = entity.HasIndex(w => w.Slug);

			// One public address can only ever belong to one website. Enforced by the
			// database itself, so it also holds for two saves at the same moment.
			// (Several websites may have no domain: NULLs don't count as equal.)
			_ = entity.Property(w => w.Domain).HasMaxLength(450);
			_ = entity.HasIndex(w => w.Domain)
				.IsUnique()
				.HasFilter("[Domain] IS NOT NULL");
		});

		_ = modelBuilder.Entity<FormSubmission>(entity =>
		{
			_ = entity.Property(s => s.FormComponentId).HasMaxLength(450);
			_ = entity.Property(s => s.FormTitle).HasMaxLength(200);
			_ = entity.Property(s => s.PageName).HasMaxLength(200);
			_ = entity.Property(s => s.DataJson).HasColumnType("nvarchar(max)");
			_ = entity.HasIndex(s => s.WebsiteId);

			// No navigation property on Website — this just enforces that a
			// submission's WebsiteId points at a real website, and deleting
			// a website deletes its submissions with it.
			_ = entity.HasOne<Website>()
				.WithMany()
				.HasForeignKey(s => s.WebsiteId)
				.OnDelete(DeleteBehavior.Cascade);
		});

		_ = modelBuilder.Entity<CmsUser>(entity =>
		{
			_ = entity.Property(u => u.Name).HasMaxLength(100);
			_ = entity.Property(u => u.Email).HasMaxLength(256);
			_ = entity.Property(u => u.PasswordHash).HasMaxLength(500);
			_ = entity.HasIndex(u => u.Email).IsUnique();   // one account per email
		});

		_ = modelBuilder.Entity<MediaFile>(entity =>
		{
			_ = entity.Property(file => file.OriginalName).HasMaxLength(255);
			_ = entity.Property(file => file.StoredName).HasMaxLength(100);
			_ = entity.Property(file => file.ContentType).HasMaxLength(100);
			_ = entity.Property(file => file.Kind).HasMaxLength(20);
			_ = entity.HasIndex(file => file.OwnerId);
		});

		_ = modelBuilder.Entity<SectionTemplate>(entity =>
		{
			_ = entity.Property(template => template.Name).HasMaxLength(150);
			_ = entity.Property(template => template.ContentJson).HasColumnType("nvarchar(max)");
			_ = entity.HasIndex(template => template.OwnerId);
		});
	}
}