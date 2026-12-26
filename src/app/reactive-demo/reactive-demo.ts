import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Observable, Subscription, filter, from, fromEvent, interval, map, of, range
} from 'rxjs';
import { ajax } from 'rxjs/ajax';

@Component({
  selector: 'app-reactive-demo',
  imports: [],
  templateUrl: './reactive-demo.html',
  styleUrl: './reactive-demo.css'
})

export class ReactiveDemo implements OnInit {
  private destroyRef = inject(DestroyRef);   // knows when the component is destroyed

  clicks = signal(0);   // add with the other properties

ngOnInit(): void {
  const click$ = fromEvent<MouseEvent>(document, 'click');
  click$.pipe(
    takeUntilDestroyed(this.destroyRef)
  ).subscribe(evt => {
    this.clicks.update(c => c + 1);
    console.log(`Mouse clicked at (${evt.clientX}, ${evt.clientY})`);
  });
}
  // activities will be added below
  runCreation(): void {
  of(1, 2, 3, 4, 5).subscribe(n => console.log('of    ->', n));
  range(1, 10).subscribe(n => console.log('range ->', n));
  from(['BSIT', 'BSCS', 'BSEMC']).subscribe(c => console.log('from  ->', c));
}

ajaxResult = signal('Not called yet');

runAjax(): void {
  this.ajaxResult.set('Loading…');
  const api$ = ajax({
    url: 'https://httpbin.org/delay/1',
    method: 'POST',
    headers: { 'Content-Type': 'application/text' },
    body: 'Hello'
  });
  api$.subscribe({
    next: res => this.ajaxResult.set(`Status ${res.status}: server received "${(res.response as any).data}"`),
    error: err => this.ajaxResult.set('Request failed: ' + err.message)
  });
}

// Define numbers$ as an Observable ($ = "this is an Observable")
numbers$: Observable<number> = of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
numbers = signal<number[]>([]);   // module: numbers: number[] = [];
val1 = signal(0);                 // module: val1: number = 0;

runObserver(): void {
  this.numbers.set([]);
  this.val1.set(0);

  // Observer
  const observer = {
    next: (num: number) => {
      this.numbers.update(list => [...list, num]);   // module: this.numbers.push(num)
      this.val1.update(total => total + num);        // module: this.val1 += num
      console.log(this.val1());
    },
    error: (err: unknown) => console.log(err),
    complete: () => console.log('Observation completed'),
  };

  this.numbers$.subscribe(observer);
}

processedNumbers = signal<number[]>([]);
val3 = signal(0);                 // module: val3: number;  (no start value → NaN)

runOperators(): void {
  this.processedNumbers.set([]);
  this.val3.set(0);

  const filterFn = filter((num: number) => num > 5);   // keep 6,7,8,9,10
  const mapFn = map((num: number) => num + num);       // double them
  const processedNumbers$ = this.numbers$.pipe(filterFn, mapFn);

  processedNumbers$.subscribe((num: number) => {
    this.processedNumbers.update(list => [...list, num]);
    this.val3.update(total => total + num);
    console.log(this.val3());
  });
}

ticks = signal(0);
private intervalSub?: Subscription;

startInterval(): void {
  if (this.intervalSub) return;                 // already running
  const interval$ = interval(1000);
  this.intervalSub = interval$.pipe(
    takeUntilDestroyed(this.destroyRef)         // auto-stop if the component is removed
  ).subscribe(val => {
    this.ticks.set(val);
    console.log('stream 1 ' + val);
  });
}

stopInterval(): void {
  this.intervalSub?.unsubscribe();              // stop the stream now
  this.intervalSub = undefined;
}

log = signal<string[]>([]);

runCustom(withError: boolean): void {
  this.log.set([]);

  const observable = new Observable<number>(subscriber => {
    subscriber.next(1);
    subscriber.next(2);
    subscriber.next(3);
    const timer = setTimeout(() => {
      if (withError) {
        subscriber.error('server did not respond');
      } else {
        subscriber.next(4);
        subscriber.complete();
      }
    }, 1000);
    return () => clearTimeout(timer);         // clean-up when finished
  });

  this.addLog('just before subscribe');
  observable.subscribe({
    next: x => this.addLog('got value ' + x),
    error: err => this.addLog('something wrong occurred: ' + err),
    complete: () => this.addLog('done')
  });
  this.addLog('just after subscribe');
}

private addLog(message: string): void {
  console.log(message);
  this.log.update(lines => [...lines, message]);
}
}