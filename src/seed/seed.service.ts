import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Pokemon } from 'src/pokemon/entities/pokemon.entity';
import { PokeResponse } from './interfaces/poke-response.interface';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
  ) {}

  async executeSeed() {
    try {
      await this.pokemonModel.deleteMany({});

      const response = await fetch(
        'https://pokeapi.co/api/v2/pokemon?limit=650&offset=0',
      );

      if (!response.ok) {
        throw new HttpException(
          `Error fetching Pokémon data: ${response.statusText}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      const data: PokeResponse = (await response.json()) as PokeResponse;

      const pokemonToInsert: { name: string; no: number }[] = [];

      data.results.forEach(({ name, url }) => {
        const segments = url.split('/');
        const no = +segments[segments.length - 2];

        pokemonToInsert.push({ name, no });
      });

      await this.pokemonModel.insertMany(pokemonToInsert);

      return 'Seed Executed';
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
