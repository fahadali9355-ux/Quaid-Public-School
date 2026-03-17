import express from 'express';
import { getProfile, uploadResult, getResults, getStudents, updateStudentInfo, createStudent } from '../controllers/teacherController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole(['TEACHER']));

router.get('/profile', getProfile);
router.get('/results', getResults);
router.post('/results', uploadResult);
router.get('/students', getStudents);
router.post('/students', createStudent);
router.put('/students/:id', updateStudentInfo);

export default router;
