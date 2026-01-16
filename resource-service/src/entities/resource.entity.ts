import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn } from 'typeorm';
import { TimeSlot } from './timeslot.entity';

@Entity()
export class Resource {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column()
  capacity: number;

  @Column()
  location: string;

  @OneToMany(() => TimeSlot, timeslot => timeslot.resource, { cascade: true })
  @JoinColumn()
  timeSlots: TimeSlot[];
}