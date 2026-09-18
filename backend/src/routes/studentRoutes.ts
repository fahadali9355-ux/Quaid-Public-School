import express from 'express';
import { getProfile, getResults, getFeeStatus, downloadResultPDF, updateProfile } from '../controllers/studentController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole(['STUDENT']));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/results', getResults);
router.get('/results/:id/download', downloadResultPDF);
router.get('/fees', getFeeStatus);

export default router;

