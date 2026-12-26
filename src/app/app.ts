import { Component } from '@angular/core';
import { PipesDemo } from './pipes-demo/pipes-demo';
import { ReactiveDemo } from './reactive-demo/reactive-demo';

@Component({
  selector: 'app-root',
  imports: [PipesDemo, ReactiveDemo],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}