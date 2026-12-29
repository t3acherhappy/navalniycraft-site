using Microsoft.Extensions.Options;
using NavalniyCraft.Models;

namespace NavalniyCraft.Api;

/// <summary>
/// Небольшой публичный JSON API. Заявок и личных данных здесь нет:
/// сайт только показывает информацию о сервере, а заявки живут в Discord.
/// </summary>
public static class ServerEndpoints
{
    public static IEndpointRouteBuilder MapServerApi(this IEndpointRouteBuilder endpoints)
    {
        var api = endpoints.MapGroup("/api").RequireCors("api");

        api.MapGet("/health", () => Results.Ok(new
        {
            ok = true,
            service = "navalniycraft"
        }));

        api.MapGet("/server", (IOptions<ServerOptions> options) =>
        {
            var server = options.Value;

            return Results.Ok(new ServerInfoResponse(
                Name: server.Name,
                Ip: server.Ip,
                Port: server.Port,
                Address: server.Address,
                Version: server.Version,
                Edition: server.Edition,
                ModsCount: server.ModsCount,
                ModsLabel: server.ModsLabel,
                Modpack: server.Modpack,
                Modes: server.Modes,
                StatusLabel: server.StatusLabel,
                LaunchNote: server.LaunchNote,
                DevelopmentProgress: server.DevelopmentProgress,
                ProgressPercent: server.ProgressPercent,
                DiscordUrl: server.DiscordUrl));
        });

        return endpoints;
    }
}

public sealed record ServerInfoResponse(
    string Name,
    string Ip,
    int Port,
    string Address,
    string Version,
    string Edition,
    int ModsCount,
    string ModsLabel,
    string Modpack,
    string Modes,
    string StatusLabel,
    string LaunchNote,
    int DevelopmentProgress,
    int ProgressPercent,
    string DiscordUrl);
