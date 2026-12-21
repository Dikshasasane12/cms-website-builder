# CMS Website Builder

A standalone website builder with a React (Vite) frontend in `Frontend/` and a .NET 10,
ASP.NET Core API with EF Core in `Backend/`. Settings are kept in code; there are no
`appsettings` files.

## Screenshots

### Public landing page
![CMS Website Builder landing page](docs/screenshots/landing-page.png)

### Website builder editor
![CMS Website Builder editor](docs/screenshots/website-builder-editor.png)

## Requirements
- .NET 10 SDK
- Node.js 20 or newer
- Microsoft SQL Server (Developer, Express, or LocalDB) and SQL Server Management Studio (SSMS)

Install the .NET 10 SDK and Node.js 20+ if needed, then install SQL Server and SSMS.

## 1. Install SQL Server and create the database
Install SQL Server and SSMS if they are not already available. In SSMS, connect to your
instance, right-click **Databases**, select **New Database...**, enter `cmsdb`, and select **OK**.

## 2. Configure the SQL Server connection
Edit `Backend/CmsWebsiteBuilder.Api/Configuration/LocalSettings.cs`. The default connection
uses Windows authentication:

```text
Server=localhost;Database=cmsdb;Trusted_Connection=True;TrustServerCertificate=True;
```

Set `Server` to the server name you connect to in SSMS, such as `.\\SQLEXPRESS` or
`(localdb)\\MSSQLLocalDB`. The code also documents a SQL-login alternative with a placeholder
password. Keep real passwords and signing keys out of source control.

## 3. Apply the existing migration
From `Backend/`, restore the local EF tool and apply the existing migration:

```powershell
dotnet tool restore
dotnet ef database update --project CmsWebsiteBuilder.Infrastructure --startup-project CmsWebsiteBuilder.Api
```

`CmsWebsiteBuilder.Infrastructure/Migrations/` contains the `InitialCreate` and
`AddMediaAndSectionTemplates` migrations. On a fresh clone, run `dotnet ef database update` to
apply both; do not generate another migration.

## 4. Run the API
From `Backend/`:

```powershell
dotnet run --project CmsWebsiteBuilder.Api --launch-profile http
```

The HTTP profile listens on `http://localhost:5066`.

## 5. Run the frontend
From `Frontend/`:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173/` for the public landing page. Sign up at `/signup` or log in at
`/login`. The builder at `/cms` and My Websites at `/cms/sites` require authentication and send
logged-out visitors to login; after authentication the requested page is restored. Legacy
`/cms/login` and `/cms/register` URLs redirect to the public auth pages. Login and registration
are limited to 10 requests per minute per client IP. In development, Vite forwards `/api` and
`/uploads` requests to `http://localhost:5066`.

Uploaded files are stored on disk in
`Backend/CmsWebsiteBuilder.Api/Uploads/` and served from `/uploads/{stored-file-name}`.
Uploaded files are ignored by Git; the `.gitkeep` file preserves the folder.
Saving a website makes it publicly available immediately at `/s/{address}`; the existing
`/cms/site/{id}` public route remains available for compatibility.

## Deploy frontend on Netlify

Create a Netlify site for the repository with **Base directory** set to `Frontend`.
The included `Frontend/netlify.toml` configures the build command as `npm run build`,
the publish directory as `dist`, Node.js 22, and SPA fallback routing for refreshes
and deep links. Set the Netlify environment variable `VITE_API_URL` to your deployed
API origin (for example `https://<your-app>.azurewebsites.net`, without a trailing slash).

## API endpoints
- `POST /api/cms-auth/register` and `/login` (public; rate-limited)
- `/api/websites` (authenticated CMS endpoints)
- `GET /api/websites/{id}/public` and `/by-domain/{domain}` (public)
- `POST /api/websites/{websiteId}/form-submissions` (public); reading/deleting submissions requires auth
- `GET /api/websites/{websiteId}/form-submissions` and `DELETE /api/websites/{websiteId}/form-submissions/{id}` (owner-authenticated)
- `GET /api/media?page=1&pageSize=100`, `POST /api/media` (multipart field `file`), and `DELETE /api/media/{id}` (authenticated, owner-scoped)
- `GET /api/section-templates`, `POST /api/section-templates`, and `DELETE /api/section-templates/{id}` (authenticated, owner-scoped)

## Project layout
| Project | Role |
|---|---|
| `CmsWebsiteBuilder.Api` | Controllers, JWT setup, `Program.cs`, and local configuration |
| `CmsWebsiteBuilder.Application` | Services, DTOs, and interfaces |
| `CmsWebsiteBuilder.Domain` | Entities |
| `CmsWebsiteBuilder.Infrastructure` | EF Core context, repositories, password hashing, and user context |
