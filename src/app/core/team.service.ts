import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Member, User } from './models';

@Injectable({ providedIn: 'root' })
export class TeamService {
  members: Member[] = [
    { user: { id: 1, fullName: 'Amine Berrada', email: 'amine@example.com' }, role: 'OWNER' },
    { user: { id: 2, fullName: 'Sara Lahlou', email: 'sara@example.com' }, role: 'MEMBER' },
    { user: { id: 3, fullName: 'Youssef Kabbaj', email: 'youssef@example.com' }, role: 'MEMBER' }
  ];

  // simule les comptes existants dans la base
  private knownUsers: User[] = [
    ...this.members.map(m => m.user),
    { id: 4, fullName: 'Nadia Alaoui', email: 'nadia@example.com' },
    { id: 5, fullName: 'Omar Tazi', email: 'omar@example.com' }
  ];

  // plus tard : GET /api/projects/{id}/members
  list(projectId: number): Observable<Member[]> {
    return of([...this.members]);
  }

  // plus tard : POST /api/projects/{id}/members  { email }
  add(projectId: number, email: string): Observable<Member> {
    const user = this.knownUsers.find(u => u.email === email.toLowerCase());
    if (!user) {
      return throwError(() => new Error('Aucun compte ne correspond à cet email.'));
    }
    if (this.members.some(m => m.user.id === user.id)) {
      return throwError(() => new Error('Cette personne est déjà membre du projet.'));
    }
    const member: Member = { user, role: 'MEMBER' };
    this.members.push(member);
    return of(member);
  }

  // plus tard : DELETE /api/projects/{id}/members/{userId}
  remove(projectId: number, userId: number): Observable<void> {
    const member = this.members.find(m => m.user.id === userId);
    if (member?.role === 'OWNER') {
      return throwError(() => new Error('Le propriétaire ne peut pas être retiré.'));
    }
    this.members = this.members.filter(m => m.user.id !== userId);
    return of(undefined);
  }
}