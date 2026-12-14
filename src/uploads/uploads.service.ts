import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

@Injectable()
export class UploadsService {
    async saveImage(file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('Image file is required');
        }

        let metadata;

        try {
            metadata = await sharp(file.buffer).metadata();
        } catch {
            throw new BadRequestException('Uploaded file is not a valid image');
        }

        if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '')) {
            throw new BadRequestException(
                'Only JPEG, PNG, and WebP images are allowed',
        );
        }

        const uploadDirectory = join(process.cwd(), 'uploads');
        await mkdir(uploadDirectory, { recursive: true });

        const filename = `${randomUUID()}.webp`;
        const destination = join(uploadDirectory, filename);

        await sharp(file.buffer)
            .rotate()
            .resize({
                width: 1600,
                height: 1600,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .webp({ quality: 80 })
            .toFile(destination);

        const savedFile = await stat(destination);

        return {
            filename,
            mimeType: 'image/webp',
            size: savedFile.size,
        };
    }
}
