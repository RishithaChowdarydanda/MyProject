import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const images = {
    'toyota-camry.jpg': 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb',
    'honda-crv.jpg': 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b',
    'mercedes-e-class.jpg': 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068',
    'hyundai-i20.jpg': 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2',
    'bmw-3-series.jpg': 'https://images.unsplash.com/photo-1580273916550-e323be2ae537',
    'toyota-fortuner.jpg': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70',
    'maruti-swift.jpg': 'https://images.unsplash.com/photo-1609752351985-37ff86ddff3b',
    'audi-q7.jpg': 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6',
    'tesla-model-3.jpg': 'https://images.unsplash.com/photo-1549921296-3f8c4d6f6f3b',
    'kia-seltos.jpg': 'https://images.unsplash.com/photo-1612552639680-9f1b9c4d6f2a',
    'renault-duster.jpg': 'https://images.unsplash.com/photo-1542362567-b07e54358753',
    'ford-endeavour.jpg': 'https://images.unsplash.com/photo-1542362567-3ecb2e9a2f3b',
    'mahindra-xuv700.jpg': 'https://images.unsplash.com/photo-1622202113594-6a7f1b5b9f9b',
    'skoda-octavia.jpg': 'https://images.unsplash.com/photo-1582719478179-2f6f8b4b3b3e',
    'honda-city.jpg': 'https://images.unsplash.com/photo-1542362567-6a7b2f1c2d3e',
    'nissan-magnite.jpg': 'https://images.unsplash.com/photo-1603898037225-7b1b9f4a9d0b'
};

const downloadImage = (url, filename) => {
    const filepath = path.join(__dirname, '../public/images', filename);
    const file = fs.createWriteStream(filepath);

    https.get(url, response => {
        response.pipe(file);
        file.on('finish', () => {
            file.close();
            console.log(`Downloaded ${filename}`);
        });
    }).on('error', err => {
        fs.unlink(filepath);
        console.error(`Error downloading ${filename}:`, err.message);
    });
};

Object.entries(images).forEach(([filename, url]) => {
    downloadImage(url, filename);
});