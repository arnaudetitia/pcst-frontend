import { Injectable } from '@angular/core';
import { EtatQuestion } from '../models/enums/etat-question.enum';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class QuestionOrchestrator {
  etatQuestion: EtatQuestion = EtatQuestion.CHOIX_REPONSE;

  private etatQuestionSource = new Subject<EtatQuestion>();
  etatQuestion$ = this.etatQuestionSource.asObservable();

  passerEtatSuivant() {
    switch (this.etatQuestion) {
      case EtatQuestion.CHOIX_REPONSE:
        this.etatQuestion = EtatQuestion.REPONSE_DONNEE;
        break;
      case EtatQuestion.REPONSE_DONNEE:
        this.etatQuestion = EtatQuestion.VERIFICATION_NON_DEPASSEMENT;
        break;
      case EtatQuestion.DEPASSEE:
        this.etatQuestion = EtatQuestion.DEPASSEE_REPONSE_REVELEE;
        break;
      case EtatQuestion.REPONSE_NON_EXACTE_DONNEE:
        this.etatQuestion = EtatQuestion.REPONSE_REVELEE;
        break;
    }
    this.etatQuestionSource.next(this.etatQuestion);
  }

  setEtatQuestion(etatQuestion: EtatQuestion) {
    this.etatQuestion = etatQuestion;
    this.etatQuestionSource.next(etatQuestion);
  }
}
