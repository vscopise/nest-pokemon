import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PokeResponse } from './interfaces/poke-response.interface';

@Injectable()
export class SeedService {
  async executeSeed(): Promise<PokeResponse> {
    try {
      const url = 'https://pokeapi.co/api/v2/pokemon?limit=10&offset=0';

      const response = await fetch(url);

      if (!response.ok) {
        throw new HttpException(
          `Error fetching Pokémon data: ${response.statusText}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      const data: PokeResponse = (await response.json()) as PokeResponse;

      data.results.forEach(({ name, url }) => {
        const segments = url.split('/');
        const no = +segments[segments.length - 2];
        console.log({ name, no });
      });
      return data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to fetch Pokémon data',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
