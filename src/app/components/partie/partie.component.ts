import { Component, OnInit, signal } from '@angular/core';
import { PartieStore } from '../../stores/partie.store';
import { PartieService } from '../../services/partie.service';
import { switchMap, tap } from 'rxjs';
import { Question } from '../../models/question.model';
import { PresentationQuestionsComponent } from './presentation-questions/presentation-questions.component';

@Component({
  selector: 'app-partie.component',
  imports: [PresentationQuestionsComponent],
  templateUrl: './partie.component.html',
  styleUrl: './partie.component.scss',
})
export class PartieComponent implements OnInit {
  allQuestionsPartie = signal<Question[]>([]);
  constructor(
    private partieService: PartieService,
    private partieStore: PartieStore,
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
  }
}
