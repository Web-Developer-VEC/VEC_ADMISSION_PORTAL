const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type for ${file.fieldname}. Only PDF, JPG, and PNG are allowed.`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB limit per file
});

const uploadApplicationDocs = upload.fields([
  { name: 'aadhaarCard', maxCount: 1 },
  { name: 'tenthMarksheet', maxCount: 1 },
  { name: 'twelfthMarksheet', maxCount: 1 },
  { name: 'diplomaMarksheet', maxCount: 1 },
  { name: 'graduationMarksheet', maxCount: 1 },
  { name: 'entranceScorecard', maxCount: 1 },
  { name: 'passport', maxCount: 1 },
  { name: 'experienceCertificates', maxCount: 1 }
]);

module.exports = { uploadApplicationDocs };
