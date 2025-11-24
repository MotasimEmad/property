import { Injectable } from '@nestjs/common';
import { TfIdf, WordTokenizer } from 'natural';
import * as stopword from 'stopword';
import { uniq } from 'lodash';

@Injectable()
export class KeywordService {
    private tokenizer = new WordTokenizer();

    private cleanTokens(text?: string): string[] {
        if (!text || typeof text !== 'string') return [];

        const tokens = this.tokenizer.tokenize(text.toLowerCase());
        const cleaned = stopword
            .removeStopwords(tokens)
            .map(t => t.replace(/[^\p{L}\p{N}]+/gu, ''))
            .filter(Boolean);

        return cleaned;
    }


    extractFromTitle(title?: string): string[] {
        return this.cleanTokens(title);
    }

    extractFromDescription(description?: string, topN = 15): string[] {
        if (!description) return [];

        const tfidf = new TfIdf();
        tfidf.addDocument(description.toLowerCase());

        return tfidf.listTerms(0).slice(0, topN).map(t => t.term);
    }

    mergeKeywords(...lists: string[][]): string[] {
        return uniq(lists.flat().filter(Boolean));
    }
}
