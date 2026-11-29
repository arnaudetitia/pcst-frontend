import { Component, computed, Input, OnInit, signal } from '@angular/core';
import { Question } from '../../../models/question.model';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { ChampLabel } from '../../../shared/champ/champ-label/champ-label';
import { ChampButton } from '../../../shared/champ/champ-button/champ-button';
import { EquipeStore } from '../../../stores/equipe.store';
import { tap } from 'rxjs';
import { PartieOrchestrator } from '../../../orchestrators/partie.orchestrator';

@Component({
  selector: 'choix-questions',
  imports: [MatGridListModule, MatGridTile, ChampLabel, ChampButton],
  templateUrl: './choix-questions.component.html',
  styleUrl: './choix-questions.component.scss',
})
export class ChoixQuestionsComponent implements OnInit {
  @Input() questions: Question[] = [];
  equipeEnJeu = signal<string>('');

  message = computed(() => {
    return "L'equipe " + this.equipeEnJeu() + ' choisit sa question';
  });

  constructor(
    private partieOrchestrator: PartieOrchestrator,
    private equipeStore: EquipeStore,
  ) {}

  ngOnInit() {
    this.equipeStore.equipeEnJeu$
      .pipe(
        tap((equipe) => {
          this.equipeEnJeu.set(equipe);
        }),
      )
      .subscribe();
  }

  selectionnerQuestion(question: Question) {
    this.partieOrchestrator.passerEtatSuivant();
  }
}
