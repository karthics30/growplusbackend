import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { AssetType } from '../../asset/entities/asset-type.entity'; // Import the Asset entity
import { Organization } from 'modules/organization/entities/organization.entity';

@Entity({ schema: 'master', name: 'inventory' })
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  assetName: string;

  // Foreign key relationship with Asset
  @ManyToOne(() => AssetType, { nullable: false })
  @JoinColumn({ name: 'assetTypeId' }) // This will create the assetId foreign key column
  asset: AssetType;

  @Column({ type: 'varchar', length: 255 })
  make: string;

  @Column({ type: 'varchar', length: 255 })
  model: string;

  @Column({ type: 'varchar', length: 255 })
  vendor: string;

  @Column({ type: 'date' })
  dateOfPurchase: Date;

  @Column({ type: 'varchar', length: 255, default: 'Active' })
  status: string;

  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @Column({ type: 'varchar', length: 255 })
  serialNumber: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @CreateDateColumn({ type: 'date' })
  createdAt: Date;

  @ManyToOne(() => Organization, (organization) => organization.inventory)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;
}
