import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component,OnInit ,inject } from '@angular/core';
import { TeamService } from '../../core/team.service';
import {
  CdkDragDrop, CdkDrag, CdkDropList, CdkDropListGroup,
  moveItemInArray, transferArrayItem
} from '@angular/cdk/drag-drop';
import { Priority, Task, TaskStatus } from '../../core/models';

import { ActivatedRoute } from '@angular/router';
interface Column {
  status: TaskStatus;
  title: string;
  tasks: Task[];
}

@Component({
  selector: 'app-board',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, DatePipe,FormsModule],
  templateUrl: './board.html',
  styleUrl: './board.scss'
})
export class Board implements OnInit  {
  private amine = { id: 1, fullName: 'Amine Berrada' };
  private sara = { id: 2, fullName: 'Sara Lahlou' };
  private youssef = { id: 3, fullName: 'Youssef Kabbaj' };
  private team = inject(TeamService);
    private route = inject(ActivatedRoute);

  ngOnInit() {
    this.team
      .list(Number(this.route.snapshot.paramMap.get('id')))
      .subscribe({ error: () => {} });
  }

get members() {
  return this.team.members.map(m => m.user);
}

  showForm = false;
  nextId = 10;
  form = this.emptyForm();

  private emptyForm() {
    return {
      title: '',
      priority: 'MEDIUM' as Priority,
      status: 'TODO' as TaskStatus,
      assigneeId: 1,
      dueDate: ''
    };
  }

    editingTask: Task | null = null;

  openForm() {
    this.editingTask = null;
    this.form = this.emptyForm();
    this.showForm = true;
  }

  openEdit(task: Task) {
    this.editingTask = task;
    this.form = {
      title: task.title,
      priority: task.priority,
      status: task.status,
      assigneeId: task.assignee?.id ?? 1,
      dueDate: task.dueDate ?? ''
    };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.editingTask = null;
  }

  save() {
    if (!this.form.title.trim()) return;

    if (this.editingTask) {
      this.update(this.editingTask);
    } else {
      this.create();
    }
    this.closeForm();
  }

  private create() {
    const column = this.columns.find(c => c.status === this.form.status)!;
    column.tasks.push({
      id: this.nextId++,
      title: this.form.title.trim(),
      status: this.form.status,
      priority: this.form.priority,
      assignee: this.members.find(m => m.id === +this.form.assigneeId),
      dueDate: this.form.dueDate || undefined
    });
    // plus tard : appel API (POST)
  }

  private update(task: Task) {
    const oldStatus = task.status;

    task.title = this.form.title.trim();
    task.priority = this.form.priority;
    task.assignee = this.members.find(m => m.id === +this.form.assigneeId);
    task.dueDate = this.form.dueDate || undefined;

    // si la colonne a changé, on déplace la carte
    if (this.form.status !== oldStatus) {
      const from = this.columns.find(c => c.status === oldStatus)!;
      const to = this.columns.find(c => c.status === this.form.status)!;
      from.tasks.splice(from.tasks.indexOf(task), 1);
      task.status = this.form.status;
      to.tasks.push(task);
    }
    // plus tard : appel API (PUT) pour enregistrer les modifications
  }
  columns: Column[] = [
    {
      status: 'TODO', title: 'À faire', tasks: [
        { id: 1, title: 'Maquette de la page d’accueil', status: 'TODO', priority: 'HIGH', assignee: this.amine, dueDate: '2026-11-28' },
        { id: 2, title: 'Rédiger les tests d’API', status: 'TODO', priority: 'MEDIUM', assignee: this.sara, dueDate: '2026-11-29' },
        { id: 3, title: 'Configurer l’intégration continue', status: 'TODO', priority: 'LOW', assignee: this.youssef, dueDate: '2026-11-30' }
      ]
    },
    {
      status: 'IN_PROGRESS', title: 'En cours', tasks: [
        { id: 4, title: 'Authentification JWT', status: 'IN_PROGRESS', priority: 'HIGH', assignee: this.sara, dueDate: '2026-11-27' },
        { id: 5, title: 'Composant Kanban', status: 'IN_PROGRESS', priority: 'HIGH', assignee: this.amine, dueDate: '2026-11-28' }
      ]
    },
    {
      status: 'IN_REVIEW', title: 'En revue', tasks: [
        { id: 6, title: 'Page de connexion', status: 'IN_REVIEW', priority: 'MEDIUM', assignee: this.amine, dueDate: '2026-11-26' },
        { id: 7, title: 'Modèle de données', status: 'IN_REVIEW', priority: 'LOW', assignee: this.sara, dueDate: '2026-11-26' }
      ]
    },
    {
      status: 'DONE', title: 'Terminé', tasks: [
        { id: 8, title: 'Initialiser le dépôt Git', status: 'DONE', priority: 'LOW', assignee: this.youssef, dueDate: '2026-11-24' },
        { id: 9, title: 'Spécifications fonctionnelles', status: 'DONE', priority: 'MEDIUM', assignee: this.sara, dueDate: '2026-11-25' }
      ]
    }
  ];

  drop(event: CdkDragDrop<Task[]>, column: Column) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
    const task = event.container.data[event.currentIndex];
    task.status = column.status;
    // plus tard : appel API (PATCH) pour enregistrer le nouveau statut
  }

  priorityLabel(p: Priority): string {
    return { HIGH: 'Haute', MEDIUM: 'Moyenne', LOW: 'Basse' }[p];
  }

  initials(fullName: string): string {
    return fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }
}