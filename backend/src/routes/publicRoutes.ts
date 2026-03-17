import express from 'express';
import { getBanners, getApprovedFeedback, getGallery, submitContact, submitFeedback } from '../controllers/publicController';

const router = express.Router();

router.get('/banners', getBanners);
router.get('/feedback', getApprovedFeedback);
router.get('/gallery', getGallery);
router.post('/contact', submitContact);
router.post('/feedback', submitFeedback);

export default router;
