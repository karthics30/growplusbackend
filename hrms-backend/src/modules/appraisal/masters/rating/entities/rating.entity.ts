import { Organization } from 'modules/organization/entities/organization.entity';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ schema: 'master', name: 'ratingMasters' })
export class Rating {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ratingNumber: number;

  @Column()
  description: string;

  @ManyToOne(() => Organization, (organization) => organization.rating)
  organization: Organization;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_on: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_on: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
