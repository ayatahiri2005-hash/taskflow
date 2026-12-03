import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Member, Role } from '../../core/models';
import { TeamService } from '../../core/team.service';
import { AuthService } from '../../core/auth.service' ;

@Component({
  selector: 'app-team',
  imports: [FormsModule],
  templateUrl: './team.html',
  styleUrl: './team.scss'
})
export class Team implements OnInit {
  private service = inject(TeamService);
  private route = inject(ActivatedRoute);

  projectId = Number(this.route.snapshot.paramMap.get('id'));
  members: Member[] = [];
  email = '';
  error = '';
    private auth = inject(AuthService);

  get isOwner(): boolean {
    const me = this.auth.currentUser();
    return this.members.some(m => m.user.id === me?.id && m.role === 'OWNER');
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.list(this.projectId).subscribe(m => (this.members = m));
  }

  add() {
    const email = this.email.trim();
    if (!email) return;

    this.service.add(this.projectId, email).subscribe({
      next: () => {
        this.email = '';
        this.error = '';
        this.load();
      },
      error: (e: Error) => (this.error = e.message)
    });
  }

  remove(m: Member) {
    if (!confirm(`Retirer ${m.user.fullName} du projet ?`)) return;

    this.service.remove(this.projectId, m.user.id).subscribe({
      next: () => {
        this.error = '';
        this.load();
      },
      error: (e: Error) => (this.error = e.message)
    });
  }

  roleLabel(role: Role): string {
    return role === 'OWNER' ? 'Propriétaire' : 'Membre';
  }

  initials(fullName: string): string {
    return fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }
}