import fetch from 'node-fetch';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGE_DIR = path.join(__dirname, '..', 'public', 'images');

// URLs for missing car images
const IMAGE_URLS = {
    'bmw-3-series': {
        svg: 'https://raw.githubusercontent.com/jaswikaa/car-images/main/bmw-3-series.svg'
    },
    'mahindra-xuv700': {
        jpg: 'https://raw.githubusercontent.com/jaswikaa/car-images/main/mahindra-xuv700.jpg',
        svg: 'https://raw.githubusercontent.com/jaswikaa/car-images/main/mahindra-xuv700.svg'
    },
    'skoda-octavia': {
        svg: 'https://raw.githubusercontent.com/jaswikaa/car-images/main/skoda-octavia.svg'
    }
};

async function downloadImage(url, filepath) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to download: ${url}`);
        }
        const buffer = await response.buffer();
        await fs.writeFile(filepath, buffer);
        console.log(`Downloaded: ${filepath}`);
    } catch (error) {
        console.error(`Error downloading ${url}:`, error.message);
        // If download fails, create a placeholder SVG
        if (filepath.endsWith('.svg')) {
            const carName = path.basename(filepath, '.svg');
            const placeholderSVG = `<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#f0f0f0"/>
                <text x="50%" y="50%" font-family="Arial" font-size="24" fill="#666" text-anchor="middle">
                    ${carName}
                </text>
            </svg>`;
            await fs.writeFile(filepath, placeholderSVG);
            console.log(`Created placeholder SVG for: ${filepath}`);
        }
    }
}

async function main() {
    // Ensure images directory exists
    await fs.mkdir(IMAGE_DIR, { recursive: true });

    // Download missing images
    for (const [carName, urls] of Object.entries(IMAGE_URLS)) {
        for (const [ext, url] of Object.entries(urls)) {
            const filepath = path.join(IMAGE_DIR, `${carName}.${ext}`);
            await downloadImage(url, filepath);
        }
    }
}

main().catch(console.error);