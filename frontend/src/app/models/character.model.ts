export interface Character {
  id: number;
  name: string;
  game: string;
  role: string;
}

export interface CreateCharacterRequest {
  name: string;
  game: string;
  role: string;
}

export interface UpdateCharacterRequest {
  name: string;
  game: string;
  role: string;
}

export interface CharacterFilterState {
  searchTerm: string;
  selectedGame: string;
  selectedRole: string;
}
