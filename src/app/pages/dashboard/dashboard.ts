import { Component } from '@angular/core';

interface Stat {
  label: string;
  value: number;
  color: string;
}

interface Bar {
  label: string;
  value: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  stats: Stat[] = [
    { label: 'Tâches totales', value: 24, color: 'var(--text)' },
    { label: 'Terminées', value: 9, color: '#166534' },
    { label: 'En cours', value: 6, color: '#4338CA' },
    { label: 'En retard', value: 3, color: '#B42318' }
  ];

  byStatus: Bar[] = [
    { label: 'À faire', value: 5 },
    { label: 'En cours', value: 6 },
    { label: 'En revue', value: 4 },
    { label: 'Terminé', value: 9 }
  ];

  byMember: Bar[] = [
    { label: 'Amine Berrada', value: 9 },
    { label: 'Sara Lahlou', value: 8 },
    { label: 'Youssef Kabbaj', value: 7 }
  ];

  private maxStatus = Math.max(...this.byStatus.map(b => b.value));
  private maxMember = Math.max(...this.byMember.map(b => b.value));

  statusHeight(value: number): number {
    return Math.round((value / this.maxStatus) * 100);
  }

  memberWidth(value: number): number {
    return Math.round((value / this.maxMember) * 100);
  }
}