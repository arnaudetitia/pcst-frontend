import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'champ-reponse',
  imports: [CommonModule],
  templateUrl: './champ-reponse.html',
  styleUrl: './champ-reponse.scss',
})
export class ChampReponse {
  @Input() reponse: number = -1;

  @Input() covered: boolean = true;

  @Input() selected: boolean = false;

  @Input() verified: boolean = false;

  @Input() questionPerdue: boolean = false;

  @Input() bonneReponseShow: boolean = false;

  @Input() questionExacte: boolean = false;

  @Input() questionNonExacte: boolean = false;
}
