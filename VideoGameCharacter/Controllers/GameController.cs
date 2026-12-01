using Microsoft.AspNetCore.Mvc;
using VideoGameCharacter.Dtos;
using VideoGameCharacter.Models;
using VideoGameCharacter.Services.Interface;

namespace VideoGameCharacter.Controllers;

[Route("api/[controller]")
][ApiController]
public class GameController : ControllerBase
{
    private readonly ICharacterServices _characterServices; 

    public GameController(ICharacterServices characterServices)
    {
        _characterServices = characterServices;
    }

    // GET /api/game
    [HttpGet]
    public async Task<ActionResult<List<CharacterResponseDto>>> GetAllCharacters()
        => Ok(await _characterServices.GetAllCharactersAsync());

    // Route: GET /api/game/{id}
    [HttpGet("{id:int}", Name = nameof(GetCharacterById))]
    public async Task<ActionResult<Character>> GetCharacterById(int id)
    {
        var character = await _characterServices.GetCharacterByIdAsync(id);
        return character is null ? NotFound() : Ok(character);
    }

    // Route: POST /api/game.
    [HttpPost(Name = nameof(CreateCharacter))]
    public async Task<ActionResult<Character>> CreateCharacter(Character character)
    {
        var createdCharacter = await _characterServices.AddCharacterAsync(character);
        return CreatedAtAction(nameof(GetCharacterById), new { id = createdCharacter.Id }, createdCharacter);
    }

    // Route: PUT /api/game/{id}.
    [HttpPut("{id:int}", Name = nameof(UpdateCharacter))]
    public async Task<IActionResult> UpdateCharacter(int id, Character character)
    {
        var updated = await _characterServices.UpdateCharacterAsync(id, character);
        return updated ? NoContent() : NotFound();
    }

    // Route: DELETE /api/game/{id}.
    [HttpDelete("{id:int}", Name = nameof(DeleteCharacter))]
    public async Task<IActionResult> DeleteCharacter(int id)
    {
        var deleted = await _characterServices.DeleteCharacterAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
