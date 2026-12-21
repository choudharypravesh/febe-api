import { Request, Response } from 'express';
import { accountSettingsService } from '../services/account-settings-service';
import { AppError } from '../utils/app-error';

export async function getProfile(req: Request, res: Response) {
  res.status(200).json(await accountSettingsService.getProfile(req.params.userId));
}

export async function updateProfile(req: Request, res: Response) {
  res
    .status(200)
    .json(
      await accountSettingsService.updateProfile(req.params.userId, req.body)
    );
}

export async function getNotifications(req: Request, res: Response) {
  res
    .status(200)
    .json(await accountSettingsService.getNotifications(req.params.userId));
}

export async function updateNotifications(req: Request, res: Response) {
  res
    .status(200)
    .json(
      await accountSettingsService.updateNotifications(
        req.params.userId,
        req.body
      )
    );
}

export async function listApiKeys(req: Request, res: Response) {
  res.status(200).json(await accountSettingsService.listApiKeys(req.params.userId));
}

export async function createApiKey(req: Request, res: Response) {
  res
    .status(201)
    .json(
      await accountSettingsService.createApiKey(
        req.params.userId,
        req.body.name
      )
    );
}

export async function deleteApiKey(req: Request, res: Response) {
  if (!(await accountSettingsService.deleteApiKey(req.params.userId, req.params.id))) {
    throw new AppError('API key not found', 404);
  }
  res.status(204).send();
}

export async function listWebhooks(req: Request, res: Response) {
  res.status(200).json(await accountSettingsService.listWebhooks(req.params.userId));
}

export async function createWebhook(req: Request, res: Response) {
  res
    .status(201)
    .json(
      await accountSettingsService.createWebhook(req.params.userId, req.body)
    );
}

export async function deleteWebhook(req: Request, res: Response) {
  if (!(await accountSettingsService.deleteWebhook(req.params.userId, req.params.id))) {
    throw new AppError('Webhook not found', 404);
  }
  res.status(204).send();
}

export async function getBilling(_req: Request, res: Response) {
  res.status(200).json(await accountSettingsService.getBilling());
}
