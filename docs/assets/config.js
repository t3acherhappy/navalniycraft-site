/*
 * Настройки фронтенда.
 *
 * apiBase — адрес C#-бэкенда (папка с Program.cs).
 *   Пустая строка: API ищется на том же адресе, где открыт сайт
 *   (dotnet run → http://localhost:5080).
 *   Для статической версии на GitHub Pages укажите публичный HTTPS-адрес
 *   задеплоенного сервера, например: apiBase: 'https://navalniycraft.example.ru'
 *   Без него сайт работает на значениях из HTML, а ссылки ведут на дискорд ниже.
 *
 * discordUrl — необязательная ссылка на Discord для статической версии.
 *   Если пусто, берётся из appsettings.json → Server:DiscordUrl (через API).
 *   Если API недоступен, используется ссылка, прописанная в index.html.
 */
window.NC_CONFIG = {
  apiBase: '',
  discordUrl: ''
};
