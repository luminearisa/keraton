import { pgTable, uuid, jsonb, timestamp } from 'drizzle-orm/pg-core';
export const journeys = pgTable('journeys', {
 id: uuid('id').primaryKey(),
 state: jsonb('state').notNull(),
 saved: timestamp('saved').notNull().defaultNow()
});
