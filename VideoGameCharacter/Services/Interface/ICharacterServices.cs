using VideoGameCharacter.Dtos;
using VideoGameCharacter.Models;

namespace VideoGameCharacter.Services.Interface;

public interface ICharacterServices
{
    Task<List<CharacterResponseDto>> GetAllCharactersAsync();
    Task<CharacterResponseDto?> GetCharacterByIdAsync(int id);
    Task<CharacterResponseDto> AddCharacterAsync(Character character);
    Task<bool> UpdateCharacterAsync(int id, Character character);
    Task<bool> DeleteCharacterAsync(int id);
}
