import { describe, it, expect } from 'vitest';
import { AppService } from './app.service';

describe('AppService', () => {
  it('should return "Hello from NestJS backend!"', () => {
    const appService = new AppService();
    expect(appService.getHello()).toBe('Hello from NestJS backend!');
  });
});
