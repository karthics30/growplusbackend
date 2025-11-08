import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { License } from './license.entity';
import { Module } from 'modules/RBAC/menu-creator/entities/module.entity';

@Entity({ schema: 'license', name: 'licenseModule' })
export class LicenseModule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  licenseId: number;

  @Column()
  moduleId: number;

  @ManyToOne(() => License, (license) => license.moduleMappings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'licenseId' })
  license: License;

  @ManyToOne(() => Module, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'moduleId' })
  module: Module;
}
