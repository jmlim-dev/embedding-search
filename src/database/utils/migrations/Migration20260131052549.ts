import { Migration } from '@mikro-orm/migrations';

export class Migration20260131052549 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create extension if not exists vector;`);
    this.addSql(`create table "board" ("id" text not null, "title" text not null, "content" text not null, "embedding" vector not null, "created_at" text not null, "updated_at" text not null, constraint "board_pkey" primary key ("id"));`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "board" cascade;`);
  }

}
