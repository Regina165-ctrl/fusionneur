const path = require('path');
const fs = require('fs-extra');
const multer = require('multer');

// ===========================================
// CONFIGURATION MULTER
// ===========================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'file-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
}).single('file');

// ===========================================
// UPLOAD FICHIER ✅
// ===========================================
exports.uploadFile = (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier uploadé'
      });
    }

    console.log(`✅ Fichier uploadé: ${req.file.filename}`);
    
    res.json({
      success: true,
      message: 'Fichier uploadé avec succès',
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        path: `/uploads/${req.file.filename}`
      }
    });
  });
};

// ===========================================
// LISTER LES FICHIERS ✅ (CORRIGÉ)
// ===========================================
exports.getUploadedFiles = (req, res) => {
  const uploadDir = path.join(__dirname, '../../uploads');
  
  try {
    // Vérifier que le dossier existe
    fs.ensureDirSync(uploadDir);
    
    // Lire les fichiers
    const files = fs.readdirSync(uploadDir)
      .filter(filename => {
        // Ignorer les fichiers temporaires
        return !filename.startsWith('.');
      })
      .map(filename => {
        const filePath = path.join(uploadDir, filename);
        const stats = fs.statSync(filePath);
        
        return {
          filename,
          size: stats.size,
          created: stats.birthtime,
          path: `/uploads/${filename}`
        };
      })
      .sort((a, b) => b.created - a.created); // Plus récent en premier
    
    console.log(`📁 ${files.length} fichier(s) listés`);
    
    res.json({
      success: true,
      files
    });
    
  } catch (error) {
    console.error('❌ Erreur lecture fichiers:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la lecture des fichiers'
    });
  }
};

// ===========================================
// SUPPRIMER UN FICHIER 
// ===========================================
exports.deleteFile = (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, '../../uploads', filename);
  
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(` Fichier supprimé: ${filename}`);
      res.json({
        success: true,
        message: 'Fichier supprimé avec succès'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Fichier non trouvé'
      });
    }
  } catch (error) {
    console.error('❌ Erreur suppression:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du fichier'
    });
  }
};

// ===========================================
// FUSION PDF (SANS PDF-MERGER POUR L'INSTANT)
// ===========================================
exports.mergeFiles = async (req, res) => {
  try {
    const { files } = req.body;
    
    if (!files || files.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Au moins deux fichiers sont nécessaires'
      });
    }

    console.log(`🔗 Fusion demandée pour ${files.length} fichier(s)`);
    
    // Simulation de fusion pour tester
    const mergedFilename = `fusion-${Date.now()}.pdf`;
    
    // Créer un fichier vide pour tester
    const mergedFilePath = path.join(__dirname, '../../uploads', mergedFilename);
    fs.writeFileSync(mergedFilePath, 'Fichier fusionné simulé');
    
    const stats = fs.statSync(mergedFilePath);
    
    console.log(`✅ Fichier fusionné créé: ${mergedFilename}`);
    
    res.json({
      success: true,
      message: 'Fichiers fusionnés avec succès',
      mergedFile: {
        filename: mergedFilename,
        path: `/uploads/${mergedFilename}`,
        size: stats.size
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur fusion:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};