import { Component, computed, Input, OnInit, signal } from '@angular/core';
import { Question } from '../../../models/question.model';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { ChampLabel } from '../../../shared/champ/champ-label/champ-label';
import { ChampButton } from '../../../shared/champ/champ-button/champ-button';
import { EquipeStore } from '../../../stores/equipe.store';
import { combineLatest, tap } from 'rxjs';
import { PartieOrchestrator } from '../../../orchestrators/partie.orchestrator';
import { QuestionStore } from '../../../stores/question.store';
import { QuestionOrchestrator } from '../../../orchestrators/question.orchestrator';

@Component({
  selector: 'choix-questions',
  imports: [MatGridListModule, MatGridTile, ChampLabel, ChampButton],
  templateUrl: './choix-questions.component.html',
  styleUrl: './choix-questions.component.scss',
})
export class ChoixQuestionsComponent implements OnInit {
  @Input() questions: Question[] = [];
  equipeEnJeu = signal<string>('');

  etatQuestionsJouees = signal<Map<number, boolean>>(new Map());

  message = computed(() => {
    return "L'equipe " + this.equipeEnJeu() + ' choisit sa question';
  });

  constructor(
    private partieOrchestrator: PartieOrchestrator,
    private equipeStore: EquipeStore,
    private questionStore: QuestionStore,
    private questionOrchestrator: QuestionOrchestrator,
  ) {}

  ngOnInit() {
    combineLatest([this.equipeStore.equipeEnJeu$, this.questionStore.etatQuestionJouee$])
      .pipe(
        tap(([equipe, etatQuestions]) => {
          this.equipeEnJeu.set(equipe);
          this.etatQuestionsJouees.set(etatQuestions);
        }),
      )
      .subscribe();
  }

  selectionnerQuestion(question: Question, indexQuestion: number) {
    this.questionStore.setQuestionJouee(question, indexQuestion);
    this.partieOrchestrator.passerEtatSuivant();
  }
}
