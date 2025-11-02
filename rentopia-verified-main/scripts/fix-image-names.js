import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imageDir = path.join(__dirname, '..', 'public', 'images');

// Car names and their correct file names
const carMappings = {
    'toyota-camry': 'Toyota Camry',
    'honda-crv': 'Honda CR-V',
    'mercedes-e-class': 'Mercedes-Benz E-Class',
    'hyundai-i20': 'Hyundai i20',
    'bmw-3-series': 'BMW 3 Series',
    'toyota-fortuner': 'Toyota Fortuner',
    'maruti-swift': 'Maruti Swift',
    'audi-q7': 'Audi Q7',
    'tesla-model-3': 'Tesla Model 3',
    'kia-seltos': 'Kia Seltos',
    'renault-duster': 'Renault Duster',
    'ford-endeavour': 'Ford Endeavour',
    'mahindra-xuv700': 'Mahindra XUV700',
    'skoda-octavia': 'Skoda Octavia',
    'honda-city': 'Honda City',
    'nissan-magnite': 'Nissan Magnite'
};

// Ensure all images follow the correct naming pattern
async function main() {
    for (const fileName of Object.keys(carMappings)) {
        for (const ext of ['jpg', 'svg']) {
        const oldPath = path.join(imageDir, `${fileName}.${ext}`);
        const newPath = path.join(imageDir, `${fileName}.${ext}`);
        
        // If file exists but with wrong case or format
        try {
            const files = await fs.readdir(imageDir);
            const matchingFile = files.find(f => f.toLowerCase() === `${fileName}.${ext}`.toLowerCase());
            
            if (matchingFile && matchingFile !== `${fileName}.${ext}`) {
                console.log(`Renaming ${matchingFile} to ${fileName}.${ext}`);
                await fs.rename(
                    path.join(imageDir, matchingFile),
                    path.join(imageDir, `${fileName}.${ext}`)
                );
            }
        } catch (error) {
            console.error(`Error processing ${fileName}.${ext}:`, error);
        }
        }
    }
}

main().catch(console.error);