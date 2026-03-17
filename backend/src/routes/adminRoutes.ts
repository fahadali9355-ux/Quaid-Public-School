import express from 'express';
import * as AdminCtrl from '../controllers/adminController';
import { verifyToken, requireRole } from '../middleware/authMiddleware';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole(['ADMIN']));

// --- Dashboard & Stats ---
router.get('/stats', AdminCtrl.getDashboardStats);
router.get('/pending-teachers', AdminCtrl.getPendingTeachers);

// --- Teachers Management ---
router.get('/teachers', AdminCtrl.getTeachers);
router.patch('/teachers/approve/:id', AdminCtrl.approveTeacher);
router.patch('/teachers/reject/:id', AdminCtrl.rejectTeacher);
router.put('/teachers/:id', AdminCtrl.updateTeacher);
router.delete('/teachers/:id', AdminCtrl.deleteTeacher);

// --- Students Management ---
router.get('/students', AdminCtrl.getStudents);
router.post('/students', AdminCtrl.createStudent);
router.put('/students/:id', AdminCtrl.updateStudent);
router.delete('/students/:id', AdminCtrl.deleteStudent);

// --- Academic Operations ---
router.get('/results/pending', AdminCtrl.getPendingResults);
router.patch('/results/approve/:id', AdminCtrl.approveResult);
router.patch('/results/approve-all', AdminCtrl.approveAllResults);
router.patch('/results/reject/:id', AdminCtrl.rejectResult);

router.get('/fees', AdminCtrl.getFees);
router.put('/fees/:id', AdminCtrl.updateFee);
router.post('/fees/generate', AdminCtrl.generateFees);
router.post('/vouchers/generate', AdminCtrl.generateVoucher);

// --- Attendance ---
router.get('/attendance', AdminCtrl.getAttendance);
router.post('/attendance', AdminCtrl.markAttendance);

// --- CMS Content ---
router.get('/banners', AdminCtrl.manageBanners);
router.post('/banners', AdminCtrl.createBanner);
router.put('/banners/:id', AdminCtrl.updateBanner);
router.delete('/banners/:id', AdminCtrl.deleteBanner);

router.get('/feedback', AdminCtrl.manageFeedback);
router.patch('/feedback/:id/approve', AdminCtrl.approveFeedback);
router.delete('/feedback/:id', AdminCtrl.deleteFeedback);

router.get('/gallery', AdminCtrl.manageGallery);
router.post('/gallery', AdminCtrl.createGalleryImage);
router.delete('/gallery/:id', AdminCtrl.deleteGalleryImage);

export default router;
