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
  private destroyRef = inject(DestroyRef);

  // Replace this with your complete name before taking screenshots.
  studentName = 'YOUR NAME HERE';

  ngOnInit(): void {
    // Activity 4b: listen for clicks anywhere on the page.
    const click$ = fromEvent<MouseEvent>(document, 'click');

    click$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(evt => {
      this.clicks.update(count => count + 1);
      console.log(`Mouse clicked at (${evt.clientX}, ${evt.clientY})`);
    });
  }

  // ACTIVITY 1: Creating Observables
  runCreation(): void {
    of(1, 2, 3, 4, 5).subscribe(n => console.log('of    ->', n));
    range(1, 10).subscribe(n => console.log('range ->', n));
    from(['BSIT', 'BSCS', 'BSEMC']).subscribe(course => console.log('from  ->', course));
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
      next: res => this.ajaxResult.set(
        `Status ${res.status}: server received "${(res.response as any).data}"`
      ),
      error: err => this.ajaxResult.set('Request failed: ' + err.message)
    });
  }

  // ACTIVITY 2: Subscribing (next, error, complete)
  numbers$: Observable<number> = of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10);
  numbers = signal<number[]>([]);
  val1 = signal(0);

  runObserver(): void {
    this.numbers.set([]);
    this.val1.set(0);

    const observer = {
      next: (num: number) => {
        this.numbers.update(list => [...list, num]);
        this.val1.update(total => total + num);
        console.log(this.val1());
      },
      error: (err: unknown) => console.log(err),
      complete: () => console.log('Observation completed')
    };

    this.numbers$.subscribe(observer);
  }

  // ACTIVITY 3: Operators
  processedNumbers = signal<number[]>([]);
  val3 = signal(0);

  runOperators(): void {
    this.processedNumbers.set([]);
    this.val3.set(0);

    const filterFn = filter((num: number) => num > 5);
    const mapFn = map((num: number) => num + num);
    const processedNumbers$ = this.numbers$.pipe(filterFn, mapFn);

    processedNumbers$.subscribe((num: number) => {
      this.processedNumbers.update(list => [...list, num]);
      this.val3.update(total => total + num);
      console.log(this.val3());
    });
  }

  // ACTIVITY 4a: interval
  ticks = signal(0);
  clicks = signal(0);
  private intervalSub?: Subscription;

  startInterval(): void {
    if (this.intervalSub) return;

    const interval$ = interval(1000);
    this.intervalSub = interval$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(val => {
      this.ticks.set(val);
      console.log('stream 1 ' + val);
    });
  }

  stopInterval(): void {
    this.intervalSub?.unsubscribe();
    this.intervalSub = undefined;
  }

  // ACTIVITY 5: Your own Observable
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

      return () => clearTimeout(timer);
    });

    this.addLog('just before subscribe');

    observable.subscribe({
      next: value => this.addLog('got value ' + value),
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
