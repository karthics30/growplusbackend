import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Attendance } from 'modules/attendance/attendance/entities/attendance.entity';

@Entity({ schema: 'employees', name: 'attendance_status' })
export class AttendanceStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attendance_id: number;

  @ManyToOne(() => Attendance, (attendance) => attendance.id)
  @JoinColumn({ name: 'attendance_id' })
  attendance: Attendance;

  @Column()
  status_type: string; // e.g., 'active', 'break', 'away', 'busy', 'offline'

  @Column({ type: 'timestamp', nullable: true })
  in_time: Date; // Start time for each status

  @Column({ type: 'timestamp', nullable: true })
  out_time: Date; // End time for each status

  @Column({ type: 'int', nullable: true })
  duration: number; // Duration of time spent in this status (in seconds)

  // Example helper method to calculate duration based on in_time and out_time
  calculateDuration(): number | null {
    if (this.in_time && this.out_time) {
      const durationInMilliseconds =
        this.out_time.getTime() - this.in_time.getTime();
      return Math.floor(durationInMilliseconds / 1000); // Convert to seconds
    }
    return null;
  }
}
