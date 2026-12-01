using VideoGameCharacter.Models;
using VideoGameCharacter.Services.Interface;

namespace VideoGameCharacter.Services;

public class CharacterServices : ICharacterServices
{
    private static readonly List<Character> Characters =
    [
        new() { Id = 1, Name = "Mario", Game = "Super Mario Bros.", Role = "Hero" },
        new() { Id = 2, Name = "Link", Game = "The Legend of Zelda", Role = "Hero" },
        new() { Id = 3, Name = "Bowser", Game = "Super Mario Bros.", Role = "Villain" }
    ];

    public async Task<List<Character>> GetAllCharactersAsync()
        => await Task.FromResult(Characters.ToList());
 
    public async Task<Character?> GetCharacterByIdAsync(int id) =>
        await Task.FromResult(Characters.FirstOrDefault(character => character.Id == id));

    public async Task<Character> AddCharacterAsync( Character character)
    {
        character.Id = Characters.Count == 0 ? 1 : Characters.Max(item => item.Id) + 1;
        Characters.Add(character);
        return await Task.FromResult(character);
    }

    public async Task<bool> UpdateCharacterAsync(int id, Character character)
    {
        var existingCharacter = Characters.FirstOrDefault(item => item.Id == id);
        if (existingCharacter is null)
            return await Task.FromResult(false);

        existingCharacter.Name = character.Name;
        existingCharacter.Game = character.Game;
        existingCharacter.Role = character.Role;
        return await Task.FromResult(true);
    }

    public async Task<bool> DeleteCharacterAsync(int id)
    {
        var character = Characters.FirstOrDefault(item => item.Id == id);
        return await Task.FromResult(character is not null && Characters.Remove(character));
    }
}
