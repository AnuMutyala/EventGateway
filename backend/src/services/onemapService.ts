import axios from 'axios';
import { logger } from '../config/logger';

const ONEMAP_BASE_URL = 'https://www.onemap.gov.sg';
const ONEMAP_TOKEN_URL = `${ONEMAP_BASE_URL}/api/auth/post/getToken`;
const ONEMAP_SEARCH_URL = `${ONEMAP_BASE_URL}/api/common/elastic/search`;

let cachedToken: string | null = null;
let tokenExpiry: number | null = null;

interface OneMapSearchResult {
  SEARCHVAL: string;
  BLK_NO: string;
  ROAD_NAME: string;
  BUILDING: string;
  ADDRESS: string;
  POSTAL: string;
  X: string;
  Y: string;
  LATITUDE: string;
  LONGITUDE: string;
}

interface OneMapSearchResponse {
  found: number;
  totalNumPages: number;
  pageNum: number;
  results: OneMapSearchResult[];
}

export async function getOneMapToken(): Promise<string> {
  const email = process.env.ONEMAP_EMAIL;
  const password = process.env.ONEMAP_PASSWORD;

  if (!email || !password) {
    throw new Error('OneMap credentials not configured. Please set ONEMAP_EMAIL and ONEMAP_PASSWORD environment variables.');
  }

  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry - 60000) {
    return cachedToken;
  }

  try {
    const response = await axios.post(ONEMAP_TOKEN_URL, { email, password }, {
      timeout: 10000,
    });

    cachedToken = response.data.access_token;
    tokenExpiry = parseInt(response.data.expiry_timestamp, 10) * 1000;

    if (!cachedToken) {
      throw new Error('Failed to retrieve OneMap access token');
    }

    return cachedToken;
  } catch (err: any) {
    logger.error(`Failed to get OneMap token: ${err.message}`);
    throw new Error('Failed to authenticate with OneMap API');
  }
}

export async function validateAndGetAddress(postalCode: string): Promise<string> {
  if (!/^\d{6}$/.test(postalCode)) {
    throw new ValidationError('Postal code must be a 6-digit number');
  }

  let token: string;
  try {
    token = await getOneMapToken();
  } catch (err: any) {
    throw new ValidationError(err.message);
  }

  try {
    const response = await axios.get<OneMapSearchResponse>(ONEMAP_SEARCH_URL, {
      params: {
        searchVal: postalCode,
        returnGeom: 'N',
        getAddrDetails: 'Y',
        pageNum: 1,
      },
      headers: {
        Authorization: token,
      },
      timeout: 10000,
    });

    const data = response.data;

    if (!data.results || data.results.length === 0 || data.found === 0) {
      throw new ValidationError(`Postal code ${postalCode} not found. Please enter a valid Singapore postal code.`);
    }

    const result = data.results[0];
    const address = buildAddress(result);
    return address;
  } catch (err: any) {
    if (err instanceof ValidationError) {
      throw err;
    }
    logger.error(`OneMap API error: ${err.message}`);
    throw new Error('Failed to validate postal code with OneMap API');
  }
}

function buildAddress(result: OneMapSearchResult): string {
  if (result.ADDRESS && result.ADDRESS !== 'NIL') {
    return `${result.ADDRESS} SINGAPORE ${result.POSTAL}`;
  }

  const parts: string[] = [];

  if (result.BLK_NO && result.BLK_NO !== 'NIL') {
    parts.push(result.BLK_NO);
  }
  if (result.ROAD_NAME && result.ROAD_NAME !== 'NIL') {
    parts.push(result.ROAD_NAME);
  }
  if (result.BUILDING && result.BUILDING !== 'NIL') {
    parts.push(result.BUILDING);
  }

  if (parts.length > 0) {
    return `${parts.join(' ')} SINGAPORE ${result.POSTAL}`;
  }

  return `SINGAPORE ${result.POSTAL}`;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function resetTokenCache(): void {
  cachedToken = null;
  tokenExpiry = null;
}
