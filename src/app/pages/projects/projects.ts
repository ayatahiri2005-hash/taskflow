import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface ProjectCard {
  id: number;
  name: string;
  description: string;
  done: number;
  total: number;
}

@Component({
  selector: 'app-projects',
  imports: [RouterLink],
  templateUrl: './projects.html',
  styleUrl: './projects.scss'
})
export class Projects {
  projects: ProjectCard[] = [
    { id: 1, name: 'Projet Alpha', description: 'Plateforme de gestion de projets collaborative.', done: 9, total: 24 },
    { id: 2, name: 'Application mobile', description: 'Version mobile pour suivre les tâches.', done: 2, total: 8 },
    { id: 3, name: 'Site vitrine', description: 'Page de présentation du produit.', done: 18, total: 20 }
  ];

  progress(p: ProjectCard): number {
    return Math.round((p.done / p.total) * 100);
  }
}