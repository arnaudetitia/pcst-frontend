import { Component, Input, OnInit, signal } from '@angular/core';
import { EquipeStore } from '../../stores/equipe.store';
import { tap } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ChampLabel } from '../champ/champ-label/champ-label';
import { CommonModule } from '@angular/common';

interface ScoreRow {
  equipe: string;
  resultatsManches: number[];
  total: number;
}

@Component({
  selector: 'scores-table',
  imports: [CommonModule, MatTableModule, ChampLabel],
  templateUrl: './scores.component.html',
  styleUrl: './scores.component.scss',
})
export class ScoresComponent implements OnInit {
  @Input() afficherVainqueur: boolean = false;

  indexMancheArray = Array.from({ length: 5 }, (_, i) => i);
  displayedColumns = [
    'nomEquipe',
    ...this.indexMancheArray.map((index) => `manche-${index + 1}`),
    'total',
  ];

  scores = signal(new MatTableDataSource<ScoreRow>([]));

  equipeGagnante: string = '';
  egalitePoints: boolean = false;

  constructor(private equipeStore: EquipeStore) {}

  ngOnInit(): void {
    this.equipeStore.resultatsManchesEquipes$
      .pipe(
        tap((resultatsManchesEquipes) => {
          let rows = Array.from(resultatsManchesEquipes).map(([equipe, resultatsManches]) => ({
            equipe,
            resultatsManches,
            total: resultatsManches.reduce((acc: number, score: number) => {
              if (score) {
                return acc + score;
              }
              return acc;
            }, 0),
          }));

          this.scores().data = rows;
          const maxTotal = Math.max(...rows.map((row) => row.total));
          const meilleurs = rows.filter((row) => row.total === maxTotal);
          this.egalitePoints = meilleurs.length > 1;

          this.equipeGagnante = [...rows].reduce((best, row) => {
            if (best.total < row.total) return best;
            return row;
          }, rows[0]).equipe;
        }),
      )
      .subscribe();
  }
}
