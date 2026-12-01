using Microsoft.EntityFrameworkCore;
using VideoGameCharacter.Data;
using VideoGameCharacter.Dtos;
using VideoGameCharacter.Models;
using VideoGameCharacter.Services.Interface;

namespace VideoGameCharacter.Services;

public class CharacterServices(AppDbContext context) : ICharacterServices
{

    public async Task<List<CharacterResponseDto>> GetAllCharactersAsync()
        => await context.Characters
            .Select(c => new CharacterResponseDto
            {
                Id = c.Id,
                Name = c.Name ?? string.Empty,
                Game = c.Game ?? string.Empty,
                Role = c.Role ?? string.Empty
            })
            .ToListAsync();
 
    public async Task<CharacterResponseDto?> GetCharacterByIdAsync(int id)
        => await context.Characters
            .Where(c => c.Id == id)
            .Select(c => new CharacterResponseDto
            {
                Id = c.Id,
                Name = c.Name ?? string.Empty,
                Game = c.Game ?? string.Empty,
                Role = c.Role ?? string.Empty
            })
            .FirstOrDefaultAsync();

    public async Task<CharacterResponseDto> AddCharacterAsync(Character character)
    {
        character.Id = 0;
        await context.Characters.AddAsync(character);
        await context.SaveChangesAsync();
        return new CharacterResponseDto
        {
            Id = character.Id,
            Name = character.Name ?? string.Empty,
            Game = character.Game ?? string.Empty,
            Role = character.Role ?? string.Empty
        };
    }

    public async Task<bool> UpdateCharacterAsync(int id, Character character)
    {
        var existingCharacter = await context.Characters.FindAsync(id);
        if (existingCharacter is null)
            return false;

        existingCharacter.Name = character.Name;
        existingCharacter.Game = character.Game;
        existingCharacter.Role = character.Role;
        await context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteCharacterAsync(int id)
    {
        var character = await context.Characters.FindAsync(id);
        if (character is null)
            return false;

        context.Characters.Remove(character);
        await context.SaveChangesAsync();
        return true;
    }
}
