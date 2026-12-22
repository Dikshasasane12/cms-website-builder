# CMS Website Builder

A drag-and-drop website builder. Users sign up, design pages in a visual editor, save them, and get a public link such as `/s/my-website`.

- **Frontend:** React + Vite + TypeScript, in `Frontend/`
- **Backend:** .NET 10 ASP.NET Core Web API with EF Core, in `Backend/`
- **Database:** Microsoft SQL Server (schema `CMS`)

Settings are kept in code and in environment variables. There are no `appsettings` files.

## Live Demo

- App: https://sitescraft.netlify.app
- API health check: https://dikshacms-builder.runasp.net/health

The app runs on free plans (Netlify for the frontend, MonsterASP.NET for the API and database), so the first request after a quiet period can be slow.

## Screenshots

### Public landing page
![CMS Website Builder landing page](docs/screenshots/landing-page.png)

### Website builder editor
![CMS Website Builder editor](docs/screenshots/website-builder-editor.png)

## Features

- Landing page, sign up, log in and log out
- Protected pages: the builder and My Websites need a login, and the requested page is restored after login
- Visual editor with drag and drop, a properties panel, ready-made templates, and Preview
- Navbar, footer, forms, images, video and audio components
- Media library: upload, list and delete your own files
- Custom section templates: save a section and reuse it
- Public address from the website name, for example `/s/sample-studio` (no login needed to view)
- Form submissions from published sites, listed for the site owner
- Rate limiting on login and register (10 requests per minute per client IP)

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, React Router, Zustand |
| Backend | .NET 10, ASP.NET Core, EF Core 10, JWT authentication |
| Database | SQL Server |
| Hosting | Netlify (frontend), MonsterASP.NET (API and database) |

## Requirements

- .NET 10 SDK
- Node.js 20 or newer
- Microsoft SQL Server (Developer, Express or LocalDB) and SQL Server Management Studio (SSMS)

## Run locally

### 1. Create the database

In SSMS, connect to your instance, right-click **Databases**, choose **New Database...**, enter `cmsdb`, and select **OK**. Leave it empty.

### 2. Set the connection

Edit `Backend/CmsWebsiteBuilder.Api/Configuration/LocalSettings.cs`. The default uses Windows authentication:

```text
Server=localhost;Database=cmsdb;Trusted_Connection=True;TrustServerCertificate=True;
```

Set `Server` to the name you use in SSMS, such as `.\SQLEXPRESS` or `(localdb)\MSSQLLocalDB`. Environment variables override the values in code. The connection setting is `ConnectionStrings__AMFDBConnectionString`.

Keep real passwords and signing keys out of source control.

### 3. Create the tables

From `Backend/`:

```powershell
dotnet tool restore
dotnet ef database update --project CmsWebsiteBuilder.Infrastructure --startup-project CmsWebsiteBuilder.Api
```

`CmsWebsiteBuilder.Infrastructure/Migrations/` already contains `InitialCreate` and `AddMediaAndSectionTemplates`. Do not create another migration on a fresh clone.

### 4. Run the API

From `Backend/`:

```powershell
dotnet run --project CmsWebsiteBuilder.Api --launch-profile http
```

It listens on `http://localhost:5066`.

### 5. Run the frontend

From `Frontend/`:

```powershell
npm install
npm run dev
```

Open `http://localhost:5173/`. In development, Vite forwards `/api` and `/uploads` to `http://localhost:5066`, so `VITE_API_URL` stays empty.

## How it works

- Sign up at `/signup` and log in at `/login`. After signing up you are sent to the login page.
- The builder is at `/cms` and My Websites is at `/cms/sites`. Logged-out visitors are sent to the login page.
- The website name becomes the address (`/s/{address}`). Saving a site makes it public immediately, and the existing `/cms/site/{id}` route still works.
- Uploaded files are stored on the server disk in `Backend/CmsWebsiteBuilder.Api/Uploads/` and served from `/uploads/{stored-file-name}`. Git ignores uploaded files, and `.gitkeep` keeps the folder.

## Deploy

The steps below are what this project uses: Netlify for the frontend and MonsterASP.NET for the API and SQL Server database.

### 1. Database (MonsterASP.NET)

1. Create an **MSSQL** database in the MonsterASP.NET control panel.
2. Open the database and select the **Remote access** tab. Turn it on, then note the public server name, port, login and password.
3. From `Backend/`, create the tables from your own PC. Replace the placeholders:

   ```powershell
   dotnet ef database update --project CmsWebsiteBuilder.Infrastructure --startup-project CmsWebsiteBuilder.Api --connection "Server=<remote server>,1433;Database=<db name>;User Id=<login>;Password=<password>;Encrypt=False;Connect Timeout=60;"
   ```

Do not commit this connection string anywhere. Use a long, private database password.

### 2. API (MonsterASP.NET)

1. Create a **Website** with the **.NET 10** runtime. This gives an address such as `https://<name>.runasp.net`.
2. Open the website, then **Scripting**, then **Environment variables**, and add:

   | Name | Value |
   |---|---|
   | `ConnectionStrings__AMFDBConnectionString` | The database connection string. Use the **Local access** server name, because the app runs inside MonsterASP.NET. |
   | `CmsAuth__Key` | A private random signing key of at least 32 characters |
   | `Cors__AllowedOrigins` | Your exact Netlify address, without a trailing slash (comma-separate several origins) |
   | `Storage__UploadsPath` | Optional. A custom folder for uploaded files |

   Release builds do not include the development key or the local connection string. The API refuses to start in production if these settings are missing or still use placeholders.
3. Under **Deploy**, enable **WebDeploy** and download the publish profile.
4. In Visual Studio, right-click `CmsWebsiteBuilder.Api`, choose **Publish**, import the profile, and publish the **Release** configuration.
5. Under **HTTPS**, turn on the free certificate. The Netlify site uses `https`, so the API must also use `https`.
6. Restart the website, then open `https://<name>.runasp.net/health`. A healthy API returns `{"status":"ok"}`.

The publish profile contains login details. Do not commit it. `.gitignore` excludes `**/Properties/PublishProfiles/`.

### 3. Frontend (Netlify)

1. Create a Netlify site from this repository with:
   - **Base directory:** `Frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
2. Add the environment variable `VITE_API_URL` with your API address, for example `https://<name>.runasp.net`, without a trailing slash.
3. Trigger a new deploy with **Clear cache and deploy site**. Vite reads `VITE_API_URL` at build time, so a new deploy is needed after changing it.

`Frontend/netlify.toml` already sets the build command, the publish directory, Node.js 22, and the fallback that makes deep links such as `/s/my-site` work after a refresh.

### Free plan limits

- Hosting is free, so the first request after a quiet period can be slow.
- The free database has 1 GB of storage and no automatic backups. Take a `.bak` backup from the control panel when needed.
- Uploaded files use the website's disk space.

## API endpoints

- `POST /api/cms-auth/register` and `POST /api/cms-auth/login` (public, rate-limited)
- `GET /health` (public)
- `/api/websites` (authenticated CMS endpoints)
- `GET /api/websites/{id}/public` and `GET /api/websites/by-domain/{address}` (public)
- `POST /api/websites/{websiteId}/form-submissions` (public)
- `GET /api/websites/{websiteId}/form-submissions` and `DELETE /api/websites/{websiteId}/form-submissions/{id}` (owner only)
- `GET /api/media?page=1&pageSize=100`, `POST /api/media` (multipart field `file`) and `DELETE /api/media/{id}` (authenticated, owner only)
- `GET /api/section-templates`, `POST /api/section-templates` and `DELETE /api/section-templates/{id}` (authenticated, owner only)

## Project layout

| Project | Role |
|---|---|
| `CmsWebsiteBuilder.Api` | Controllers, JWT setup, `Program.cs` and local configuration |
| `CmsWebsiteBuilder.Application` | Services, DTOs and interfaces |
| `CmsWebsiteBuilder.Domain` | Entities |
| `CmsWebsiteBuilder.Infrastructure` | EF Core context, migrations, repositories, password hashing and user context |
| `Frontend/src/Landing` | Landing, sign up and log in pages |
| `Frontend/src/Portals/CMS` | The website builder (editor, canvas, templates, uploads, My Websites) |

## Security notes

- Passwords are hashed. Login tokens are signed with `CmsAuth__Key`.
- Every media file, template and form submission list is limited to its owner.
- Never commit passwords, signing keys, connection strings or publish profiles.
- Uploaded files are public by link (`/uploads/...`), because published sites need them. Do not upload private files.