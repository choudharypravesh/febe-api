import { Router } from 'express';
import validate from 'express-zod-safe';
import { AccountSettings } from '../schemas/account-settings-schema';
import {
  createApiKey,
  createWebhook,
  deleteApiKey,
  deleteWebhook,
  getBilling,
  getNotifications,
  getProfile,
  listApiKeys,
  listWebhooks,
  updateNotifications,
  updateProfile,
} from '../controllers/account-settings-controller';

const router = Router();

router.get(
  '/:userId/profile',
  validate({ params: AccountSettings.UserParams }),
  getProfile
);
router.put(
  '/:userId/profile',
  validate({
    params: AccountSettings.UserParams,
    body: AccountSettings.ProfileUpdate,
  }),
  updateProfile
);
router.get(
  '/:userId/notifications',
  validate({ params: AccountSettings.UserParams }),
  getNotifications
);
router.put(
  '/:userId/notifications',
  validate({
    params: AccountSettings.UserParams,
    body: AccountSettings.NotificationPreferences,
  }),
  updateNotifications
);
router.get(
  '/:userId/api-keys',
  validate({ params: AccountSettings.UserParams }),
  listApiKeys
);
router.post(
  '/:userId/api-keys',
  validate({
    params: AccountSettings.UserParams,
    body: AccountSettings.ApiKeyCreate,
  }),
  createApiKey
);
router.delete(
  '/:userId/api-keys/:id',
  validate({ params: AccountSettings.ResourceParams }),
  deleteApiKey
);
router.get(
  '/:userId/webhooks',
  validate({ params: AccountSettings.UserParams }),
  listWebhooks
);
router.post(
  '/:userId/webhooks',
  validate({
    params: AccountSettings.UserParams,
    body: AccountSettings.WebhookCreate,
  }),
  createWebhook
);
router.delete(
  '/:userId/webhooks/:id',
  validate({ params: AccountSettings.ResourceParams }),
  deleteWebhook
);
router.get(
  '/:userId/billing',
  validate({ params: AccountSettings.UserParams }),
  getBilling
);

export { router as accountSettingsRoutes };
