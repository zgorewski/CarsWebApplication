import type { Car, CarInput } from '../models/Car';
import { api } from './api';

// Endpointy Cars.API (CarsController): /api/cars
const CARS = '/cars';

export const carService = {
  async getAll(): Promise<Car[]> {
    const { data } = await api.get<Car[]>(CARS);
    return data;
  },

  async getById(id: string): Promise<Car> {
    const { data } = await api.get<Car>(`${CARS}/${encodeURIComponent(id)}`);
    return data;
  },

  /** POST → 201 Created, zwraca utworzony samochód (z id nadanym przez backend). */
  async create(car: CarInput): Promise<Car> {
    const { data } = await api.post<Car>(CARS, car);
    return data;
  },

  /** PUT → 204 No Content */
  async update(id: string, car: CarInput): Promise<void> {
    await api.put(`${CARS}/${encodeURIComponent(id)}`, car);
  },

  /** DELETE → 204 No Content */
  async remove(id: string): Promise<void> {
    await api.delete(`${CARS}/${encodeURIComponent(id)}`);
  },
};
