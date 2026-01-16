import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Resource } from './entities/resource.entity';
import { TimeSlot } from './entities/timeslot.entity';

@Injectable()
export class ResourceService {
  constructor(
    @InjectRepository(Resource)
    private resourceRepository: Repository<Resource>,
    @InjectRepository(TimeSlot)
    private timeSlotRepository: Repository<TimeSlot>,
  ) {}

  async findAll(): Promise<Resource[]> {
    return await this.resourceRepository.find({
      relations: ['timeSlots'],
    });
  }

  async findOne(id: string): Promise<Resource> {
    const resource = await this.resourceRepository.findOne({
      where: { id },
      relations: ['timeSlots'],
    });
    if (!resource) {
      throw new NotFoundException(`Resource with ID ${id} not found`);
    }
    return resource;
  }

  async create(resourceData: Partial<Resource>): Promise<Resource> {
    const resource = new Resource();
    Object.assign(resource, resourceData);
    
    // Create default time slots for the next 7 days
    const timeSlots = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(now);
      date.setDate(now.getDate() + i);
      
      // Create slots for 9 AM to 6 PM in 1-hour intervals
      for (let hour = 9; hour < 18; hour++) {
        const startTime = new Date(date);
        startTime.setHours(hour, 0, 0, 0);
        
        const endTime = new Date(date);
        endTime.setHours(hour + 1, 0, 0, 0);
        
        const timeSlot = new TimeSlot();
        timeSlot.startTime = startTime;
        timeSlot.endTime = endTime;
        timeSlot.isAvailable = true;
        timeSlots.push(timeSlot);
      }
    }
    
    resource.timeSlots = timeSlots;
    return await this.resourceRepository.save(resource);
  }

  async update(id: string, updateData: Partial<Resource>): Promise<Resource> {
    const resource = await this.resourceRepository.preload({
      id,
      ...updateData,
    });

    if (!resource) {
      throw new NotFoundException(`Resource with ID ${id} not found`);
    }

    return await this.resourceRepository.save(resource);
  }

  async remove(id: string): Promise<void> {
    const resource = await this.resourceRepository.findOne({ where: { id } });
    if (!resource) {
      throw new NotFoundException(`Resource with ID ${id} not found`);
    }
    await this.resourceRepository.remove(resource);
  }

  async checkAvailability(
    resourceId: string,
    startTime: Date,
    endTime: Date,
  ): Promise<boolean> {
    const overlappingSlots = await this.timeSlotRepository.find({
      where: {
        resourceId,
        isAvailable: true,
        startTime: Between(startTime, new Date(endTime.getTime() - 1)),
        endTime: Between(new Date(startTime.getTime() + 1), endTime),
      },
    });

    return overlappingSlots.length > 0;
  }

  async getAvailableTimeSlots(resourceId: string, startDate?: Date, endDate?: Date): Promise<TimeSlot[]> {
    const whereCondition: any = {
      resourceId,
      isAvailable: true,
    };

    if (startDate && endDate) {
      whereCondition.startTime = Between(startDate, endDate);
    } else {
      // Default: next 7 days
      const now = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(now.getDate() + 7);
      whereCondition.startTime = Between(now, nextWeek);
    }

    return await this.timeSlotRepository.find({
      where: whereCondition,
      order: {
        startTime: 'ASC',
      },
    });
  }
}