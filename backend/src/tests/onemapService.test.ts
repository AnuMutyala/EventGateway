import axios from 'axios';
import {
  getOneMapToken,
  validateAndGetAddress,
  resetTokenCache,
  ValidationError,
} from '../services/onemapService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('OneMap Service', () => {
  beforeEach(() => {
    resetTokenCache();
    jest.clearAllMocks();
  });

  describe('getOneMapToken', () => {
    it('should throw if ONEMAP_EMAIL not set', async () => {
      const origEmail = process.env.ONEMAP_EMAIL;
      const origPassword = process.env.ONEMAP_PASSWORD;
      delete process.env.ONEMAP_EMAIL;
      delete process.env.ONEMAP_PASSWORD;

      await expect(getOneMapToken()).rejects.toThrow('OneMap credentials not configured');

      if (origEmail) process.env.ONEMAP_EMAIL = origEmail;
      if (origPassword) process.env.ONEMAP_PASSWORD = origPassword;
    });

    it('should get and cache token', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      const token = await getOneMapToken();
      expect(token).toBe('test_token');
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);

      const token2 = await getOneMapToken();
      expect(token2).toBe('test_token');
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });

    it('should throw if API returns empty access_token', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: '', expiry_timestamp: String(futureExpiry) },
      });

      await expect(getOneMapToken()).rejects.toThrow('Failed to authenticate with OneMap API');
    });

    it('should throw if API call fails', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';
      mockedAxios.post = jest.fn().mockRejectedValue(new Error('Network error'));

      await expect(getOneMapToken()).rejects.toThrow('Failed to authenticate with OneMap API');
    });
  });

  describe('validateAndGetAddress', () => {
    it('should throw ValidationError for non-6-digit postal code', async () => {
      await expect(validateAndGetAddress('12345')).rejects.toBeInstanceOf(ValidationError);
      await expect(validateAndGetAddress('1234567')).rejects.toBeInstanceOf(ValidationError);
      await expect(validateAndGetAddress('abcdef')).rejects.toBeInstanceOf(ValidationError);
    });

    it('should throw ValidationError when credentials not configured', async () => {
      delete process.env.ONEMAP_EMAIL;
      delete process.env.ONEMAP_PASSWORD;

      await expect(validateAndGetAddress('123456')).rejects.toBeInstanceOf(ValidationError);
    });

    it('should throw ValidationError when postal code not found', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      mockedAxios.get = jest.fn().mockResolvedValue({
        data: { found: 0, results: [], totalNumPages: 0, pageNum: 1 },
      });

      await expect(validateAndGetAddress('000000')).rejects.toBeInstanceOf(ValidationError);
    });

    it('should return formatted address when postal code is valid', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      mockedAxios.get = jest.fn().mockResolvedValue({
        data: {
          found: 1,
          results: [
            {
              BLK_NO: '1',
              ROAD_NAME: 'ORCHARD ROAD',
              BUILDING: 'ION ORCHARD',
              ADDRESS: '1 ORCHARD ROAD ION ORCHARD',
              POSTAL: '238801',
              X: '0', Y: '0', LATITUDE: '0', LONGITUDE: '0', SEARCHVAL: '238801',
            },
          ],
          totalNumPages: 1,
          pageNum: 1,
        },
      });

      const address = await validateAndGetAddress('238801');
      expect(address).toContain('238801');
      expect(typeof address).toBe('string');
    });

    it('should handle API error gracefully', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      mockedAxios.get = jest.fn().mockRejectedValue(new Error('Network error'));

      await expect(validateAndGetAddress('238801')).rejects.toThrow('Failed to validate postal code');
    });

    it('should build address from parts when ADDRESS is NIL', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      mockedAxios.get = jest.fn().mockResolvedValue({
        data: {
          found: 1,
          results: [
            {
              BLK_NO: '10',
              ROAD_NAME: 'BAYFRONT AVENUE',
              BUILDING: 'MARINA BAY SANDS',
              ADDRESS: 'NIL',
              POSTAL: '018956',
              X: '0', Y: '0', LATITUDE: '0', LONGITUDE: '0', SEARCHVAL: '018956',
            },
          ],
          totalNumPages: 1,
          pageNum: 1,
        },
      });

      const address = await validateAndGetAddress('018956');
      expect(address).toContain('MARINA BAY SANDS');
      expect(address).toContain('018956');
    });
    it('should build address with only SINGAPORE and POSTAL when all parts are NIL', async () => {
      process.env.ONEMAP_EMAIL = 'test@test.com';
      process.env.ONEMAP_PASSWORD = 'password';

      const futureExpiry = Math.floor(Date.now() / 1000) + 3600;
      mockedAxios.post = jest.fn().mockResolvedValue({
        data: { access_token: 'test_token', expiry_timestamp: String(futureExpiry) },
      });

      mockedAxios.get = jest.fn().mockResolvedValue({
        data: {
          found: 1,
          results: [
            {
              BLK_NO: 'NIL',
              ROAD_NAME: 'NIL',
              BUILDING: 'NIL',
              ADDRESS: 'NIL',
              POSTAL: '123456',
              X: '0', Y: '0', LATITUDE: '0', LONGITUDE: '0', SEARCHVAL: '123456',
            },
          ],
          totalNumPages: 1,
          pageNum: 1,
        },
      });

      const address = await validateAndGetAddress('123456');
      expect(address).toBe('SINGAPORE 123456');
    });
  });
});
