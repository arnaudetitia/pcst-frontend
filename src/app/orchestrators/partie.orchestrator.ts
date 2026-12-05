import { Injectable } from '@angular/core';
import { EtatPartie } from '../models/enums/etat-partie.enum';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PartieOrchestrator {
  etatPartie: EtatPartie = EtatPartie.PRESENTATION_QUESTIONS;

  private etatPartieSouce = new Subject<EtatPartie>();
  etatPartie$ = this.etatPartieSouce.asObservable();

  partieTerminee: boolean = false;

  passerEtatSuivant() {
    switch (this.etatPartie) {
      case EtatPartie.PRESENTATION_QUESTIONS:
        this.etatPartie = EtatPartie.CHOIX_QUESTIONS;
        break;
      case EtatPartie.CHOIX_QUESTIONS:
        this.etatPartie = EtatPartie.QUESTION;
        break;
      case EtatPartie.QUESTION:
        if (this.partieTerminee) {
          this.etatPartie = EtatPartie.SCORES;
        } else {
          this.etatPartie = EtatPartie.CHOIX_QUESTIONS;
        }
        break;
    }
    this.etatPartieSouce.next(this.etatPartie);
  }

  setPartieTerminee(partieTerminee: boolean) {
    this.partieTerminee = partieTerminee;
  }
}
