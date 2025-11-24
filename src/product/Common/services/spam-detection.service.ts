import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as process from 'node:process';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class SpamDetectionService {
    private readonly logger = new Logger(SpamDetectionService.name);
    private currentContentText: string = '';

    // Define text fields that should be checked for spam
    private readonly textFields = [
        { field: 'at_title', displayName: 'title' },
        { field: 'at_description', displayName: 'description' },
        { field: 'at_view', displayName: 'view description' },
        { field: 'at_other_rooms', displayName: 'rooms description' },
        { field: 'at_other_main_features', displayName: 'features description' }
    ];

    constructor(private readonly httpService: HttpService) {
        // Validate API configuration on service initialization
        this.validateApiConfiguration();
    }

    private validateApiConfiguration() {
        const apiKey = process.env.HF_API_KEY;
        const apiUrl = process.env.HF_API;

        if (!apiKey) {
            this.logger.warn('HF_API_KEY environment variable is not set. Spam detection API will not be used.');
        } else if (apiKey.includes(';') || apiKey.includes(' ')) {
            this.logger.warn('HF_API_KEY contains invalid characters (semicolons or spaces). This may cause authentication issues.');
        }

        if (!apiUrl) {
            this.logger.warn('HF_API environment variable is not set. Spam detection API will not be used.');
        } else if (!apiUrl.startsWith('https://')) {
            this.logger.warn(`HF_API URL format may be invalid: ${apiUrl}`);
        }
    }

    async checkSpam(content: any): Promise<boolean> {
        try {
            // Handle string input
            if (typeof content === 'string') {
                if (this.isSpamText(content)) {
                    throw new BadRequestException({
                        error: {
                            general: 'Your text contains spam. Please revise it.'
                        }
                    });
                }
                return false;
            }

            // If not an object, nothing to check
            if (!content || typeof content !== 'object') {
                return false;
            }

            // Extract and check all text fields
            const fieldsToCheck = [...this.textFields];
            const errorFields = {};
            let allFieldsText = '';

            // Check for additional text fields that might contain spam
            for (const [key, value] of Object.entries(content)) {
                if (typeof value === 'string' && value.length > 5) {
                    // For any string field with meaningful content, add it to our check list
                    if (!fieldsToCheck.some(f => f.field === key)) {
                        const displayName = key.replace(/^at_/, '')
                            .replace(/_/g, ' ');
                        fieldsToCheck.push({ field: key, displayName });
                    }
                }
            }

            // Check each field individually
            for (const { field, displayName } of fieldsToCheck) {
                const text = content[field];
                if (typeof text === 'string' && text.length > 5) {
                    allFieldsText += ' ' + text;

                    if (this.isSpamText(text)) {
                        errorFields[field] = `Your ${displayName} contains spam. Please revise it.`;
                    }
                }
            }

            // If there are field-specific errors, throw them
            if (Object.keys(errorFields).length > 0) {
                throw new BadRequestException({
                    error: errorFields
                });
            }

            // Store allFieldsText in a class property for use in catch blocks
            this.currentContentText = allFieldsText;

            // Skip check if there's no text to analyze
            if (!allFieldsText.trim()) {
                return false;
            }

            // Call external spam detection API
            return this.callExternalSpamAPI(allFieldsText);

        } catch (error) {
            this.logger.error(`Error in spam detection service: ${error.message || error}`, error.stack);

            // Log more details for API errors
            if (error.isAxiosError) {
                const status = error.response?.status;
                const responseData = error.response?.data;
                this.logger.error(`API Error - Status: ${status}, Response: ${JSON.stringify(responseData)}`);

                if (status === 401 || status === 403) {
                    this.logger.error(`Authentication error with HuggingFace API. Please check your API key and permissions.`);

                    // Don't block property creation, fall back to local detection
                    return this.performLocalSpamDetection(this.currentContentText);
                } else if (status === 429) {
                    this.logger.error(`Rate limit exceeded for HuggingFace API.`);

                    // Fall back to local detection
                    return this.performLocalSpamDetection(this.currentContentText);
                }
            }

            // Re-throw BadRequestException with our format
            if (error instanceof BadRequestException) {
                throw error;
            }

            // For any other errors, log but don't block property creation
            this.logger.warn('Encountered an error in spam detection, allowing request to proceed');
            return false;
        }
    }

    /**
     * Call the external HuggingFace API for spam detection
     * @param text Text to check for spam
     * @returns Promise resolving to true if spam is detected, false otherwise
     */
    private async callExternalSpamAPI(text: string): Promise<boolean> {
        // If API key is not configured, skip external check
        if (!process.env.HF_API_KEY) {
            this.logger.warn('Hugging Face API key not configured, skipping API check');
            return this.performLocalSpamDetection(text);
        }

        const apiKey = process.env.HF_API_KEY.trim(); // Trim to remove any whitespace
        if (!apiKey) {
            this.logger.warn('HuggingFace API key not available after trimming, skipping API check');
            return this.performLocalSpamDetection(text);
        }

        const hfApiUrl = process.env.HF_API?.trim();
        if (!hfApiUrl) {
            this.logger.warn('Hugging Face API URL not configured, using local spam detection');
            return this.performLocalSpamDetection(text);
        }

        this.logger.debug(`Attempting to call HuggingFace API at: ${hfApiUrl}`);
        this.logger.debug(`Content to check (first 50 chars): "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`);

        try {
            const response = await firstValueFrom(
                this.httpService.post(
                    hfApiUrl,
                    { inputs: text },
                    {
                        headers: {
                            'Authorization': `Bearer ${apiKey}`,
                            'Content-Type': 'application/json'
                        },
                        timeout: 10000 // 10 second timeout
                    }
                )
            );

            if (!response || !response.data || !Array.isArray(response.data) || response.data.length === 0) {
                this.logger.warn('Invalid response from spam detection API');
                // Fall back to local detection
                return this.performLocalSpamDetection(text);
            }

            const result = response.data[0];
            this.logger.debug(`API result: ${JSON.stringify(result)}`);

            // The model from mrm8488/bert-tiny-finetuned-sms-spam-detection uses LABEL_1 for spam
            // and LABEL_0 for ham (non-spam), with score being the confidence
            if ((result.label === 'SPAM' || result.label === 'LABEL_1') && result.score > 0.7) {
                this.logger.warn(`Spam detected by AI service: "${text.substring(0, 50)}..." with label ${result.label} and score ${result.score}`);
                throw new BadRequestException({
                    error: {
                        general: 'Your listing contains spam content. Please revise it.'
                    }
                });
            }
            return false;
        } catch (error) {
            // Specifically handle permission errors by falling back to local detection
            if (error.isAxiosError &&
                (error.response?.status === 403 || error.response?.status === 401)) {

                this.logger.warn('API permission issue detected, falling back to local spam detection');
                return this.performLocalSpamDetection(text);
            }

            // Re-throw the error to be handled by the outer catch block
            throw error;
        }
    }

    private isSpamText(text: string): boolean {
        if (!text || text.length < 5) {
            return false;
        }

        // Check for excessive links or phone numbers (often a sign of spam)
        const urlCount = (text.match(/https?:\/\/\S+/g) || []).length;
        const phoneCount = (text.match(/(?:\+|00)?[0-9\s\-\(\)]{10,20}/g) || []).length;
        const whatsappCount = (text.match(/whatsapp|whats\s*app|wa\.me/gi) || []).length;
        const contactMeCount = (text.match(/contact\s+me|call\s+me|text\s+me|email\s+me/gi) || []).length;

        if (urlCount > 1 || phoneCount > 1 || whatsappCount > 0 || contactMeCount > 1) {
            this.logger.warn(`Potential spam detected: URLs (${urlCount}), phone numbers (${phoneCount}), WhatsApp mentions (${whatsappCount}), contact requests (${contactMeCount})`);
            return true;
        }

        // Check for suspicious keywords commonly found in spam
        const spamKeywords = [
            'opportunity', 'urgent', 'limited time', 'offer', 'deal', 'amazing', 'congratulations',
            'free', 'investment', 'contact outside', 'verify', 'click here', 'discount', 'gift',
            'prize', 'won', 'exclusive', 'best deal', 'hurry', 'act now', 'chance', 'suspicious'
        ];

        const lowercaseText = text.toLowerCase();
        const matchedKeywords = spamKeywords.filter(keyword =>
            lowercaseText.includes(keyword.toLowerCase())
        );

        if (matchedKeywords.length >= 2) {
            this.logger.warn(`Potential spam detected: matched suspicious keywords (${matchedKeywords.join(', ')})`);
            return true;
        }

        return false;
    }

    /**
     * Performs spam detection using local patterns when the API is unavailable
     * @param text Text to check for spam content
     * @returns true if spam is detected, false otherwise
     */
    private performLocalSpamDetection(text: string): boolean {
        this.logger.log('Performing local spam detection');

        if (this.isSpamText(text)) {
            throw new BadRequestException({
                error: {
                    general: 'Your listing may contain spam content. Please revise it.'
                }
            });
        }

        // Additional property-specific spam checks for real estate
        const realEstateSpamPatterns = [
            // Suspiciously low prices for luxury properties
            { pattern: /luxury.*\$\d{1,3}(?:\s|k|,000)/i, name: 'luxury with low price' },
            { pattern: /(?:mansion|penthouse|villa).*\$\d{1,3}(?:\s|k|,000)/i, name: 'luxury property with low price' },

            // Too good to be true promises
            { pattern: /guarantee(?:d|s).*profit/i, name: 'guaranteed profit' },
            { pattern: /no.*risk.*investment/i, name: 'no risk investment' },
            { pattern: /double.*value/i, name: 'double value' },

            // Urgency tactics common in property scams
            { pattern: /(?:act|buy|invest).*now.*before/i, name: 'act now before' },
            { pattern: /last.*chance.*property/i, name: 'last chance property' },
            { pattern: /once.*lifetime.*opportunity/i, name: 'once in lifetime' },

            // Direct contact outside platform requests (common in scams)
            { pattern: /contact.*(?:outside|direct|privately)/i, name: 'contact outside platform' },
            { pattern: /avoid.*(?:fee|commission|platform)/i, name: 'avoid fee' },

            // Additional spam patterns
            { pattern: /congratulations.*won/i, name: 'congratulations won' },
            { pattern: /click here to verify/i, name: 'click to verify' },
            { pattern: /exclusive.*sale.*hurry/i, name: 'exclusive sale hurry' }
        ];

        for (const { pattern, name } of realEstateSpamPatterns) {
            if (pattern.test(text)) {
                this.logger.warn(`Real estate spam detected by pattern '${name}': "${text.substring(0, 50)}..."`);
                throw new BadRequestException({
                    error: {
                        general: 'Your listing contains suspicious content that may violate our terms. Please revise it.'
                    }
                });
            }
        }

        return false;
    }
}
