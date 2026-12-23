import { Component } from '@angular/core';
import {
  AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe, JsonPipe,
  LowerCasePipe, PercentPipe, SlicePipe, TitleCasePipe, UpperCasePipe, KeyValuePipe, 	I18nPluralPipe,I18nSelectPipe
} from '@angular/common';
import { Observable, interval, map } from 'rxjs';

@Component({
  selector: 'app-pipes-demo',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe, JsonPipe,
            LowerCasePipe, PercentPipe, SlicePipe, TitleCasePipe, UpperCasePipe,KeyValuePipe, 	I18nPluralPipe,I18nSelectPipe],
  templateUrl: './pipes-demo.html',
  styleUrl: './pipes-demo.css'
})
export class PipesDemo {
  // Activity 1–3: Date
  presentDate = new Date();

  // Activity 4: AsyncPipe — an Observable that emits the current time every second
  time$: Observable<Date> = interval(1000).pipe(map(() => new Date()));

  // Activity 5: CurrencyPipe
  price = 20000;

  // Activity 6: SlicePipe
  fruits = ['Apple', 'Orange', 'Grapes', 'Mango', 'Kiwi', 'Pomegranate'];

  // Activity 7: DecimalPipe
  decimalNum1 = 8.7589623;
  decimalNum2 = 5.43;

  // Activity 8: PercentPipe, TitleCasePipe, JsonPipe
  passingRate = 0.8765;
  student = { name: 'juan dela cruz', course: 'BSIT', year: 3 };

  // Activity 9: KeyValue Pipe
  itemCount = 5;

  // Activity 10: I18nPlural pipe
  itemMapping: {[k: string]: string} = {
    '=0': 'no items',
    '=1': 'item',
    'other': 'items'
  };

  //Activity 11: I18nSelect pipe
  studentGender = 'female';

  genderMapping: {[k: string]: string} = {
    'male': 'Mr.',
    'female': 'Ms.',
    'other': 'Mx.'
};
}