import { AiService } from '@nestjs/ai';
import {
  GatewayTimeoutException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { RepairAdviceDto } from './dto/repair-advice.dto.js';

@Injectable()
export class RepairAdviceService {
  private readonly logger = new Logger(RepairAdviceService.name);

  constructor(private readonly ai: AiService) {}

  async getAdvice(data: RepairAdviceDto): Promise<{ advice: string }> {
    try {
      const result = await this.ai.generateText({
        model: 'default',
        label: 'repair-advice',
        timeout: '15s',
        retry: false,
        maxOutputTokens: 500,
        instructions:
          'Give cautious preliminary home-repair guidance. Do not claim to diagnose with certainty. For gas, electrical, structural, or other dangerous issues, advise the user to stop and contact a qualified professional.',
        prompt: `Repair category: ${data.category}\nProblem description: ${data.description}`,
      });

      return { advice: result.text };
    } catch (error) {
      this.logger.error(
        'Repair advice model call failed',
        error instanceof Error ? error.stack : undefined,
      );

      if (
        error instanceof Error &&
        `${error.name} ${error.message}`.toLowerCase().includes('timeout')
      ) {
        throw new GatewayTimeoutException('Repair advice request timed out');
      }

      throw new ServiceUnavailableException(
        'Repair advice is temporarily unavailable',
      );
    }
  }
}
