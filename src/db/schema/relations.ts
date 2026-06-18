import { relations } from "drizzle-orm";

import { user } from "./auth";
import { generatedDocs } from "./generated-docs";
import { projects } from "./projects";
import { reviewCycles } from "./review-cycles";
import { wins } from "./wins";

export const userRelations = relations(user, ({ many }) => ({
  projects: many(projects),
  wins: many(wins),
  reviewCycles: many(reviewCycles),
  generatedDocs: many(generatedDocs),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(user, { fields: [projects.userId], references: [user.id] }),
  wins: many(wins),
}));

export const reviewCyclesRelations = relations(reviewCycles, ({ one, many }) => ({
  user: one(user, { fields: [reviewCycles.userId], references: [user.id] }),
  wins: many(wins),
}));

export const winsRelations = relations(wins, ({ one }) => ({
  user: one(user, { fields: [wins.userId], references: [user.id] }),
  project: one(projects, {
    fields: [wins.projectId],
    references: [projects.id],
  }),
  reviewCycle: one(reviewCycles, {
    fields: [wins.reviewCycleId],
    references: [reviewCycles.id],
  }),
}));

export const generatedDocsRelations = relations(generatedDocs, ({ one }) => ({
  user: one(user, { fields: [generatedDocs.userId], references: [user.id] }),
}));
