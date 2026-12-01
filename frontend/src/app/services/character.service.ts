import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import {
  Character,
  CreateCharacterRequest,
  UpdateCharacterRequest
} from '../models/character.model';

@Injectable({
  providedIn: 'root'
})
export class CharacterService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/game';

  readonly characters = signal<Character[]>([]);

  getAllCharacters(): Observable<Character[]> {
    return this.http.get<Character[]>(this.apiUrl).pipe(
      tap((list) => this.characters.set(list))
    );
  }

  getCharacterById(id: number): Observable<Character> {
    return this.http.get<Character>(`${this.apiUrl}/${id}`);
  }

  createCharacter(payload: CreateCharacterRequest): Observable<Character> {
    return this.http.post<Character>(this.apiUrl, payload).pipe(
      tap((created) => {
        this.characters.update((list) => [...list, created]);
      })
    );
  }

  updateCharacter(id: number, payload: UpdateCharacterRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, payload).pipe(
      tap(() => {
        this.characters.update((list) =>
          list.map((item) => (item.id === id ? { id, ...payload } : item))
        );
      })
    );
  }

  deleteCharacter(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.characters.update((list) => list.filter((item) => item.id !== id));
      })
    );
  }
}
