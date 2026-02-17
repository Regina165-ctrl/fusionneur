# Fusionneur de Documents - Challenge 3

Application Fullstack pour fusionner des images (JPG/PNG) et des PDF en un seul document.

##  Technologies
- **Frontend**: Angular 17+
- **Backend**: FastAPI (Python)
- **Outils**: PyPDF2, Pillow

##  Fonctionnalités
- Drag & Drop de fichiers
- Upload multiple (images + PDF)
- Fusion en un seul PDF
- Interface simple et responsive

##  Installation

### Backend (port 3002)
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 3002
## Frontend (port 4200)
cd frontend
npm install
ng serve

### Utilisation
Ouvrir http://localhost:4200

Glisser-déposer des fichiers

Cliquer sur "Fusionner"

Télécharger le PDF

### STRUCTURE
fusionneur/
-frontend/     # Application Angular
-backend/      # API FastAPI
