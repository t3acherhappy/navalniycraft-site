namespace NavalniyCraft.Models;

/// <summary>
/// Публичные данные сервера. Меняются в appsettings.json → раздел Server
/// и отдаются фронтенду через GET /api/server.
/// </summary>
public sealed class ServerOptions
{
    public const string SectionName = "Server";

    public string Name { get; set; } = "NavalniyCraft";
    public string Ip { get; set; } = "play.navalniycraft.ru";
    public int Port { get; set; } = 25565;
    public string Version { get; set; } = "1.21.1";
    public string Edition { get; set; } = "Java Edition";
    /// <summary>Ориентировочное число модов: часть из них кастомные, точное значение уточняется у техадмина.</summary>
    public int ModsCount { get; set; } = 120;
    public string Modpack { get; set; } = "Кастомная сборка";
    public string Modes { get; set; } = "Обычное выживание с модами";
    public string StatusLabel { get; set; } = "В разработке";
    public string LaunchNote { get; set; } = "Скоро открытие";
    public int DevelopmentProgress { get; set; } = 65;
    public string DiscordUrl { get; set; } = "https://discord.gg/7t4kYtuPXP";

    /// <summary>Адрес для входа: порт добавляется, только если он нестандартный.</summary>
    public string Address => Port is > 0 and not 25565 ? $"{Ip}:{Port}" : Ip;

    /// <summary>На сайте число модов показывается как ориентир: «≈120».</summary>
    public string ModsLabel => ModsCount > 0 ? $"≈{ModsCount}" : "≈100";

    public int ProgressPercent => Math.Clamp(DevelopmentProgress, 0, 100);
}
