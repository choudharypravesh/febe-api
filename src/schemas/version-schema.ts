import { z } from 'zod';
import { IdSchema, PaginatedCollection, ResourceMetadata } from './common-schema';

/**
 * Abstracted core fields for Version
 */
export const VersionCore = {
  name: z.string().min(1).max(100),
  description: z.string().max(255).optional().nullable(),
  schemaJson: z.string().optional(),
  status: z.coerce.number().default(1),
  notes: z.string().optional(),
  domain: z.string().optional().nullable(),
  graphQlUrl: z.string().optional().nullable(),
  restUrl: z.string().optional().nullable(),
};

const versionRestFields = {
  projectId: IdSchema,
  ...VersionCore,
};

export const Version = {
  // Manual ID -> id transformation for single item
  ListItemRes: z.object({
    response: z.object({
      ID: IdSchema,
      ...versionRestFields,
      ...ResourceMetadata,
    }),
  }).transform((raw) => {
    const { ID, ...rest } = raw.response;
    return { id: ID, ...rest };
  }),

  // Manual ID -> id transformation for list
  ListRes: PaginatedCollection(
    z.object({
      ID: IdSchema,
      ...versionRestFields,
      ...ResourceMetadata,
    }).transform(({ ID, ...rest }) => ({
      id: ID,
      ...rest,
    }))
  ),

  List: z.object({
    projectId: IdSchema,
    status: z.coerce.number().int().optional(),
    rows: z.coerce.number().int().min(1).default(10),
    start: z.coerce.number().int().min(0).default(0),
    sort: z.string().optional()
  }),

  Create: z.object(versionRestFields),

  Publish: z.object({
    id: IdSchema,
    settingsId: IdSchema,
    projectId: IdSchema,
    projectName: z.string(),
    applicationAlias: z.string().trim().min(1).max(100),
    domain: z.literal('api.febecloud.com'),
    schemaJson: z.string(),
    transformedJson: z
      .record(z.string(), z.any())
      .refine((obj) => Object.keys(obj).length > 0, {
        message: "transformedJson cannot be an empty object",
      }),
    incrementType: z.union([z.literal('major'), z.literal('minor'), z.literal('patch')]).default('major')
  }),

  Deploy: z.object({
    settingsId: IdSchema,
    projectId: IdSchema,
    projectName: z.string().trim().min(1).max(100),
    runtimeVersionId: IdSchema,
    selectedConfigId: IdSchema,
    replicas: z.coerce.number().int().min(1).max(100),
    replicaMemory: z.enum(['2 GB', '4 GB', '6 GB', '8 GB']).optional(),
    deploymentModel: z.enum(['rolling', 'recreate']),
    releaseChannel: z.enum(['lts', 'stable', 'edge']).default('lts'),
    applicationName: z.string().trim().min(1).max(255).optional(),
    applicationAlias: z.string().trim().min(1).max(100),
    domain: z.literal('api.febecloud.com'),
  }),

  Update: z.object({
    id: IdSchema,
    ...versionRestFields,
    name: z.string().optional(), // override name field to be optional in Update
  }).transform(({ id, ...rest }) => ({
    ID: id,
    ...rest,
  })),

  DeleteRes: z.object({
    responseMessage: z.string(),
  }).transform(data => ({
    message: data.responseMessage
  })),
};

// GraphQL Composition using manual transforms
export const VersionGqlItem = z.object({
  ID: IdSchema,
  ...VersionCore,
}).transform(({ ID, ...rest }) => ({
  id: ID,
  ...rest,
}));

export type VersionListReq = z.infer<typeof Version.List>;
export type VersionCreateReq = z.infer<typeof Version.Create>;
export type VersionUpdateReq = z.input<typeof Version.Update>;
