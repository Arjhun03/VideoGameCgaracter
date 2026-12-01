import { Routes } from '@angular/router';
import { CharacterDetailComponent } from './components/character-detail/character-detail';
import { CharacterFormComponent } from './components/character-form/character-form';
import { CharacterListComponent } from './components/character-list/character-list';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'characters' },
  { path: 'characters', component: CharacterListComponent, title: 'Character Roster — Character Codex' },
  { path: 'characters/new', component: CharacterFormComponent, title: 'New Character — Character Codex' },
  { path: 'characters/:id', component: CharacterDetailComponent, title: 'Character Profile — Character Codex' },
  { path: 'characters/:id/edit', component: CharacterFormComponent, title: 'Edit Character — Character Codex' },
  { path: '**', redirectTo: 'characters' }
];
