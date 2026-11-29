import { Component, OnInit, signal } from '@angular/core';
import { PartieStore } from '../../stores/partie.store';
import { PartieService } from '../../services/partie.service';
import { switchMap, tap } from 'rxjs';
import { Question } from '../../models/question.model';
import { PresentationQuestionsComponent } from './presentation-questions/presentation-questions.component';
import { EtatPartie } from '../../models/enums/etat-partie.enum';
import { PartieOrchestrator } from '../../orchestrators/partie.orchestrator';
import { ChoixQuestionsComponent } from './choix-questions/choix-questions.component';

@Component({
  selector: 'app-partie.component',
  imports: [PresentationQuestionsComponent, ChoixQuestionsComponent],
  templateUrl: './partie.component.html',
  styleUrl: './partie.component.scss',
})
export class PartieComponent implements OnInit {
  currentEtatPartie = signal<EtatPartie>(EtatPartie.PRESENTATION_QUESTIONS);
  EtatPartie = EtatPartie;
  allQuestionsPartie = signal<Question[]>([]);
  constructor(
    private partieService: PartieService,
    private partieStore: PartieStore,
    private partieOrchestrator: PartieOrchestrator,
  ) {}

  ngOnInit(): void {
    this.partieStore.idCurrentPartie$
      .pipe(
        switchMap((idPartie) => {
          return this.partieService.getPartieById(idPartie || 1);
        }),
        tap((questions) => {
          this.allQuestionsPartie.set(questions);
        }),
      )
      .subscribe();
    this.partieOrchestrator.etatPartie$
      .pipe(
        tap((etatPartie) => {
          this.currentEtatPartie.set(etatPartie);
        }),
      )
      .subscribe();
  }
}
