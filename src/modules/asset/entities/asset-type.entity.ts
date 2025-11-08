import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Asset } from './asset.entity'; // import the Asset entity
import { Organization } from 'modules/organization/entities/organization.entity';

@Entity({ schema: 'master', name: 'assetTypes' })
export class AssetType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: '255' })
  assetName: string;

  @Column({ type: 'varchar', length: '255' })
  assetDescription: string;

  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'date' })
  createdAt: Date;

  @ManyToOne(() => Organization, (organization) => organization.assetType)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;
}
