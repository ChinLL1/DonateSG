import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), 'donatesg', 'public', 'data', 'donation_centres');
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const geojson = JSON.parse(fileContents)
        return NextResponse.json(geojson);
    }

    catch (error) {
        console.error('Error loading GeoJSON:', error);
        return NextResponse.json({ error: 'Failed to load donation centres' }, { status: 500});
    }
}