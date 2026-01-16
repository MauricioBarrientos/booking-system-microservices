import { Test, TestingModule } from '@nestjs/testing';
import { ReservationService } from '../src/reservation.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Reservation } from '../src/entities/reservation.entity';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { HttpModule, HttpService } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { of } from 'rxjs';

describe('ReservationService', () => {
  let service: ReservationService;
  let mockReservationRepository: Partial<Repository<Reservation>>;
  let mockHttpService: HttpService;
  let mockConfigService: ConfigService;

  beforeEach(async () => {
    const reservations: any[] = [];

    mockReservationRepository = {
      find: jest.fn((options) => {
        if (options.where && options.where.resourceId) {
          // Simulate finding overlapping reservations
          const overlapping = reservations.filter(r => 
            r.resourceId === options.where.resourceId &&
            r.startTime < new Date(options.where.endTime) &&
            new Date(options.where.startTime) < r.endTime
          );
          return Promise.resolve(overlapping);
        }
        return Promise.resolve([]);
      }),
      findOne: jest.fn((options) => {
        const reservation = reservations.find(r => r.id === options.where.id);
        return Promise.resolve(reservation || null);
      }),
      save: jest.fn((reservation) => {
        reservations.push(reservation);
        return Promise.resolve(reservation);
      }),
    };

    mockHttpService = {
      get: jest.fn(() => of({ data: [{ startTime: '2023-01-01T10:00:00Z', endTime: '2023-01-01T11:00:00Z', isAvailable: true }] })),
    } as any;

    mockConfigService = {
      get: jest.fn(() => 'http://resource-service:3000'),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      imports: [HttpModule, ConfigModule],
      providers: [
        ReservationService,
        {
          provide: getRepositoryToken(Reservation),
          useValue: mockReservationRepository,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ReservationService>(ReservationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a reservation', async () => {
      const userId = 'user1';
      const resourceId = 'resource1';
      const startTime = new Date(Date.now() + 1000 * 60 * 60 * 3); // 3 hours from now
      const endTime = new Date(startTime.getTime() + 1000 * 60 * 60); // 1 hour later

      const result = await service.create(userId, resourceId, startTime, endTime);

      expect(result.userId).toBe(userId);
      expect(result.resourceId).toBe(resourceId);
      expect(result.startTime).toEqual(startTime);
      expect(result.endTime).toEqual(endTime);
    });

    it('should throw BadRequestException if end time is before start time', async () => {
      const userId = 'user1';
      const resourceId = 'resource1';
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() - 1000); // 1 second earlier

      await expect(service.create(userId, resourceId, startTime, endTime))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw BadRequestException if trying to book in the past', async () => {
      const userId = 'user1';
      const resourceId = 'resource1';
      const startTime = new Date(Date.now() - 1000); // 1 second ago
      const endTime = new Date(startTime.getTime() + 1000 * 60 * 60); // 1 hour later

      await expect(service.create(userId, resourceId, startTime, endTime))
        .rejects
        .toThrow(BadRequestException);
    });
  });

  describe('cancel', () => {
    it('should cancel a reservation', async () => {
      const reservation = {
        id: '1',
        userId: 'user1',
        resourceId: 'resource1',
        startTime: new Date(Date.now() + 1000 * 60 * 60 * 3), // 3 hours from now
        endTime: new Date(Date.now() + 1000 * 60 * 60 * 4), // 4 hours from now
        status: 'CONFIRMED',
      };

      (mockReservationRepository.findOne as jest.Mock).mockResolvedValue(reservation);

      const result = await service.cancel('1', 'user1');

      expect(result.status).toBe('CANCELLED');
    });

    it('should throw ForbiddenException if user does not own the reservation', async () => {
      const reservation = {
        id: '1',
        userId: 'user2',
        resourceId: 'resource1',
        startTime: new Date(Date.now() + 1000 * 60 * 60 * 3), // 3 hours from now
        endTime: new Date(Date.now() + 1000 * 60 * 60 * 4), // 4 hours from now
        status: 'CONFIRMED',
      };

      (mockReservationRepository.findOne as jest.Mock).mockResolvedValue(reservation);

      await expect(service.cancel('1', 'user1'))
        .rejects
        .toThrow(ForbiddenException);
    });

    it('should throw BadRequestException if trying to cancel within 2 hours', async () => {
      const reservation = {
        id: '1',
        userId: 'user1',
        resourceId: 'resource1',
        startTime: new Date(Date.now() + 1000 * 60 * 60), // 1 hour from now
        endTime: new Date(Date.now() + 1000 * 60 * 60 * 2), // 2 hours from now
        status: 'CONFIRMED',
      };

      (mockReservationRepository.findOne as jest.Mock).mockResolvedValue(reservation);

      await expect(service.cancel('1', 'user1'))
        .rejects
        .toThrow(BadRequestException);
    });
  });
});