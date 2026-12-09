import { z } from 'zod';

// Team validation schemas
export const teamCreateSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Team ID must be a valid UUID').optional(),
  name: z.string()
    .min(1, 'Team name is required')
    .max(100, 'Team name must be less than 100 characters')
    .trim(),
  isOpponent: z.boolean().optional().default(false),
  homeKitPrimary: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Home primary color must be a valid hex color')
    .optional(),
  homeKitSecondary: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Home secondary color must be a valid hex color')
    .optional(),
  awayKitPrimary: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Away primary color must be a valid hex color')
    .optional(),
  awayKitSecondary: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Away secondary color must be a valid hex color')
    .optional(),
  logoUrl: z.string()
    .url('Logo URL must be a valid URL')
    .optional()
});

export const teamUpdateSchema = teamCreateSchema.omit({ isOpponent: true }).partial();

// Player validation schemas
export const playerCreateSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Player ID must be a valid UUID').optional(),
  name: z.string()
    .min(1, 'Player name is required')
    .max(100, 'Player name must be less than 100 characters')
    .trim(),
  squadNumber: z.number()
    .int('Squad number must be an integer')
    .min(1, 'Squad number must be at least 1')
    .max(99, 'Squad number must be less than 100')
    .optional(),
  preferredPosition: z.string()
    .max(10, 'Position code must be less than 10 characters')
    .optional(),
  dateOfBirth: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format')
    .optional(),
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
});

export const playerUpdateSchema = playerCreateSchema.partial();

// Season validation schemas
const seasonBaseSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Season ID must be a valid UUID').optional(),
  label: z.string()
    .min(1, 'Season label is required')
    .max(50, 'Season label must be less than 50 characters')
    .trim(),
  startDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
  endDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format'),
  isCurrent: z.boolean()
    .optional()
    .default(false),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
});

export const seasonCreateSchema = seasonBaseSchema.refine(
  (data) => new Date(data.startDate + 'T00:00:00.000Z') < new Date(data.endDate + 'T00:00:00.000Z'),
  {
    message: 'Start date must be before end date',
    path: ['endDate']
  }
);

export const seasonUpdateSchema = seasonBaseSchema.partial().refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate + 'T00:00:00.000Z') < new Date(data.endDate + 'T00:00:00.000Z');
    }
    return true;
  },
  {
    message: 'Start date must be before end date',
    path: ['endDate']
  }
);

// Match validation schemas
export const matchQuickStartSchema = z.object({
  myTeamId: z.string().uuid('My team ID must be a valid UUID').optional(),
  myTeamName: z.string().min(1, 'My team name is required if no team ID provided').max(100).trim().optional(),
  opponentName: z.string().max(100).trim().optional(),
  isHome: z.boolean({ required_error: 'isHome is required' }),
  kickoffTime: z.string().datetime().optional(),
  seasonId: z.string().uuid().optional(),
  seasonLabel: z.string().max(50).trim().optional(),
  competition: z.string().max(100).optional(),
  venue: z.string().max(100).optional(),
  durationMinutes: z.number().int().min(1).max(200).optional(),
  periodFormat: z.enum(['quarter', 'half', 'whole']).optional()
}).refine(data => !!data.myTeamId || !!data.myTeamName, {
  message: 'Provide either myTeamId or myTeamName',
  path: ['myTeamId']
});

export const matchCreateSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Match ID must be a valid UUID').optional(),
  seasonId: z.string().uuid('Season ID must be a valid UUID'),
  kickoffTime: z.string().datetime('Kickoff time must be a valid ISO date'),
  homeTeamId: z.string().uuid('Home team ID must be a valid UUID'),
  awayTeamId: z.string().uuid('Away team ID must be a valid UUID'),
  competition: z.string().max(100).optional(),
  venue: z.string().max(100).optional(),
  durationMinutes: z.number().int().min(1).max(200).optional(),
  periodFormat: z.enum(['quarter', 'half', 'third', 'whole']).optional(),
  homeScore: z.number().int().min(0).optional(),
  awayScore: z.number().int().min(0).optional(),
  notes: z.string().max(1000).optional()
});

export const matchUpdateSchema = z.object({
  seasonId: z.string().uuid().optional(),
  kickoffTime: z.string().datetime().optional(),
  homeTeamId: z.string().uuid().optional(),
  awayTeamId: z.string().uuid().optional(),
  competition: z.string().max(100).optional(),
  venue: z.string().max(100).optional(),
  durationMinutes: z.number().int().min(1).max(200).optional(),
  periodFormat: z.enum(['quarter', 'half', 'third', 'whole']).optional(),
  homeScore: z.number().int().min(0).optional(),
  awayScore: z.number().int().min(0).optional(),
  notes: z.string().max(1000).optional()
});

// Event validation schemas
export const eventCreateSchema = z.object({
  id: z.string()
    .uuid('Event ID must be a valid UUID')
    .optional(),
  matchId: z.string()
    .uuid('Match ID must be a valid UUID'),
  kind: z.enum([
    'goal', 'assist', 'key_pass', 'save', 'interception',
    'tackle', 'foul', 'penalty', 'free_kick', 'ball_out', 'own_goal',
    'formation_change', 'yellow_card', 'red_card', 'corner', 'offside',
    'shot_on_target', 'shot_off_target', 'clearance', 'block', 'cross', 'header'
  ]),
  teamId: z.string()
    .uuid('Team ID must be a valid UUID'),
  playerId: z.string()
    .uuid('Player ID must be a valid UUID')
    .nullable()
    .optional(),
  periodNumber: z.number()
    .int('Period number must be an integer')
    .min(1, 'Period number must be at least 1')
    .max(4, 'Period number must be at most 4')
    .optional(),
  clockMs: z.number()
    .int('Clock time must be an integer')
    .min(0, 'Clock time cannot be negative')
    .optional(),
  notes: z.string()
    .max(500, 'Notes must be less than 500 characters')
    .optional(),
  sentiment: z.number()
    .int('Sentiment must be an integer')
    .min(-3, 'Sentiment must be between -3 and 3')
    .max(3, 'Sentiment must be between -3 and 3')
    .optional()
});

export const eventUpdateSchema = z.object({
  matchId: z.string()
    .uuid('Match ID must be a valid UUID')
    .optional(),
  kind: z.enum([
    'goal', 'assist', 'key_pass', 'save', 'interception',
    'tackle', 'foul', 'penalty', 'free_kick', 'ball_out', 'own_goal',
    'formation_change', 'yellow_card', 'red_card', 'corner', 'offside',
    'shot_on_target', 'shot_off_target', 'clearance', 'block', 'cross', 'header'
  ]).optional(),
  teamId: z.string().uuid().optional(),
  playerId: z.string().uuid().nullable().optional(),
  periodNumber: z.number().int().min(1).max(4).optional(),
  clockMs: z.number().int().min(0).optional(),
  notes: z.string().max(500).optional(),
  sentiment: z.number().int().min(-3).max(3).optional()
});

// Pagination and query schemas
export const paginationSchema = z.object({
  page: z.string()
    .transform(val => parseInt(val, 10))
    .refine(val => val > 0, 'Page must be greater than 0')
    .optional()
    .default('1'),
  limit: z.string()
    .transform(val => parseInt(val, 10))
    .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
    .optional()
    .default('25'),
  search: z.string()
    .max(100, 'Search term must be less than 100 characters')
    .optional()
});

export const uuidParamSchema = z.object({
  id: z.string().uuid('ID must be a valid UUID')
});

// Award validation schemas
const awardCreateBaseSchema = z.object({
  // IDs or natural keys
  seasonId: z.string().uuid('Season ID must be a valid UUID').optional(),
  seasonLabel: z.string().min(1, 'Season label is required if no seasonId provided').max(50).trim().optional(),
  playerId: z.string().uuid('Player ID must be a valid UUID').optional(),
  playerName: z.string().min(1, 'Player name is required if no playerId provided').max(100).trim().optional(),
  // Common
  category: z.string()
    .min(1, 'Award category is required')
    .max(100, 'Award category must be less than 100 characters')
    .trim(),
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
});

export const awardCreateSchema = awardCreateBaseSchema
  .refine(data => !!(data.seasonId || data.seasonLabel), {
    message: 'Provide either seasonId or seasonLabel',
    path: ['seasonId']
  })
  .refine(data => !!(data.playerId || data.playerName), {
    message: 'Provide either playerId or playerName',
    path: ['playerId']
  })
  .refine(data => !(data.seasonId && data.seasonLabel), {
    message: 'Provide only one of seasonId or seasonLabel',
    path: ['seasonId']
  })
  .refine(data => !(data.playerId && data.playerName), {
    message: 'Provide only one of playerId or playerName',
    path: ['playerId']
  });

export const awardUpdateSchema = awardCreateBaseSchema.partial();

// Match Award validation schemas
const matchAwardCreateBaseSchema = z.object({
  // IDs or natural keys
  matchId: z.string().uuid('Match ID must be a valid UUID').optional(),
  homeTeamName: z.string().min(1).trim().optional(),
  awayTeamName: z.string().min(1).trim().optional(),
  kickoffTime: z.string().datetime('Kickoff time must be a valid ISO date').optional(),
  playerId: z.string().uuid('Player ID must be a valid UUID').optional(),
  playerName: z.string().min(1).max(100).trim().optional(),
  // Common
  category: z.string()
    .min(1, 'Award category is required')
    .max(100, 'Award category must be less than 100 characters')
    .trim(),
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
});

export const matchAwardCreateSchema = matchAwardCreateBaseSchema
  .refine(data => !!(data.matchId || (data.homeTeamName && data.awayTeamName && data.kickoffTime)), {
    message: 'Provide either matchId or (homeTeamName, awayTeamName, kickoffTime)',
    path: ['matchId']
  })
  .refine(data => !(data.matchId && (data.homeTeamName || data.awayTeamName || data.kickoffTime)), {
    message: 'Provide only one of matchId or match natural keys',
    path: ['matchId']
  })
  .refine(data => !!(data.playerId || data.playerName), {
    message: 'Provide either playerId or playerName',
    path: ['playerId']
  })
  .refine(data => !(data.playerId && data.playerName), {
    message: 'Provide only one of playerId or playerName',
    path: ['playerId']
  });

export const matchAwardUpdateSchema = matchAwardCreateBaseSchema.partial();

// Lineup validation schemas
// Shirt worn for one lineup stint; shirts can change between matches.
const shirtNumberSchema = z.number()
  .int('Shirt number must be a whole number')
  .min(0, 'Shirt number cannot be negative')
  .max(99, 'Shirt number must be 99 or less');

export const lineupCreateSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Lineup ID must be a valid UUID').optional(),
  matchId: z.string().uuid('Match ID must be a valid UUID'),
  playerId: z.string().uuid('Player ID must be a valid UUID'),
  startMinute: z.number()
    .min(0, 'Start minute cannot be negative')
    .max(300, 'Start minute must be reasonable'),
  endMinute: z.number()
    .min(0, 'End minute cannot be negative')
    .max(300, 'End minute must be reasonable')
    .optional(),
  position: z.string()
    .min(1, 'Position is required')
    .max(10, 'Position code must be less than 10 characters')
    .trim(),
  pitchX: z.number()
    .min(0, 'Pitch X coordinate must be between 0 and 100')
    .max(100, 'Pitch X coordinate must be between 0 and 100')
    .optional(),
  pitchY: z.number()
    .min(0, 'Pitch Y coordinate must be between 0 and 100')
    .max(100, 'Pitch Y coordinate must be between 0 and 100')
    .optional(),
  shirtNumber: shirtNumberSchema.optional(),
  substitutionReason: z.string()
    .max(100, 'Substitution reason must be less than 100 characters')
    .optional()
});

export const lineupUpdateSchema = z.object({
  endMinute: z.number().min(0).max(300).optional(),
  position: z.string().min(1).max(10).trim().optional(),
  pitchX: z.number()
    .min(0, 'Pitch X coordinate must be between 0 and 100')
    .max(100, 'Pitch X coordinate must be between 0 and 100')
    .optional(),
  pitchY: z.number()
    .min(0, 'Pitch Y coordinate must be between 0 and 100')
    .max(100, 'Pitch Y coordinate must be between 0 and 100')
    .optional(),
  shirtNumber: shirtNumberSchema.nullable().optional(),
  substitutionReason: z.string()
    .max(100, 'Substitution reason must be less than 100 characters')
    .optional()
});

// Batch operation schemas
const MAX_BATCH_ITEMS = 50;

const eventBatchSchemaBase = z.object({
  create: z.array(eventCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Event ID must be a valid UUID'),
    data: eventUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Event ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

const applyTotalBatchCap = <T extends z.ZodTypeAny>(schema: T) =>
  (schema as any).superRefine((data: any, ctx: z.RefinementCtx) => {
    const total = (data.create?.length || 0) + (data.update?.length || 0) + (data.delete?.length || 0);
    if (total > MAX_BATCH_ITEMS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [],
        message: `Total batch operations cannot exceed ${MAX_BATCH_ITEMS}`
      });
    }
  }) as T;

export const eventBatchSchema = applyTotalBatchCap(eventBatchSchemaBase);

const lineupBatchSchemaBase = z.object({
  create: z.array(lineupCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Lineup ID must be a valid UUID'),
    data: lineupUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Lineup ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

export const lineupBatchSchema = applyTotalBatchCap(lineupBatchSchemaBase);

export const eventBatchByMatchSchema = applyTotalBatchCap(eventBatchSchemaBase.extend({
  matchId: z.string().uuid('Match ID must be a valid UUID')
})).superRefine((data, ctx) => {
  data.create.forEach((ev, index) => {
    if (ev.matchId !== data.matchId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['create', index, 'matchId'],
        message: 'matchId must match the batch matchId'
      });
    }
  });
});

export const lineupBatchByMatchSchema = applyTotalBatchCap(lineupBatchSchemaBase.extend({
  matchId: z.string().uuid('Match ID must be a valid UUID')
})).superRefine((data, ctx) => {
  data.create.forEach((lu, index) => {
    if (lu.matchId !== data.matchId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['create', index, 'matchId'],
        message: 'matchId must match the batch matchId'
      });
    }
  });
});

// Match-specific validation schemas
export const matchQuickEventSchema = z.object({
  kind: z.enum([
    'goal', 'assist', 'key_pass', 'save', 'interception',
    'tackle', 'foul', 'penalty', 'free_kick', 'ball_out', 'own_goal',
    'formation_change', 'yellow_card', 'red_card', 'corner', 'offside',
    'shot_on_target', 'shot_off_target', 'clearance', 'block', 'cross', 'header'
  ]),
  teamId: z.string().uuid('Team ID must be a valid UUID'),
  playerId: z.string().uuid('Player ID must be a valid UUID').nullable().optional(),
  periodNumber: z.number().int().min(1).max(4).optional(),
  clockMs: z.number().int().min(0).optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
  sentiment: z.number().int().min(-3).max(3).optional()
});

export const matchShareSchema = z.object({
  expiresInMinutes: z.number().int().min(1).max(60 * 24 * 30).optional() // up to 30 days
});

export const lineupSubstitutionSchema = z.object({
  playerOffId: z.string().uuid('playerOffId must be a valid UUID'),
  playerOnId: z.string().uuid('playerOnId must be a valid UUID'),
  position: z.string().min(1).max(10).trim(),
  currentTime: z.number().min(0),
  substitutionReason: z.string().max(100, 'Substitution reason must be less than 100 characters').optional(),
  shirtNumber: shirtNumberSchema.optional()
});

// Player Teams validation schemas
export const playerTeamCreateSchema = z.object({
  /** Optional client-generated UUID for local-first sync */
  id: z.string().uuid('Player-team ID must be a valid UUID').optional(),
  // UUID-based fields
  playerId: z.string().uuid('Player ID must be a valid UUID').optional(),
  teamId: z.string().uuid('Team ID must be a valid UUID').optional(),
  // Natural key fields
  playerName: z.string().min(1, 'Player name is required').max(100, 'Player name must be less than 100 characters').optional(),
  teamName: z.string().min(1, 'Team name is required').max(100, 'Team name must be less than 100 characters').optional(),
  // Common fields
  startDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
  endDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format')
    .optional(),
  isActive: z.boolean().optional().default(true)
}).refine(
  (data) => {
    // Must have either UUID pair or natural key pair, but not both
    const hasUUIDs = data.playerId && data.teamId;
    const hasNaturalKeys = data.playerName && data.teamName;
    return (hasUUIDs && !hasNaturalKeys) || (!hasUUIDs && hasNaturalKeys);
  },
  {
    message: 'Must provide either (playerId + teamId) or (playerName + teamName), but not both',
    path: ['playerId']
  }
);

export const playerTeamUpdateSchema = z.object({
  endDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format')
    .optional(),
  isActive: z.boolean().optional()
});

const playerTeamBatchSchemaBase = z.object({
  create: z.array(playerTeamCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Player-team relationship ID must be a valid UUID'),
    data: playerTeamUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Player-team relationship ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

export const playerTeamBatchSchema = applyTotalBatchCap(playerTeamBatchSchemaBase);

// Awards batch operation schemas
const awardBatchSchemaBase = z.object({
  create: z.array(awardCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Award ID must be a valid UUID'),
    data: awardUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Award ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

export const awardBatchSchema = applyTotalBatchCap(awardBatchSchemaBase);

const matchAwardBatchSchemaBase = z.object({
  create: z.array(matchAwardCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Match Award ID must be a valid UUID'),
    data: matchAwardUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Match Award ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

export const matchAwardBatchSchema = applyTotalBatchCap(matchAwardBatchSchemaBase);

// Players batch operation schemas
const playerBatchSchemaBase = z.object({
  create: z.array(playerCreateSchema)
    .max(MAX_BATCH_ITEMS, `Create operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  update: z.array(z.object({
    id: z.string().uuid('Player ID must be a valid UUID'),
    data: playerUpdateSchema
  }))
    .max(MAX_BATCH_ITEMS, `Update operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([]),
  delete: z.array(z.string().uuid('Player ID must be a valid UUID'))
    .max(MAX_BATCH_ITEMS, `Delete operations cannot exceed ${MAX_BATCH_ITEMS}`)
    .optional()
    .default([])
});

export const playerBatchSchema = applyTotalBatchCap(playerBatchSchemaBase);

// Default lineup validation schemas
const formationPlayerSchema = z.object({
  playerId: z.string().uuid('Player ID must be a valid UUID'),
  position: z.string()
    .min(1, 'Position is required')
    .max(10, 'Position code must be less than 10 characters')
    .trim(),
  pitchX: z.number()
    .min(0, 'Pitch X coordinate must be between 0 and 100')
    .max(100, 'Pitch X coordinate must be between 0 and 100'),
  pitchY: z.number()
    .min(0, 'Pitch Y coordinate must be between 0 and 100')
    .max(100, 'Pitch Y coordinate must be between 0 and 100')
});

export const defaultLineupCreateSchema = z.object({
  teamId: z.string().uuid('Team ID must be a valid UUID'),
  formation: z.array(formationPlayerSchema)
    .min(1, 'Formation must contain at least one player')
    .max(11, 'Formation cannot contain more than 11 players')
    .refine(
      (formation) => {
        const playerIds = formation.map(p => p.playerId);
        const uniquePlayerIds = new Set(playerIds);
        return playerIds.length === uniquePlayerIds.size;
      },
      {
        message: 'Formation cannot contain duplicate players'
      }
    )
});

export const defaultLineupUpdateSchema = z.object({
  formation: z.array(formationPlayerSchema)
    .min(1, 'Formation must contain at least one player')
    .max(11, 'Formation cannot contain more than 11 players')
    .refine(
      (formation) => {
        const playerIds = formation.map(p => p.playerId);
        const uniquePlayerIds = new Set(playerIds);
        return playerIds.length === uniquePlayerIds.size;
      },
      {
        message: 'Formation cannot contain duplicate players'
      }
    )
    .optional()
});

export const defaultLineupValidateSchema = z.object({
  formation: z.array(formationPlayerSchema)
    .min(1, 'Formation must contain at least one player')
    .max(11, 'Formation cannot contain more than 11 players')
    .refine(
      (formation) => {
        const playerIds = formation.map(p => p.playerId);
        return playerIds.length === new Set(playerIds).size;
      },
      { message: 'Formation cannot contain duplicate players' }
    )
});

const formationChangePlayerSchema = z.object({
  id: z.string().uuid('Player ID must be a valid UUID'),
  name: z.string().max(100, 'Player name must be less than 100 characters').optional().default(''),
  squadNumber: z.number().int().min(0).max(99).nullable().optional(),
  preferredPosition: z.string().max(10, 'Position code must be less than 10 characters').nullable().optional(),
  position: z.object({
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100)
  })
});

export const matchFormationChangeSchema = z.object({
  startMin: z.number().min(0).max(500),
  formation: z.object({
    players: z.array(formationChangePlayerSchema)
      .min(1, 'Formation must contain at least one player')
      .max(11, 'Formation cannot contain more than 11 players')
      .refine(
        (players) => players.length === new Set(players.map(p => p.id)).size,
        { message: 'Formation cannot contain duplicate players' }
      )
  }),
  reason: z.string().max(100, 'Reason must be less than 100 characters').nullable().optional(),
  eventId: z.string().uuid('Event ID must be a valid UUID').optional()
});

const playingSecondsSchema = z.number().int().nonnegative().max(2147483647);

export const matchStateReplaySchema = z.object({
  status: z.enum(['SCHEDULED', 'LIVE', 'PAUSED', 'COMPLETED']),
  totalElapsedSeconds: playingSecondsSchema,
  currentPeriod: z.number().int().min(1).max(10).nullable().optional(),
  currentPeriodType: z.enum(['REGULAR', 'EXTRA_TIME', 'PENALTY_SHOOTOUT']).nullable().optional(),
  activeSince: z.string().datetime().optional(),
  matchStartedAt: z.string().datetime().optional(),
  matchEndedAt: z.string().datetime().optional(),
});

// Match state management validation schemas
export const matchStartSchema = z.object({
  notes: z.string()
    .max(500, 'Start notes must be less than 500 characters')
    .optional()
});

export const matchPauseSchema = z.object({
  totalElapsedSeconds: playingSecondsSchema.optional(),
  reason: z.string()
    .max(500, 'Pause reason must be less than 500 characters')
    .optional()
});

export const matchResumeSchema = z.object({
  totalElapsedSeconds: playingSecondsSchema.optional(),
  notes: z.string()
    .max(500, 'Resume notes must be less than 500 characters')
    .optional()
});

export const matchCompleteSchema = z.object({
  totalElapsedSeconds: playingSecondsSchema.optional(),
  finalScore: z.object({
    home: z.number()
      .int('Home score must be an integer')
      .min(0, 'Home score cannot be negative'),
    away: z.number()
      .int('Away score must be an integer')
      .min(0, 'Away score cannot be negative')
  }).optional(),
  notes: z.string()
    .max(500, 'Completion notes must be less than 500 characters')
    .optional()
});

export const matchCancelSchema = z.object({
  reason: z.string()
    .max(500, 'Cancellation reason must be less than 500 characters')
    .optional()
    .default('No reason provided')
});

export const matchPostponeSchema = z.object({
  reason: z.string()
    .min(1, 'Postponement reason is required')
    .max(500, 'Postponement reason must be less than 500 characters'),
  newKickoffTime: z.string()
    .datetime('New kickoff time must be a valid ISO date')
    .optional()
});

// Match periods validation schemas
export const periodStartSchema = z.object({
  periodType: z.enum(['regular', 'extra_time', 'penalty_shootout'])
    .optional()
    .default('regular'),
  notes: z.string()
    .max(500, 'Period start notes must be less than 500 characters')
    .optional()
});

export const periodEndSchema = z.object({
  reason: z.string()
    .max(500, 'End reason must be less than 500 characters')
    .optional(),
  actualDurationSeconds: z.number()
    .int('Duration must be an integer')
    .min(0, 'Duration cannot be negative')
    .max(7200, 'Duration cannot exceed 2 hours')
    .optional()
});

// Period import schema for importing periods with preserved timestamps (guest data import)
export const periodImportSchema = z.object({
  periodNumber: z.number()
    .int('Period number must be an integer')
    .min(1, 'Period number must be at least 1')
    .max(10, 'Period number must be at most 10'),
  periodType: z.enum(['REGULAR', 'EXTRA_TIME', 'PENALTY_SHOOTOUT']),
  startedAt: z.string()
    .datetime('startedAt must be a valid ISO date'),
  endedAt: z.string()
    .datetime('endedAt must be a valid ISO date')
    .optional(),
  durationSeconds: z.number()
    .int('Duration must be an integer')
    .min(0, 'Duration cannot be negative')
    .max(2147483647)
    .optional()
});
