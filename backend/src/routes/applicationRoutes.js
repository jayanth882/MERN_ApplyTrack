import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationStats,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.get('/stats', getApplicationStats);
router.get('/', listApplications);
router.post('/', createApplication);
router.get('/:id', validateObjectId, getApplicationById);
router.put('/:id', validateObjectId, updateApplication);
router.patch('/:id/status', validateObjectId, updateApplicationStatus);
router.delete('/:id', validateObjectId, deleteApplication);

export default router;
