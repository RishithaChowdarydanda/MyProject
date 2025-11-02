import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const images = {
    'toyota-camry.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/toyota-camry.jpg',
    'honda-crv.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/honda-crv.jpg',
    'mercedes-e-class.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/mercedes-e-class.jpg',
    'hyundai-i20.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/hyundai-i20.jpg',
    'bmw-3-series.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/bmw-3-series.jpg',
    'toyota-fortuner.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/toyota-fortuner.jpg',
    'maruti-swift.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/maruti-swift.jpg',
    'audi-q7.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/audi-q7.jpg',
    'tesla-model-3.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/tesla-model-3.jpg',
    'kia-seltos.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/kia-seltos.jpg',
    'renault-duster.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/renault-duster.jpg',
    'ford-endeavour.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/ford-endeavour.jpg',
    'mahindra-xuv700.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/mahindra-xuv700.jpg',
    'skoda-octavia.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/skoda-octavia.jpg',
    'honda-city.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/honda-city.jpg',
    'nissan-magnite.jpg': 'https://raw.githubusercontent.com/jaswikaa/car-images/main/nissan-magnite.jpg'
};

// Create images directory if it doesn't exist
const imagesDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

const downloadImage = (url, filename) => {
    const filepath = path.join(imagesDir, filename);
    const file = fs.createWriteStream(filepath);

    return new Promise((resolve, reject) => {
        https.get(url, response => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to download ${filename}: ${response.statusCode}`));
                return;
            }

            response.pipe(file);
            
            file.on('finish', () => {
                file.close();
                console.log(`Downloaded ${filename}`);
                resolve();
            });

            file.on('error', err => {
                fs.unlink(filepath, () => {});
                reject(err);
            });
        }).on('error', err => {
            fs.unlink(filepath, () => {});
            reject(err);
        });
    });
};

// Use a default image URL if the specified one fails
const fallbackImageUrl = 'https://raw.githubusercontent.com/jaswikaa/car-images/main/default-car.jpg';

const downloadWithFallback = async (filename, primaryUrl) => {
    try {
        await downloadImage(primaryUrl, filename);
    } catch (error) {
        console.error(`Error downloading ${filename} from primary source:`, error.message);
        try {
            console.log(`Trying fallback image for ${filename}...`);
            await downloadImage(fallbackImageUrl, filename);
        } catch (fallbackError) {
            console.error(`Fallback image also failed for ${filename}:`, fallbackError.message);
        }
    }
};

// Download all images with fallback
Promise.all(
    Object.entries(images).map(([filename, url]) => downloadWithFallback(filename, url))
).then(() => {
    console.log('All downloads completed');
}).catch(error => {
    console.error('Error in download process:', error);
});