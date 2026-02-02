import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { VectorType } from 'pgvector/mikro-orm';

@Entity()
export class Board {
  @PrimaryKey()
  id!: string;

  @Property()
  title!: string;

  @Property()
  content!: string;

  @Property({ type: VectorType, lazy: true })
  embedding?: number[];

  @Property()
  createdAt!: string;

  @Property({ onUpdate: () => new Date().toISOString() })
  updatedAt!: string;
}
