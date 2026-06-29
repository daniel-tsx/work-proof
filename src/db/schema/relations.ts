import { relations } from "drizzle-orm";

import { user } from "./auth";
import { subscriptions } from "./billing";
import { generatedDocs } from "./generated-docs";
import { goals } from "./goals";
import { learningEntries } from "./learning";
import { profiles } from "./profiles";
import { projects } from "./projects";
import { reviewCycles } from "./review-cycles";
import { rubrics } from "./rubrics";
import { wins } from "./wins";

export const userRelations = relations(user, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [user.id],
    references: [profiles.userId],
  }),
  subscription: one(subscriptions, {
    fields: [user.id],
    references: [subscriptions.userId],
  }),
  projects: many(projects),
  wins: many(wins),
  reviewCycles: many(reviewCycles),
  rubrics: many(rubrics),
  goals: many(goals),
  learningEntries: many(learningEntries),
  generatedDocs: many(generatedDocs),
}));

export const rubricsRelations = relations(rubrics, ({ one }) => ({
  user: one(user, { fields: [rubrics.userId], references: [user.id] }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(user, { fields: [subscriptions.userId], references: [user.id] }),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(user, { fields: [profiles.userId], references: [user.id] }),
  defaultReviewCycle: one(reviewCycles, {
    fields: [profiles.defaultReviewCycleId],
    references: [reviewCycles.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(user, { fields: [projects.userId], references: [user.id] }),
  wins: many(wins),
}));

export const reviewCyclesRelations = relations(reviewCycles, ({ one, many }) => ({
  user: one(user, { fields: [reviewCycles.userId], references: [user.id] }),
  wins: many(wins),
  goals: many(goals),
}));

export const goalsRelations = relations(goals, ({ one, many }) => ({
  user: one(user, { fields: [goals.userId], references: [user.id] }),
  reviewCycle: one(reviewCycles, {
    fields: [goals.reviewCycleId],
    references: [reviewCycles.id],
  }),
  learningEntries: many(learningEntries),
}));

export const learningEntriesRelations = relations(learningEntries, ({ one }) => ({
  user: one(user, { fields: [learningEntries.userId], references: [user.id] }),
  goal: one(goals, { fields: [learningEntries.goalId], references: [goals.id] }),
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
