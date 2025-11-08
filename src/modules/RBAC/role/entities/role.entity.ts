import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { RolePermission } from './role-permission.entity';
import { SelfAppraisal } from 'modules/appraisal/self-appraisal/entities/self-appraisal.entity';
import { Notification } from 'modules/notification/entities/notification.entity';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({ default: 1 })
  activeFlag: number;

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
  permissions: RolePermission[];

  @OneToMany(() => SelfAppraisal, (self) => self.role)
  selfAppraisal: SelfAppraisal[];

  @OneToMany(() => Notification, (notification) => notification.role)
  notification: Notification[];
}
