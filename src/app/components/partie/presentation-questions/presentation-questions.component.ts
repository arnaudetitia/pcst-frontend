import { Component, HostListener, Input, signal } from '@angular/core';
import { Question } from '../../../models/question.model';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { ChampLabel } from '../../../shared/champ/champ-label/champ-label';
import { CodeTouches } from '../../../models/code-touches.enum';

@Component({
  selector: 'presentation-questions',
  imports: [MatGridListModule, MatGridTile, ChampLabel],
  templateUrl: './presentation-questions.component.html',
  styleUrl: './presentation-questions.component.scss',
})
export class PresentationQuestionsComponent {
  @Input() questions: Question[] = [];

  indexMinMotRevele = signal<number>(0);

  @HostListener('window:keydown', ['$event'])
  handleKeyEvent(event$: KeyboardEvent) {
    switch (event$.code) {
      case CodeTouches.spacebarCode:
        this.indexMinMotRevele.update((value) => value + 2);
        break;
    }
    event$.stopPropagation();
  }
}
