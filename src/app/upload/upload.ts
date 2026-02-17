import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.html',
  styleUrls: ['./upload.css']
})
export class UploadComponent implements OnInit {
  
  // PROPRIÉTÉS - DRAG & DROP
  /** Indique si un fichier est en cours de glissement sur la zone */
  dragActif = false;
  
  // LISTES DE FICHIERS
  /** Fichiers sélectionnés localement (pas encore uploadés) */
  fichiers: File[] = [];
  
  /** Fichiers déjà uploadés sur le serveur (affichés dans la section serveur) */
  fichiersUploades: any[] = [];
  
  // ÉTATS DES OPÉRATIONS
  /** Indique si une fusion est en cours */
  enCours = false;
  
  /** Indique si un upload est en cours */
  uploadEnCours = false;
  
  // MESSAGES UTILISATEUR
  /** Message de statut affiché à l'utilisateur (succès, erreur, info) */
  messageStatut = '';
  
  // CONFIGURATION BACKEND
  /** URL de base de l'API backend - DOIT correspondre au port du serveur Node.js */
  private apiUrl = 'http://localhost:3002/api';

  /**
   * CONSTRUCTEUR
   * Injecte le client HTTP pour communiquer avec le backend
   * @param http Client HTTP Angular
   */
  constructor(private http: HttpClient) {
    console.log(' UploadComponent initialisé - Backend:', this.apiUrl);
  }

  /**
   * NG ON INIT
   * Hook d'initialisation du composant Angular
   * Se déclenche automatiquement au chargement du composant
   * Charge la liste des fichiers déjà présents sur le serveur
   */
  ngOnInit(): void {
    this.chargerFichiersServeur();
  }

  // MÉTHODES - DRAG & DROP
  /**
   * surDrag - Événement "dragover"
   * Se déclenche quand un fichier est glissé AU-DESSUS de la zone
   * @param event Événement de drag
   */
  surDrag(event: DragEvent): void {
    event.preventDefault();      // Empêche le comportement par défaut du navigateur
    event.stopPropagation();    // Empêche la propagation de l'événement
    this.dragActif = true;      // Active le style visuel "dragActif"
    console.log(' Drag over - Zone active');
  }

  /**
   * finDrag - Événement "dragleave"
   * Se déclenche quand le fichier SORT de la zone
   * @param event Événement de drag
   */
  finDrag(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragActif = false;     // Désactive le style visuel
    console.log(' Drag leave - Zone inactive');
  }

  /**
   * surDrop - Événement "drop"
   * Se déclenche quand l'utilisateur LÂCHE le fichier dans la zone
   * C'est le moment où on récupère les fichiers
   * @param event Événement de drop
   */
  surDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragActif = false;     // Désactive le style visuel
    
    // Récupère les fichiers déposés
    if (event.dataTransfer?.files) {
      console.log(` ${event.dataTransfer.files.length} fichier(s) déposé(s)`);
      this.ajouterFichiers(event.dataTransfer.files);
    }
  }

  /**
   * selectionFichiers - Événement "change" de l'input file
   * Se déclenche quand l'utilisateur sélectionne des fichiers via l'explorateur
   * @param event Événement de l'input file
   */
  selectionFichiers(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      console.log(` ${files.length} fichier(s) sélectionné(s)`);
      this.ajouterFichiers(files);
      // Réinitialise l'input pour pouvoir re-sélectionner les mêmes fichiers
      event.target.value = '';
    }
  }

  /**
   * ajouterFichiers - Méthode UNIQUE pour ajouter des fichiers
   * Utilisée à la fois par le drag & drop ET par le clic
   * @param fileList Liste des fichiers à ajouter
   */
  ajouterFichiers(fileList: FileList): void {
    const nouveauxFichiers = Array.from(fileList);
    
    // FILTRAGE : N'accepte que les formats demandés dans le TP
    const fichiersAcceptes = nouveauxFichiers.filter(file => {
      const name = file.name.toLowerCase();
      return name.endsWith('.pdf') || 
             name.endsWith('.jpg') || 
             name.endsWith('.jpeg') || 
             name.endsWith('.png');
    });
    
    // Ajoute les fichiers acceptés à la liste locale
    this.fichiers = [...this.fichiers, ...fichiersAcceptes];
    
    // Message utilisateur
    const rejetes = nouveauxFichiers.length - fichiersAcceptes.length;
    let message = ` ${fichiersAcceptes.length} fichier(s) ajouté(s)`;
    if (rejetes > 0) message += ` (${rejetes} rejeté(s) - formats: PDF, JPG, PNG)`;
    this.messageStatut = message;
    
    console.log(` Ajout: ${fichiersAcceptes.length} accepté(s), ${rejetes} rejeté(s)`);
  }

  // MÉTHODES - UTILITAIRES
  /**
   * tailleKB - Convertit les bytes en KiloOctets
   * @param bytes Taille en bytes
   * @returns Taille formatée en KB (ex: "45.2 KB")
   */
  tailleKB(bytes: number): string {
    return (bytes / 1024).toFixed(1);
  }

  /**
   * estImage - Détecte si un fichier est une image
   * @param fichier Le fichier à tester
   * @returns true si c'est une image, false sinon
   */
  estImage(fichier: File): boolean {
    return fichier.type.startsWith('image/');
  }

  /**
   * GET peutFusionner - Propriété calculée
   * Vérifie si les conditions pour fusionner sont réunies
   * @returns true si au moins 2 fichiers sont sur le serveur
   */
  get peutFusionner(): boolean {
    return this.fichiersUploades.length >= 2;
  }

  // MÉTHODES - GESTION DES FICHIERS LOCAUX
  /**
   * supprimer - Supprime un fichier de la liste locale
   * @param index Position du fichier dans le tableau
   */
  supprimer(index: number): void {
    const fichier = this.fichiers[index];
    this.fichiers.splice(index, 1);
    this.messageStatut = ` "${fichier.name}" supprimé de la liste`;
    console.log(` Suppression locale: ${fichier.name}`);
  }

  /**
   * viderListe - Supprime TOUS les fichiers de la liste locale
   * Demande une confirmation avant d'agir
   */
  viderListe(): void {
    if (this.fichiers.length === 0) return;
    
    if (confirm(`Vider la liste (${this.fichiers.length} fichier(s)) ?`)) {
      this.fichiers = [];
      this.messageStatut = ' Liste locale vidée';
      console.log(' Liste locale vidée');
    }
  }

  // MÉTHODES - COMMUNICATION BACKEND
  /**
   * uploaderFichiers - ENVOIE les fichiers vers le backend
   * Étape 1 du flux : Client → Serveur
   * Utilise FormData pour envoyer les fichiers en multipart
   */
  uploaderFichiers(): void {
    // VÉRIFICATION : y a-t-il des fichiers à uploader ?
    if (this.fichiers.length === 0) {
      this.messageStatut = ' Aucun fichier à uploader';
      return;
    }

    // ACTIVER l'état de chargement
    this.uploadEnCours = true;
    this.messageStatut = ' Upload en cours...';
    console.log(` Début upload: ${this.fichiers.length} fichier(s)`);

    // CRÉATION des promesses d'upload (un fichier = une requête)
    const uploads = this.fichiers.map(file => {
      const formData = new FormData();
      formData.append('file', file);    // Le champ DOIT s'appeler 'file' (attendu par le backend)
      
      // Retourne une promesse pour pouvoir attendre tous les uploads
      return this.http.post(`${this.apiUrl}/upload`, formData).toPromise();
    });

    // ATTENDRE que TOUS les uploads soient terminés
    Promise.all(uploads)
      .then(responses => {
        // SUCCÈS : tous les fichiers ont été traités
        this.uploadEnCours = false;
        
        // Compte les succès
        const succes = responses.filter(r => (r as any).success).length;
        
        // Message utilisateur
        this.messageStatut = ` ${succes}/${this.fichiers.length} fichier(s) uploadé(s)`;
        console.log(` Upload terminé: ${succes} succès`);
        
        // Vider la liste locale (les fichiers sont maintenant sur le serveur)
        this.fichiers = [];
        
        // Recharger la liste des fichiers du serveur
        this.chargerFichiersServeur();
      })
      .catch(error => {
        // ERREUR : problème réseau ou backend
        this.uploadEnCours = false;
        this.messageStatut = `❌ Erreur upload: ${error.message}`;
        console.error('❌ Erreur upload détaillée:', error);
      });
  }

  /**
   * chargerFichiersServeur - RÉCUPÈRE la liste des fichiers du backend
   * Étape 2 du flux : Client ← Serveur
   * Affiche les fichiers déjà présents sur le serveur
   */
  chargerFichiersServeur(): void {
    console.log(' Chargement de la liste serveur...');
    
    this.http.get(`${this.apiUrl}/files`).subscribe({
      next: (response: any) => {
        if (response.success) {
          // Stocke les fichiers dans la propriété dédiée
          this.fichiersUploades = response.files;
          console.log(` ${response.files.length} fichier(s) sur le serveur`);
        }
      },
      error: (error) => {
        // SILENCIEUX : ne pas afficher d'erreur à l'utilisateur au chargement
        console.error('❌ Erreur chargement serveur:', error);
      }
    });
  }

  /**
   * supprimerServeur - SUPPRIME un fichier du backend
   * Étape 3 du flux : Client → Serveur (DELETE)
   * @param filename Nom du fichier à supprimer
   */
  supprimerServeur(filename: string): void {
    // CONFIRMATION : boîte de dialogue native
    if (confirm(`Supprimer définitivement "${filename}" du serveur ?`)) {
      console.log(` Demande suppression: ${filename}`);
      
      this.http.delete(`${this.apiUrl}/files/${filename}`).subscribe({
        next: (response: any) => {
          // SUCCÈS : le fichier est supprimé du serveur
          this.messageStatut = response.message || ' Fichier supprimé du serveur';
          
          // Recharge la liste pour mettre à jour l'affichage
          this.chargerFichiersServeur();
          console.log(` Suppression réussie: ${filename}`);
        },
        error: (error) => {
          // ERREUR : affichage à l'utilisateur
          this.messageStatut = ` Erreur suppression: ${error.message}`;
          console.error(' Erreur suppression:', error);
        }
      });
    }
  }

  /**
   * telechargerServeur - TÉLÉCHARGE un fichier depuis le backend
   * Étape 4 du flux : Client ← Serveur
   * Ouvre le fichier dans un nouvel onglet (téléchargement automatique)
   * @param filename Nom du fichier à télécharger
   */
  telechargerServeur(filename: string): void {
    console.log(` Téléchargement: ${filename}`);
    
    // CONSTRUCTION de l'URL du fichier
    // /uploads/ est servi statiquement par le backend
    const url = `${this.apiUrl.replace('/api', '')}/uploads/${filename}`;
    
    // OUVERTURE dans un nouvel onglet = téléchargement automatique
    window.open(url, '_blank');
    
    this.messageStatut = ` Téléchargement de "${filename}" démarré`;
  }

  // MÉTHODE PRINCIPALE - FUSION PDF
  /**
   * fusionnerPDF - DEMANDE la fusion au backend
   * Étape 5 du flux : Client → Serveur (POST /api/merge)
   * C'est le CŒUR du TP : fusionner plusieurs PDF en un seul
   */
  fusionnerPDF(): void {
    // VÉRIFICATION : au moins 2 fichiers sur le serveur
    if (this.fichiersUploades.length < 2) {
      this.messageStatut = ' Uploader au moins 2 fichiers sur le serveur';
      return;
    }

    // ACTIVER l'état de chargement
    this.enCours = true;
    this.messageStatut = ' Fusion en cours sur le serveur...';
    console.log(` Demande fusion: ${this.fichiersUploades.length} fichiers`);

    // PRÉPARATION : extraire uniquement les noms des fichiers
    const filenames = this.fichiersUploades.map(f => f.filename);

    // ENVOI de la requête de fusion au backend
    this.http.post(`${this.apiUrl}/merge`, { files: filenames }).subscribe({
      next: (response: any) => {
        // SUCCÈS : le backend a fusionné les fichiers
        this.enCours = false;
        
        if (response.success) {
          // Affiche le message de succès (ex: "Fichiers fusionnés avec succès")
          this.messageStatut = ` ${response.message}`;
          console.log(` Fusion réussie: ${response.mergedFile.filename}`);
          
          // TÉLÉCHARGEMENT AUTOMATIQUE du fichier fusionné
          // Petit délai pour laisser le temps au message de s'afficher
          if (response.mergedFile?.filename) {
            setTimeout(() => {
              this.telechargerServeur(response.mergedFile.filename);
            }, 1000);
          }
          
          // RECHARGER la liste des fichiers (le fichier fusionné apparaît)
          this.chargerFichiersServeur();
        }
      },
      error: (error) => {
        // ERREUR : problème lors de la fusion
        this.enCours = false;
        
        // Récupère le message d'erreur du backend s'il existe
        const message = error.error?.message || error.message;
        this.messageStatut = ` Erreur fusion: ${message}`;
        
        console.error(' Erreur fusion détaillée:', error);
      }
    });
  }
}