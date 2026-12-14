import { ApiBearerAuth } from '@nestjs/swagger';
import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { UploadsService } from './uploads.service.js';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

@ApiBearerAuth()
@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
    constructor(private readonly uploadsService: UploadsService) {}

    @Post('image')
    @UseInterceptors(
        FileInterceptor('file', {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (_request, file, callback) => {
            if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new BadRequestException(
                'Only JPEG, PNG, and WebP images are allowed',
                ),
                false,
            );
            }

            callback(null, true);
        },
        }),
    )
    uploadImage(@UploadedFile() file: Express.Multer.File) {
        return this.uploadsService.saveImage(file);
    }
}
