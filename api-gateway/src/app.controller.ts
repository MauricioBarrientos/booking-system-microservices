import { Controller, Get, Post, Put, Delete, Request, Response, Body, Param } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Controller()
export class AppController {
  constructor(private configService: ConfigService) {}

  // Auth routes
  @Post('auth/register')
  async register(@Request() req, @Response() res) {
    const authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL');
    try {
      const response = await axios.post(`${authServiceUrl}/auth/register`, req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  @Post('auth/login')
  async login(@Request() req, @Response() res) {
    const authServiceUrl = this.configService.get<string>('AUTH_SERVICE_URL');
    try {
      const response = await axios.post(`${authServiceUrl}/auth/login`, req.body);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  // User routes
  @Get('users/me')
  async getUserProfile(@Request() req, @Response() res) {
    const userServiceUrl = this.configService.get<string>('USER_SERVICE_URL');
    const token = req.headers.authorization?.split(' ')[1];
    
    try {
      const response = await axios.get(`${userServiceUrl}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  // Resource routes
  @Get('resources')
  async getResources(@Request() req, @Response() res) {
    const resourceServiceUrl = this.configService.get<string>('RESOURCE_SERVICE_URL');
    try {
      const response = await axios.get(`${resourceServiceUrl}/resources`);
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  // Reservation routes
  @Post('reservations')
  async createReservation(@Request() req, @Response() res) {
    const reservationServiceUrl = this.configService.get<string>('RESERVATION_SERVICE_URL');
    const token = req.headers.authorization?.split(' ')[1];
    
    try {
      const response = await axios.post(`${reservationServiceUrl}/reservations`, req.body, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  @Get('reservations/my')
  async getMyReservations(@Request() req, @Response() res) {
    const reservationServiceUrl = this.configService.get<string>('RESERVATION_SERVICE_URL');
    const token = req.headers.authorization?.split(' ')[1];
    
    try {
      const response = await axios.get(`${reservationServiceUrl}/reservations/my`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }

  @Delete('reservations/:id')
  async cancelReservation(@Param('id') id: string, @Request() req, @Response() res) {
    const reservationServiceUrl = this.configService.get<string>('RESERVATION_SERVICE_URL');
    const token = req.headers.authorization?.split(' ')[1];
    
    try {
      const response = await axios.delete(`${reservationServiceUrl}/reservations/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      res.status(response.status).json(response.data);
    } catch (error) {
      res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' });
    }
  }
}