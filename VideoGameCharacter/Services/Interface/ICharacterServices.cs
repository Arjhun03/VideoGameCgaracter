using VideoGameCharacter.Dtos;

namespace VideoGameCharacter.Services.Interface;

public interface ICharacterServices
{
    Task<List<CharacterResponseDto>> GetAllCharactersAsync();
    Task<CharacterResponseDto?> GetCharacterByIdAsync(int id);
    Task<CharacterResponseDto> AddCharacterAsync(CreateCharacterDto character);
    Task<bool> UpdateCharacterAsync(int id, UpdateCharacterDto character);
    Task<bool> DeleteCharacterAsync(int id);
}
