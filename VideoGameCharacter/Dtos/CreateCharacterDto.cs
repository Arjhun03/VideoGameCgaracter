using System.ComponentModel.DataAnnotations;

namespace VideoGameCharacter.Dtos;

public class CreateCharacterDto
{
    [Required, StringLength(100, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 1)]
    public string Game { get; set; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 1)]
    public string Role { get; set; } = string.Empty;
}
