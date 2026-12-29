using System.Globalization;
using Microsoft.Extensions.FileProviders;
using NavalniyCraft.Api;
using NavalniyCraft.Models;

var builder = WebApplication.CreateBuilder(args);

var ru = new CultureInfo("ru-RU");
CultureInfo.DefaultThreadCurrentCulture = ru;
CultureInfo.DefaultThreadCurrentUICulture = ru;

builder.Services.Configure<ServerOptions>(builder.Configuration.GetSection(ServerOptions.SectionName));

// Публичный API без cookie и пользовательских данных: его можно вызывать
// и со статической версии сайта (например, с GitHub Pages).
builder.Services.AddCors(options =>
{
    options.AddPolicy("api", policy => policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

// Единый одностраничник лежит в docs/: его же раздаёт C#-сервер и статический хостинг.
var docsRoot = Path.Combine(app.Environment.ContentRootPath, "docs");
if (!Directory.Exists(docsRoot))
{
    docsRoot = Path.Combine(AppContext.BaseDirectory, "docs");
}

var docsIndex = Path.Combine(docsRoot, "index.html");
if (!File.Exists(docsIndex))
{
    throw new FileNotFoundException("Не найден docs/index.html. Проверьте, что папка docs лежит рядом с проектом.", docsIndex);
}

var isDevelopment = app.Environment.IsDevelopment();
var docsFiles = new PhysicalFileProvider(docsRoot);

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = docsFiles,
    OnPrepareResponse = context =>
    {
        var headers = context.Context.Response.Headers;

        if (isDevelopment)
        {
            headers.CacheControl = "no-cache";
        }
        else if (context.File.Name.EndsWith(".woff2", StringComparison.OrdinalIgnoreCase))
        {
            headers.CacheControl = "public,max-age=31536000,immutable";
        }
        else
        {
            headers.CacheControl = "public,max-age=3600";
        }
    }
});

app.UseRouting();
app.UseCors();

app.MapServerApi();

app.MapGet("/", (HttpContext context) =>
{
    context.Response.Headers.CacheControl = "no-cache";
    return Results.File(docsIndex, "text/html; charset=utf-8");
});

app.Run();
