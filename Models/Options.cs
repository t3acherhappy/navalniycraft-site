namespace NavalniyCraft.Models;

/// <summary>
/// Публичные данные сервера. Меняются в appsettings.json → раздел Server
/// и отдаются фронтенду через GET /api/server.
/// </summary>
public sealed class ServerOptions
{
    public const string SectionName = "Server";

    public string Name { get; set; } = "NAVALNYCRAFT";
    /// <summary>IP появится после открытия; пока пусто — на сайте не публикуется.</summary>
    public string Ip { get; set; } = "";
    public int Port { get; set; } = 25565;
    public string Version { get; set; } = "1.21.1";
    public string Edition { get; set; } = "Java Edition";
    /// <summary>Точное число модов пока неизвестно, поэтому на сайте не выводится.</summary>
    public int ModsCount { get; set; } = 0;
    public string Modpack { get; set; } = "Кастомная сборка";
    public string Modes { get; set; } = "Обычное выживание с модами";
    public string StatusLabel { get; set; } = "В разработке";
    public string LaunchNote { get; set; } = "Скоро открытие";
    public int DevelopmentProgress { get; set; } = 65;
    public string DiscordUrl { get; set; } = "https://discord.gg/7t4kYtuPXP";

    /// <summary>Адрес для входа: порт добавляется, только если он нестандартный.</summary>
    public string Address => Port is > 0 and not 25565 ? $"{Ip}:{Port}" : Ip;

    /// <summary>Число модов на сайте не показывается; поле оставлено для API на будущее.</summary>
    public string ModsLabel => ModsCount > 0 ? $"≈{ModsCount}" : "";

    public int ProgressPercent => Math.Clamp(DevelopmentProgress, 0, 100);
}
