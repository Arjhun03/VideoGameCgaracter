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

    public async Task<CharacterResponseDto> AddCharacterAsync(CreateCharacterDto character)
    {
        var entity = new Character
        {
            Name = character.Name.Trim(),
            Game = character.Game.Trim(),
            Role = character.Role.Trim()
        };
        await context.Characters.AddAsync(entity);
        await context.SaveChangesAsync();
        return new CharacterResponseDto
        {
            Id = entity.Id,
            Name = entity.Name ?? string.Empty,
            Game = entity.Game ?? string.Empty,
            Role = entity.Role ?? string.Empty
        };
    }

    public async Task<bool> UpdateCharacterAsync(int id, UpdateCharacterDto character)
    {
        var existingCharacter = await context.Characters.FindAsync(id);
        if (existingCharacter is null)
            return false;

        existingCharacter.Name = character.Name.Trim();
        existingCharacter.Game = character.Game.Trim();
        existingCharacter.Role = character.Role.Trim();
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
