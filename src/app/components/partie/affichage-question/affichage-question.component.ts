import { Component, computed, HostListener, OnInit, signal } from '@angular/core';
import { QuestionStore } from '../../../stores/question.store';
import { tap } from 'rxjs';
import { Question } from '../../../models/question.model';
import { ChampLabel } from '../../../shared/champ/champ-label/champ-label';
import { ChampReponse } from './champ-reponse/champ-reponse';
import { CodeTouches } from '../../../models/code-touches.enum';
import { PartieOrchestrator } from '../../../orchestrators/partie.orchestrator';
import { QuestionOrchestrator } from '../../../orchestrators/question.orchestrator';
import { EtatQuestion } from '../../../models/enums/etat-question.enum';
import { EquipeStore } from '../../../stores/equipe.store';

@Component({
  selector: 'affichage-question',
  imports: [ChampLabel, ChampReponse],
  templateUrl: './affichage-question.component.html',
  styleUrl: './affichage-question.component.scss',
})
export class AffichageQuestionComponent implements OnInit {
  currentEtatQuestion = signal<EtatQuestion>(EtatQuestion.CHOIX_REPONSE);

  currentQuestion = signal<Question>({} as Question);

  reversedReponses = computed(() => {
    return [...this.currentQuestion().reponses].reverse();
  });

  indexMaxReponseRevelee = signal<number>(0);

  derniereReponseRevele = computed(() => {
    return this.currentQuestion().reponses[this.indexMaxReponseRevelee() - 1];
  });

  indexMaxVerifie = signal<number>(0);

  reponseAVerifier = computed(() => {
    return this.currentQuestion().reponses[this.indexMaxVerifie() - 1];
  });

  indexReponseSelected = signal<number | null>(null);

  reponseDonnee = computed(() => {
    return this.currentQuestion().reponses[(this.indexReponseSelected() || 0) - 1];
  });

  indexShowQuestionPerdue = signal<number>(-1);
  indexShowQuestionExact = signal<number>(0);
  indexShowQuestionNonExact = signal<number>(0);

  scoreQuestion = signal<number>(0);

  constructor(
    private partieOrchestrator: PartieOrchestrator,
    private questionStore: QuestionStore,
    private questionOrchestrator: QuestionOrchestrator,
    private equipeStore: EquipeStore,
  ) {}

  ngOnInit() {
    this.questionStore.questionChoisie$
      .pipe(
        tap((question) => {
          this.currentQuestion.set(question);
          this.indexMaxReponseRevelee.set(0);
          this.indexMaxVerifie.set(0);
          this.indexReponseSelected.set(null);
          this.indexShowQuestionPerdue.set(-1);
          this.indexShowQuestionExact.set(0);
          this.indexShowQuestionNonExact.set(0);
          this.scoreQuestion.set(0);
          this.questionOrchestrator.setEtatQuestion(EtatQuestion.CHOIX_REPONSE);
        }),
      )
      .subscribe();
    this.questionOrchestrator.etatQuestion$
      .pipe(
        tap((etatQuestion) => {
          console.log(etatQuestion);
          this.currentEtatQuestion.set(etatQuestion);
          let indexReponseSelectedNumber = 0;
          switch (this.currentEtatQuestion()) {
            case EtatQuestion.VERIFICATION_NON_DEPASSEMENT:
              if (this.indexReponseSelected() !== null) {
                indexReponseSelectedNumber = this.indexReponseSelected() as number;
              }
              const debutTroisDernieres = Math.max(0, indexReponseSelectedNumber - 3);
              for (
                let indexReponseVerifie = 0;
                indexReponseVerifie <= indexReponseSelectedNumber;
                indexReponseVerifie++
              ) {
                let dureeAttente = 0;
                if (indexReponseVerifie <= debutTroisDernieres) {
                  dureeAttente = 1000 * indexReponseVerifie;
                } else {
                  dureeAttente =
                    debutTroisDernieres * 1000 + (indexReponseVerifie - debutTroisDernieres) * 3500;
                }
                setTimeout(() => {
                  if (this.currentEtatQuestion() === EtatQuestion.DEPASSEE) return;

                  if (this.reponseAVerifier() > this.currentQuestion().bonneReponse) {
                    this.questionOrchestrator.setEtatQuestion(EtatQuestion.DEPASSEE);
                  } else {
                    this.indexMaxVerifie.update((value) => value + 1);
                  }
                }, dureeAttente);
              }
              this.questionOrchestrator.setEtatQuestion(EtatQuestion.NON_DEPASSEE);
              break;
            case EtatQuestion.DEPASSEE:
              if (this.indexReponseSelected() !== null) {
                indexReponseSelectedNumber = this.indexReponseSelected() as number;
              }
              this.indexShowQuestionPerdue.set(indexReponseSelectedNumber);
              this.scoreQuestion.set(10);
              for (let i = indexReponseSelectedNumber; i > 0; i--) {
                const delai = (indexReponseSelectedNumber - i + 1) * 100;
                setTimeout(() => {
                  this.indexShowQuestionPerdue.update((value) => value - 1);
                }, delai);
              }
              break;
            case EtatQuestion.REPONSE_EXACTE_DONNEE:
              if (this.indexReponseSelected() !== null) {
                indexReponseSelectedNumber = this.indexReponseSelected() as number;
              }
              for (let i = 0; i < indexReponseSelectedNumber; i++) {
                setTimeout(
                  () => {
                    this.indexShowQuestionExact.update((value) => value + 1);
                  },
                  2000 + i * 100,
                );
              }
              break;

            case EtatQuestion.REPONSE_NON_EXACTE_DONNEE:
              if (this.indexReponseSelected() !== null) {
                indexReponseSelectedNumber = this.indexReponseSelected() as number;
              }
              setTimeout(
                () => this.indexShowQuestionNonExact.set(indexReponseSelectedNumber),
                2000,
              );
              break;
          }
        }),
      )
      .subscribe();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyEvent(event$: KeyboardEvent) {
    switch (event$.code) {
      case CodeTouches.keyUpCode:
        if (
          (!this.indexReponseSelected() &&
            this.currentEtatQuestion() === EtatQuestion.CHOIX_REPONSE) ||
          this.currentEtatQuestion() === EtatQuestion.REPONSE_NON_EXACTE_DONNEE
        ) {
          this.indexMaxReponseRevelee.update((value) => value + 1);
          if (this.currentEtatQuestion() === EtatQuestion.REPONSE_NON_EXACTE_DONNEE) {
            this.scoreQuestion.update((value) => value + 1);
            if (this.derniereReponseRevele() === this.currentQuestion().bonneReponse) {
              this.questionOrchestrator.passerEtatSuivant();
            }
          }
        }
        break;
      case CodeTouches.spacebarCode:
        switch (this.currentEtatQuestion()) {
          case EtatQuestion.CHOIX_REPONSE:
            if (!this.indexReponseSelected() && this.indexMaxReponseRevelee() > 0) {
              this.indexReponseSelected.set(this.indexMaxReponseRevelee());
              this.questionOrchestrator.passerEtatSuivant();
            }
            break;
          case EtatQuestion.REPONSE_DONNEE:
            this.questionOrchestrator.passerEtatSuivant();
            break;
          case EtatQuestion.DEPASSEE:
            this.questionOrchestrator.passerEtatSuivant();
            break;
          case EtatQuestion.NON_DEPASSEE:
            if (this.reponseDonnee() === this.currentQuestion().bonneReponse) {
              this.questionOrchestrator.setEtatQuestion(EtatQuestion.REPONSE_EXACTE_DONNEE);
            } else {
              this.questionOrchestrator.setEtatQuestion(EtatQuestion.REPONSE_NON_EXACTE_DONNEE);
            }
            break;
        }

        break;
      case CodeTouches.suivantCode:
        if (
          [
            EtatQuestion.DEPASSEE_REPONSE_REVELEE,
            EtatQuestion.REPONSE_REVELEE,
            EtatQuestion.REPONSE_EXACTE_DONNEE,
          ].includes(this.currentEtatQuestion())
        ) {
          this.equipeStore.setScore(this.scoreQuestion());
          this.equipeStore.changerEquipeEnjeu();
          this.partieOrchestrator.passerEtatSuivant();
        }

        break;
    }
  }
}
