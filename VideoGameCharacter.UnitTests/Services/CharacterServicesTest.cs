using Microsoft.EntityFrameworkCore;
using VideoGameCharacter.Data;
using VideoGameCharacter.Services;

namespace VideoGameCharacter.UnitTests.Services;

public class CharacterServicesTest
{
    [Fact]
    public async Task GetAllCharactersAsync_WithNoCharacters_ReturnsEmptyList()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        var characterServices = new CharacterServices(context);

        // Act
        var result = await characterServices.GetAllCharactersAsync();

        // Assert
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllCharactersAsync_WithCharacters_ReturnsMappedCharacters()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Characters.AddRange(
            new() { Id = 1, Name = "Mario", Game = "Super Mario", Role = "Hero" },
            new() { Id = 2, Name = "Link", Game = "The Legend of Zelda", Role = "Hero" });
        await context.SaveChangesAsync();
        var characterServices = new CharacterServices(context);

        // Act
        var result = await characterServices.GetAllCharactersAsync();

        // Assert
        Assert.Equal(2, result.Count);
        Assert.Contains(result, character =>
            character.Id == 1 && character.Name == "Mario" &&
            character.Game == "Super Mario" && character.Role == "Hero");
        Assert.Contains(result, character =>
            character.Id == 2 && character.Name == "Link" &&
            character.Game == "The Legend of Zelda" && character.Role == "Hero");
    }

    [Fact]
    public async Task GetAllCharactersAsync_WithNullFields_ReturnsEmptyStringsForNullFields()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Characters.Add(new() { Id = 1, Name = null, Game = null, Role = null });
        await context.SaveChangesAsync();
        var characterServices = new CharacterServices(context);

        // Act
        var result = await characterServices.GetAllCharactersAsync();

        // Assert
        var character = Assert.Single(result);
        Assert.Equal(1, character.Id);
        Assert.Equal(string.Empty, character.Name);
        Assert.Equal(string.Empty, character.Game);
        Assert.Equal(string.Empty, character.Role);
    }
}
