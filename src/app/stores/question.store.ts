import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Question } from '../models/question.model';
import { PartieOrchestrator } from '../orchestrators/partie.orchestrator';

@Injectable({
  providedIn: 'root',
})
export class QuestionStore {
  etatQuestionJoueeMap: Map<number, boolean> = new Map();

  etatQuestionJoueeSource = new BehaviorSubject<Map<number, boolean>>(new Map());
  etatQuestionJouee$ = this.etatQuestionJoueeSource.asObservable();

  questionChoisieSource = new BehaviorSubject<Question>({} as Question);
  questionChoisie$ = this.questionChoisieSource.asObservable();

  constructor(private partieOrchestrator: PartieOrchestrator) {}

  initEtatQuestionJouee(questionList: Question[]) {
    questionList.forEach((_, indexQuestion) => {
      this.etatQuestionJoueeMap.set(indexQuestion + 1, false);
    });
    this.etatQuestionJoueeSource.next(this.etatQuestionJoueeMap);
  }

  setQuestionJouee(question: Question, indexQuestion: number) {
    this.questionChoisieSource.next(question);
    this.etatQuestionJoueeMap.set(indexQuestion, true);
    this.etatQuestionJoueeSource.next(this.etatQuestionJoueeMap);

    const allQuestionsJouees = [...this.etatQuestionJoueeMap.values()].every((jouee) => jouee);
    this.partieOrchestrator.setPartieTerminee(allQuestionsJouees);
  }
}
