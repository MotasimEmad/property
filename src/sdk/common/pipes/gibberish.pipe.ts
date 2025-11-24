import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';

@Injectable()
export class GibberishPipe implements PipeTransform {
  private static englishWords: Set<string>;

  constructor() {
    if (!GibberishPipe.englishWords) {
      // Load the word list from the word-list package
      let wordListPath: string = '';
      try {
        wordListPath = require('word-list').default || require('word-list');
      } catch {
        wordListPath = '';
      }
      if (typeof wordListPath !== 'string' || !wordListPath) {
        wordListPath = require('path').join(process.cwd(), 'node_modules/word-list/words.txt');
      }
      const words = fs.readFileSync(wordListPath, 'utf8').split('\n');
      GibberishPipe.englishWords = new Set(words.map(w => w.trim().toLowerCase()));
    }
  }

  private isGibberish(word: string): boolean {
    const w = word.trim().toLowerCase().replace(/[^a-z0-9]/gi, ''); // Remove punctuation
    if (!w || w.length === 1) return false; // Ignore empty and single-letter words
    if (/^\d+$/.test(w)) return false; // Ignore numbers
    if (GibberishPipe.englishWords.has(w)) return false; // If word is in dictionary, not gibberish
    // Gibberish patterns
    if (w.length <= 3 && !/[aeiou]/.test(w)) return true;
    if (/^[qwerty]+$|^[asdfg]+$|^[zxcvb]+$/.test(w)) return true;
    if (w.length > 3 && /(.)\1{2,}/.test(w)) return true;
    if (w.length > 4 && /[bcdfghjklmnpqrstvwxyz]{4,}/.test(w)) return true;
    if (w.length > 6 && !/[aeiou]/.test(w)) return true;
    return false;
  }

  transform(value: any) {
    const errors: Record<string, string[]> = {};
    const excludeFields = [
      'id', 'owner_id', 'listing_owner_id', 'address_id', 'location_id', 'reference_number', 'permit_number', 'unit_number', 'media', 'documents'
    ];
    const stripTags = (str: string) => str.replace(/<[^>]*>/g, ' ');
    if (value && typeof value === 'object') {
      for (const [key, val] of Object.entries(value)) {
        if (excludeFields.some(ex => key.toLowerCase().includes(ex))) continue;
        if (typeof val === 'string' && val.length > 1) {
          const cleanVal = stripTags(val);
          const words = cleanVal.split(/\s+/);
          for (const word of words) {
            const cleanedWord = word.replace(/[^a-zA-Z0-9]/g, '');
            if (cleanedWord && this.isGibberish(cleanedWord)) {
              if (!errors[key]) errors[key] = [];
              errors[key].push(word);
            }
          }
        }
      }
    }
    if (Object.keys(errors).length > 0) {
      const formatted: Record<string, string> = {};
      for (const [field, words] of Object.entries(errors)) {
        const displayField = field.startsWith('at_') ? field.slice(3) : field;
        formatted[field] = `Nonsense words detected in ${displayField}: ${words.map(w => `'${w}'`).join(', ')}`;
      }
      throw new BadRequestException({ error: formatted });
    }
    return value;
  }
}