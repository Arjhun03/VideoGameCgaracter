using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using VideoGameCharacter.Data;
using VideoGameCharacter.Dtos;

namespace VideoGameCharacter.Tests;

public sealed class CharacterApiTests : IClassFixture<CharacterApiFactory>
{
    private readonly HttpClient _client;

    public CharacterApiTests(CharacterApiFactory factory) => _client = factory.CreateClient();

    [Fact]
    public async Task GetCharacters_WhenEmpty_ReturnsEmptyList()
    {
        var response = await _client.GetAsync("/api/game");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(await response.Content.ReadFromJsonAsync<List<CharacterResponseDto>>());
    }

    [Fact]
    public async Task CharacterCrud_UsesSqliteAndReturnsExpectedStatuses()
    {
        var create = await _client.PostAsJsonAsync("/api/game", new CreateCharacterDto
        {
            Name = "Lara Croft", Game = "Tomb Raider", Role = "Protagonist"
        });

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<CharacterResponseDto>();
        Assert.NotNull(created);
        Assert.True(created.Id > 0);
        Assert.Equal("Lara Croft", created.Name);

        var get = await _client.GetAsync($"/api/game/{created.Id}");
        Assert.Equal(HttpStatusCode.OK, get.StatusCode);

        var update = await _client.PutAsJsonAsync($"/api/game/{created.Id}", new UpdateCharacterDto
        {
            Name = "Lara Croft", Game = "Tomb Raider II", Role = "Adventurer"
        });
        Assert.Equal(HttpStatusCode.NoContent, update.StatusCode);

        var updated = await _client.GetFromJsonAsync<CharacterResponseDto>($"/api/game/{created.Id}");
        Assert.NotNull(updated);
        Assert.Equal("Tomb Raider II", updated.Game);
        Assert.Equal("Adventurer", updated.Role);

        var delete = await _client.DeleteAsync($"/api/game/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, delete.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.GetAsync($"/api/game/{created.Id}")).StatusCode);
    }

    [Fact]
    public async Task MissingCharacter_ReturnsNotFoundForGetUpdateAndDelete()
    {
        Assert.Equal(HttpStatusCode.NotFound, (await _client.GetAsync("/api/game/999")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.PutAsJsonAsync("/api/game/999", new UpdateCharacterDto
        {
            Name = "Nobody", Game = "Unknown", Role = "None"
        })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.DeleteAsync("/api/game/999")).StatusCode);
    }

    [Fact]
    public async Task CreateCharacter_WithInvalidModel_ReturnsBadRequest()
    {
        var response = await _client.PostAsJsonAsync("/api/game", new { Name = "", Game = "Game", Role = "Role" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}

public sealed class CharacterApiFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        _connection.Open();
        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<DbContextOptions<AppDbContext>>();
            services.RemoveAll<AppDbContext>();
            services.AddDbContext<AppDbContext>(options => options.UseSqlite(_connection));
        });
    }

    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);
        using var scope = host.Services.CreateScope();
        scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.EnsureCreated();
        return host;
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing) _connection.Dispose();
    }
}
