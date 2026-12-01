import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CharacterService } from './character.service';
import { Character } from '../models/character.model';

describe('CharacterService', () => {
  let service: CharacterService;
  let httpMock: HttpTestingController;

  const mockCharacters: Character[] = [
    { id: 1, name: 'Geralt of Rivia', game: 'The Witcher 3', role: 'Witcher' },
    { id: 2, name: 'Aloy', game: 'Horizon Zero Dawn', role: 'Hunter' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), CharacterService]
    });

    service = TestBed.inject(CharacterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all characters and update the signal', () => {
    let result: Character[] = [];
    service.getAllCharacters().subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne('/api/game');
    expect(req.request.method).toBe('GET');
    req.flush(mockCharacters);

    expect(result).toEqual(mockCharacters);
    expect(service.characters()).toEqual(mockCharacters);
  });

  it('should fetch a single character by id', () => {
    let result: Character | undefined;
    service.getCharacterById(1).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne('/api/game/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockCharacters[0]);

    expect(result).toEqual(mockCharacters[0]);
  });

  it('should create a character and append it to the signal', () => {
    service.characters.set([mockCharacters[0]]);
    const payload = { name: 'Aloy', game: 'Horizon Zero Dawn', role: 'Hunter' };
    let created: Character | undefined;

    service.createCharacter(payload).subscribe((data) => {
      created = data;
    });

    const req = httpMock.expectOne('/api/game');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockCharacters[1]);

    expect(created).toEqual(mockCharacters[1]);
    expect(service.characters()).toEqual(mockCharacters);
  });

  it('should update a character and reflect the change in the signal', () => {
    service.characters.set(mockCharacters);
    const payload = { name: 'Geralt', game: 'The Witcher 3: Wild Hunt', role: 'Monster Slayer' };

    service.updateCharacter(1, payload).subscribe();

    const req = httpMock.expectOne('/api/game/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(null);

    expect(service.characters()[0]).toEqual({ id: 1, ...payload });
  });

  it('should delete a character and remove it from the signal', () => {
    service.characters.set(mockCharacters);

    service.deleteCharacter(1).subscribe();

    const req = httpMock.expectOne('/api/game/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.characters()).toEqual([mockCharacters[1]]);
  });
});
