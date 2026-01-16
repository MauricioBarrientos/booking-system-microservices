import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ResourceService } from './resource.service';
import { Resource } from './entities/resource.entity';
import { TimeSlot } from './entities/timeslot.entity';

@Controller('resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Get()
  async findAll(): Promise<Resource[]> {
    return await this.resourceService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Resource> {
    return await this.resourceService.findOne(id);
  }

  @Post()
  async create(@Body() resourceData: Partial<Resource>): Promise<Resource> {
    return await this.resourceService.create(resourceData);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<Resource>,
  ): Promise<Resource> {
    return await this.resourceService.update(id, updateData);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.resourceService.remove(id);
  }

  @Get(':id/available-timeslots')
  async getAvailableTimeSlots(
    @Param('id') resourceId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<TimeSlot[]> {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    return await this.resourceService.getAvailableTimeSlots(resourceId, start, end);
  }
}