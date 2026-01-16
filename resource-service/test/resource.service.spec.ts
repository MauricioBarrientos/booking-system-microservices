import { Test, TestingModule } from '@nestjs/testing';
import { ResourceService } from '../src/resource.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Resource } from '../src/entities/resource.entity';
import { TimeSlot } from '../src/entities/timeslot.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('ResourceService', () => {
  let service: ResourceService;
  let mockResourceRepository: Partial<Repository<Resource>>;
  let mockTimeSlotRepository: Partial<Repository<TimeSlot>>;

  beforeEach(async () => {
    const resources: any[] = [];
    const timeSlots: any[] = [];

    mockResourceRepository = {
      find: jest.fn(() => Promise.resolve(resources)),
      findOne: jest.fn((options) => {
        const resource = resources.find(r => r.id === options.where.id);
        return Promise.resolve(resource || null);
      }),
      save: jest.fn((resource) => {
        resources.push(resource);
        return Promise.resolve(resource);
      }),
      preload: jest.fn((entityLike) => {
        const existing = resources.find(r => r.id === entityLike.id);
        if (existing) {
          Object.assign(existing, entityLike);
          return Promise.resolve(existing);
        }
        return Promise.resolve(null);
      }),
      remove: jest.fn((resource) => {
        const index = resources.findIndex(r => r.id === resource.id);
        if (index !== -1) {
          resources.splice(index, 1);
        }
        return Promise.resolve(resource);
      }),
    };

    mockTimeSlotRepository = {
      find: jest.fn((options) => {
        if (options.where && options.where.resourceId) {
          const filtered = timeSlots.filter(ts => 
            ts.resourceId === options.where.resourceId &&
            ts.isAvailable === options.where.isAvailable
          );
          return Promise.resolve(filtered);
        }
        return Promise.resolve([]);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourceService,
        {
          provide: getRepositoryToken(Resource),
          useValue: mockResourceRepository,
        },
        {
          provide: getRepositoryToken(TimeSlot),
          useValue: mockTimeSlotRepository,
        },
      ],
    }).compile();

    service = module.get<ResourceService>(ResourceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all resources', async () => {
      const result = await service.findAll();
      expect(result).toEqual([]);
      expect(mockResourceRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a resource by id', async () => {
      const resource = {
        id: '1',
        name: 'Conference Room A',
        type: 'meeting room',
        capacity: 10,
        location: 'Floor 1',
      };

      (mockResourceRepository.findOne as jest.Mock).mockResolvedValue(resource);

      const result = await service.findOne('1');
      expect(result).toEqual(resource);
    });

    it('should throw NotFoundException if resource not found', async () => {
      (mockResourceRepository.findOne as jest.Mock).mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('checkAvailability', () => {
    it('should return true if resource is available', async () => {
      const timeSlot = {
        id: 'ts1',
        resourceId: 'r1',
        startTime: new Date(),
        endTime: new Date(Date.now() + 3600000), // 1 hour later
        isAvailable: true,
      };

      (mockTimeSlotRepository.find as jest.Mock).mockResolvedValue([timeSlot]);

      const result = await service.checkAvailability(
        'r1',
        new Date(),
        new Date(Date.now() + 3600000)
      );

      expect(result).toBe(true);
    });
  });

  describe('getAvailableTimeSlots', () => {
    it('should return available time slots', async () => {
      const timeSlot = {
        id: 'ts1',
        resourceId: 'r1',
        startTime: new Date(),
        endTime: new Date(Date.now() + 3600000),
        isAvailable: true,
      };

      (mockTimeSlotRepository.find as jest.Mock).mockResolvedValue([timeSlot]);

      const result = await service.getAvailableTimeSlots('r1');
      expect(result).toEqual([timeSlot]);
    });
  });
});