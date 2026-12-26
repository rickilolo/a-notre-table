import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const recipes=sqliteTable('recipes',{id:text('id').primaryKey(),body:text('body').notNull(),rev:integer('rev').notNull()});
export const history=sqliteTable('history',{key:text('key').primaryKey(),id:text('id').notNull(),body:text('body').notNull(),rev:integer('rev').notNull()});
