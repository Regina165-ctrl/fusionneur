// src/app/app.ts - VERSION CORRECTE
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadComponent } from './upload/upload'; // IMPORT AJOUTÉ

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, UploadComponent], // UploadComponent au lieu de RouterOutlet
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  title = 'fusionneur';
}