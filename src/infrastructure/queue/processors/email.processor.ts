import {
  Processor,
  Process,
  OnQueueActive,
  OnQueueCompleted,
  OnQueueFailed,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { QUEUE_NAMES } from '../queue.module';

/**
 * Email Job Types
 */
export enum EmailJobType {
  WELCOME = 'welcome',
  PASSWORD_RESET = 'password-reset',
  EMAIL_VERIFICATION = 'email-verification',
  NOTIFICATION = 'notification',
}

/**
 * Email Job Data Interface
 */
export interface EmailJobData {
  type: EmailJobType;
  to: string;
  subject?: string;
  templateData?: Record<string, any>;
}

/**
 * Email Queue Processor
 * Handles async email sending jobs
 *
 * Features:
 * - Typed job data
 * - Automatic retries
 * - Job lifecycle logging
 * - Error handling
 */
@Processor(QUEUE_NAMES.EMAIL)
export class EmailProcessor {
  private readonly logger = new Logger(EmailProcessor.name);

  @Process()
  async handleEmail(job: Job<EmailJobData>): Promise<void> {
    const { type, to, subject, templateData } = job.data;

    this.logger.log(`Processing email job ${job.id}: ${type} to ${to}`);

    // Simulate email sending - replace with actual email service
    switch (type) {
      case EmailJobType.WELCOME:
        await this.sendWelcomeEmail(to, templateData);
        break;
      case EmailJobType.PASSWORD_RESET:
        await this.sendPasswordResetEmail(to, templateData);
        break;
      case EmailJobType.EMAIL_VERIFICATION:
        await this.sendVerificationEmail(to, templateData);
        break;
      default:
        await this.sendGenericEmail(to, subject, templateData);
    }
  }

  private async sendWelcomeEmail(
    to: string,
    data?: Record<string, any>,
  ): Promise<void> {
    this.logger.log(`Sending welcome email to ${to}`);
    // Implement actual email sending with template
    await this.simulateEmailSend();
  }

  private async sendPasswordResetEmail(
    to: string,
    data?: Record<string, any>,
  ): Promise<void> {
    this.logger.log(`Sending password reset email to ${to}`);
    await this.simulateEmailSend();
  }

  private async sendVerificationEmail(
    to: string,
    data?: Record<string, any>,
  ): Promise<void> {
    this.logger.log(`Sending verification email to ${to}`);
    await this.simulateEmailSend();
  }

  private async sendGenericEmail(
    to: string,
    subject?: string,
    data?: Record<string, any>,
  ): Promise<void> {
    this.logger.log(`Sending email to ${to}: ${subject}`);
    await this.simulateEmailSend();
  }

  private async simulateEmailSend(): Promise<void> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  @OnQueueActive()
  onActive(job: Job<EmailJobData>): void {
    this.logger.debug(`Job ${job.id} started: ${job.data.type}`);
  }

  @OnQueueCompleted()
  onCompleted(job: Job<EmailJobData>): void {
    this.logger.log(`Job ${job.id} completed: ${job.data.type}`);
  }

  @OnQueueFailed()
  onFailed(job: Job<EmailJobData>, error: Error): void {
    this.logger.error(
      `Job ${job.id} failed: ${job.data.type} - ${error.message}`,
      error.stack,
    );
  }
}
