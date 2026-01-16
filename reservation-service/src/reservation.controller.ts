import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ReservationService } from './reservation.service';
import { Reservation } from './entities/reservation.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async create(
    @Query('userId') userId: string,
    @Body('resourceId') resourceId: string,
    @Body('startTime') startTime: string,
    @Body('endTime') endTime: string,
  ): Promise<Reservation> {
    return await this.reservationService.create(
      userId,
      resourceId,
      new Date(startTime),
      new Date(endTime)
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my')
  async findByUser(@Query('userId') userId: string): Promise<Reservation[]> {
    return await this.reservationService.findByUserId(userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Reservation> {
    return await this.reservationService.findOne(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  async cancel(
    @Param('id') id: string,
    @Query('userId') userId: string,
  ): Promise<Reservation> {
    return await this.reservationService.cancel(id, userId);
  }
}