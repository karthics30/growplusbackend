import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { LicenseModule } from './licenseModule.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Entity({ schema: 'license', name: 'license' })
export class License {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'int' }) // Use 'int' instead of 'number'
  period: number;

  @Column({ type: 'int' }) // Use 'int' instead of 'number'
  rate: number;

  @Column({ type: 'int' }) // Use 'int' instead of 'number'
  numberOfEmployees: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => LicenseModule, (map) => map.license)
  moduleMappings: LicenseModule[];

  // @OneToMany(() => Organization, (map) => map.license)
  // organizationLicense: Organization[];
}
