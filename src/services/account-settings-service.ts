import { createHash, randomBytes, randomUUID } from 'crypto';

export interface AccountProfile {
  fullName: string;
  email: string;
  username: string;
  avatarUrl: string | null;
  initials: string;
}

export interface NotificationPreference {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export interface ApiKey {
  id: string;
  name: string;
  keyPreview: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  active: boolean;
  secretPreview: string;
  createdAt: string;
}

export interface BillingSummary {
  plan: string;
  price: string;
  billingCycle: string;
  status: 'Active' | 'Inactive';
  usage: {
    apiRequests: string;
    projects: number;
    teamMembers: number;
  };
  paymentMethod: {
    brand: string;
    last4: string;
    expiry: string;
  } | null;
  invoices: Array<{
    id: string;
    date: string;
    amount: string;
    status: 'Paid' | 'Pending';
    downloadUrl: string | null;
  }>;
}

interface AccountSettingsRecord {
  profile: AccountProfile | null;
  notifications: NotificationPreference[];
  apiKeys: Array<ApiKey & { secretHash: string }>;
  webhooks: Array<Webhook & { secretHash: string }>;
}

const defaultNotifications: NotificationPreference[] = [
  {
    id: 'deployment-success',
    label: 'Deployment success',
    description: 'Notified when a deployment completes successfully',
    enabled: true,
  },
  {
    id: 'deployment-failures',
    label: 'Deployment failures',
    description: 'Notified when a deployment fails',
    enabled: true,
  },
  {
    id: 'schema-changes',
    label: 'Schema changes',
    description: 'Notified when a schema is published or updated',
    enabled: false,
  },
  {
    id: 'team-invitations',
    label: 'Team invitations',
    description: 'Notified when someone joins your organization',
    enabled: true,
  },
  {
    id: 'weekly-digest',
    label: 'Weekly digest',
    description: 'Summary of activity from the past week',
    enabled: false,
  },
];

export interface AccountSettingsRepository {
  get(userId: string): Promise<AccountSettingsRecord>;
  save(userId: string, record: AccountSettingsRecord): Promise<void>;
}

class InMemoryAccountSettingsRepository
  implements AccountSettingsRepository
{
  private records = new Map<string, AccountSettingsRecord>();

  async get(userId: string) {
    const existing = this.records.get(userId);
    if (existing) return structuredClone(existing);

    const record: AccountSettingsRecord = {
      profile: null,
      notifications: structuredClone(defaultNotifications),
      apiKeys: [],
      webhooks: [],
    };
    this.records.set(userId, structuredClone(record));
    return record;
  }

  async save(userId: string, record: AccountSettingsRecord) {
    this.records.set(userId, structuredClone(record));
  }
}

const repository: AccountSettingsRepository =
  new InMemoryAccountSettingsRepository();

function initials(fullName: string) {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export const accountSettingsService = {
  async getProfile(userId: string) {
    return (await repository.get(userId)).profile;
  },
  async updateProfile(
    userId: string,
    profile: Omit<AccountProfile, 'initials'>
  ) {
    const record = await repository.get(userId);
    record.profile = { ...profile, initials: initials(profile.fullName) };
    await repository.save(userId, record);
    return record.profile;
  },
  async getNotifications(userId: string) {
    return (await repository.get(userId)).notifications;
  },
  async updateNotifications(
    userId: string,
    notifications: NotificationPreference[]
  ) {
    const record = await repository.get(userId);
    record.notifications = notifications;
    await repository.save(userId, record);
    return notifications;
  },
  async listApiKeys(userId: string) {
    return (await repository.get(userId)).apiKeys.map(
      ({ secretHash: _secretHash, ...key }) => key
    );
  },
  async createApiKey(userId: string, name: string) {
    const record = await repository.get(userId);
    const secret = `febe_${randomBytes(24).toString('hex')}`;
    const key: ApiKey & { secretHash: string } = {
      id: randomUUID(),
      name,
      keyPreview: `${secret.slice(0, 12)}••••••••••••`,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      secretHash: createHash('sha256').update(secret).digest('hex'),
    };
    record.apiKeys.push(key);
    await repository.save(userId, record);
    const { secretHash: _secretHash, ...publicKey } = key;
    return { ...publicKey, secret };
  },
  async deleteApiKey(userId: string, id: string) {
    const record = await repository.get(userId);
    const nextKeys = record.apiKeys.filter((key) => key.id !== id);
    const deleted = nextKeys.length !== record.apiKeys.length;
    record.apiKeys = nextKeys;
    await repository.save(userId, record);
    return deleted;
  },
  async listWebhooks(userId: string) {
    return (await repository.get(userId)).webhooks.map(
      ({ secretHash: _secretHash, ...webhook }) => webhook
    );
  },
  async createWebhook(
    userId: string,
    input: Pick<Webhook, 'name' | 'url' | 'events'>
  ) {
    const record = await repository.get(userId);
    const secret = randomBytes(24).toString('hex');
    const webhook: Webhook & { secretHash: string } = {
      id: randomUUID(),
      ...input,
      active: true,
      secretPreview: `••••${secret.slice(-4)}`,
      createdAt: new Date().toISOString(),
      secretHash: createHash('sha256').update(secret).digest('hex'),
    };
    record.webhooks.push(webhook);
    await repository.save(userId, record);
    const { secretHash: _secretHash, ...publicWebhook } = webhook;
    return { ...publicWebhook, secret };
  },
  async deleteWebhook(userId: string, id: string) {
    const record = await repository.get(userId);
    const nextWebhooks = record.webhooks.filter(
      (webhook) => webhook.id !== id
    );
    const deleted = nextWebhooks.length !== record.webhooks.length;
    record.webhooks = nextWebhooks;
    await repository.save(userId, record);
    return deleted;
  },
  async getBilling(): Promise<BillingSummary> {
    return {
      plan: 'Starter',
      price: '$0/month',
      billingCycle: 'Billed monthly',
      status: 'Active',
      usage: {
        apiRequests: '0',
        projects: 0,
        teamMembers: 0,
      },
      paymentMethod: null,
      invoices: [],
    };
  },
};
