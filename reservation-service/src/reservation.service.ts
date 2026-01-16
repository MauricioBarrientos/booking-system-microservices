import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Reservation, ReservationStatus } from './entities/reservation.entity';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Reservation)
    private reservationRepository: Repository<Reservation>,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  async create(userId: string, resourceId: string, startTime: Date, endTime: Date): Promise<Reservation> {
    // Validate that end time is after start time
    if (startTime >= endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Check if user is trying to book in the past
    const now = new Date();
    if (startTime < now) {
      throw new BadRequestException('Cannot book in the past');
    }

    // Check for overlapping reservations
    const overlappingReservations = await this.reservationRepository.find({
      where: {
        resourceId,
        status: ReservationStatus.CONFIRMED,
        startTime: Between(new Date(Math.min(startTime.getTime(), endTime.getTime())), new Date(endTime.getTime() - 1)),
        endTime: Between(new Date(startTime.getTime() + 1), new Date(Math.max(startTime.getTime(), endTime.getTime()))),
      },
    });

    if (overlappingReservations.length > 0) {
      throw new BadRequestException('Resource is not available at the selected time');
    }

    // Check with resource service if timeslot is available
    const resourceServiceUrl = this.configService.get<string>('RESOURCE_SERVICE_URL');
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${resourceServiceUrl}/resources/${resourceId}/available-timeslots`)
      );
      
      const availableSlots = response.data;
      const isSlotAvailable = availableSlots.some(slot => 
        slot.startTime <= startTime.toISOString() && 
        slot.endTime >= endTime.toISOString() &&
        slot.isAvailable
      );
      
      if (!isSlotAvailable) {
        throw new BadRequestException('Resource is not available at the selected time');
      }
    } catch (error) {
      throw new BadRequestException('Could not verify resource availability');
    }

    // Create the reservation
    const reservation = new Reservation();
    reservation.userId = userId;
    reservation.resourceId = resourceId;
    reservation.startTime = startTime;
    reservation.endTime = endTime;
    reservation.status = ReservationStatus.CONFIRMED;

    return await this.reservationRepository.save(reservation);
  }

  async findByUserId(userId: string): Promise<Reservation[]> {
    return await this.reservationRepository.find({
      where: { userId },
      order: {
        startTime: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({ where: { id } });
    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }
    return reservation;
  }

  async cancel(id: string, userId: string): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({ where: { id } });
    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    // Check if the user owns this reservation
    if (reservation.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own reservations');
    }

    // Check if reservation can be cancelled (at least 2 hours before)
    const timeUntilReservation = reservation.startTime.getTime() - new Date().getTime();
    const hoursUntilReservation = timeUntilReservation / (1000 * 60 * 60);
    
    if (hoursUntilReservation < 2) {
      throw new BadRequestException('Reservations can only be cancelled at least 2 hours before the start time');
    }

    reservation.status = ReservationStatus.CANCELLED;
    return await this.reservationRepository.save(reservation);
  }

  async validateNoOverlaps(userId: string, resourceId: string, startTime: Date, endTime: Date): Promise<boolean> {
    const overlappingReservations = await this.reservationRepository.find({
      where: {
        userId,
        status: ReservationStatus.CONFIRMED,
        startTime: Between(new Date(Math.min(startTime.getTime(), endTime.getTime())), new Date(endTime.getTime() - 1)),
        endTime: Between(new Date(startTime.getTime() + 1), new Date(Math.max(startTime.getTime(), endTime.getTime()))),
      },
    });

    return overlappingReservations.length === 0;
  }
}