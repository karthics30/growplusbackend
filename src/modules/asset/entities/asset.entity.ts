import { Employee } from 'modules/employee/entities/employee.entity';
import { Inventory } from 'modules/inventory/entities/inventory.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ schema: 'master', name: 'assets' })
export class Asset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  employeeId: string;

  @Column({ type: 'varchar', length: '255' })
  assetName: string;

  @Column({ type: 'varchar', length: '255' })
  assetType: string;

  @Column({ type: 'varchar', length: '255' })
  serialNumber: string;

  @Column({ type: 'varchar', length: '255' })
  status: string;

  @Column({ type: 'date' })
  givenOn: Date;

  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @Column({ type: 'date', nullable: true })
  returnedOn: Date;

  @ManyToOne(() => Employee, (employee) => employee.asset)
  @JoinColumn({ name: 'empId' })
  empId: Employee;

  @ManyToOne(() => Organization, (organization) => organization.asset)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;

  @ManyToOne(() => Inventory, { eager: true }) // Eager loading if needed
  @JoinColumn({ name: 'inventoryId' }) // This will create the foreign key column 'inventoryId'
  inventory: Inventory; // Reference to the Inventory entity
}
