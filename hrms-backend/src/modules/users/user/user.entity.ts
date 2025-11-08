import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Role } from '../../RBAC/role/entities/role.entity';
import { Employee } from 'modules/employee/entities/employee.entity';

@Entity({ schema: 'auth', name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  salt: string;

  @Column({ type: 'varchar', length: 50 })
  email?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'int', nullable: true })
  isUpdated: number;

  // Foreign key to the Role entity
  @ManyToOne(() => Role, (role) => role.id)
  @JoinColumn({ name: 'role_id' }) // This specifies the foreign key column name in the User table
  role: Role;
}
