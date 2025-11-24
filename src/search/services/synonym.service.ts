import { Injectable, Logger } from '@nestjs/common';
import { WordNet } from 'natural';
import { uniq } from 'lodash';
import pLimit from 'p-limit';

// Keep your domain list here or load from DB/JSON
const MANUAL_SYNONYMS: Record<string, string[]> = {
    apt: ['apartment', 'flat'],
    flat: ['apartment'],
    villa: ['house'],
    '1br': ['1 bedroom'],
    cheque: ['payment', 'cheques'],
};

@Injectable()
export class SynonymService {
    private wordnet = new WordNet();
    private cache = new Map<string, string[]>();
    private limit = pLimit(8);
    private readonly logger = new Logger(SynonymService.name);

    private async wordnetSynonyms(term: string): Promise<string[]> {
        return new Promise((resolve) => {
            this.wordnet.lookup(term, (results) => {
                const bag = new Set<string>();
                results?.forEach(r => {
                    if (r.pos === 'n' || r.pos === 'a') { // nouns & adjectives
                        r.synonyms?.forEach(s => {
                            if (!s.includes(' ')) bag.add(s.toLowerCase()); // drop multi-word noise
                        });
                    }
                });
                resolve(Array.from(bag));
            });
        });
    }

    async expandTerms(terms: string[], perTermMax = 5): Promise<string[]> {
        const tasks = terms.map(t => this.limit(async () => {
            if (this.cache.has(t)) return this.cache.get(t)!;

            const manual = MANUAL_SYNONYMS[t] || [];
            const auto   = await this.wordnetSynonyms(t);
            // Basic hygiene: drop multi-word noise & cap size
            const merged = uniq([t, ...manual, ...auto])
                .filter(x => x && x.length <= 30)
                .slice(0, perTermMax + 1);

            this.cache.set(t, merged);
            return merged;
        }));

        const expanded = (await Promise.all(tasks)).flat();
        return uniq(expanded);
    }
}