/* Seeds a fresh MongoDB database with the data RoboRental needs to run.
 *   npm run seed                       -> insert services + sample stations (skips existing)
 *   npm run seed -- --admin <username> -> promote an existing user to admin
 */
require('dotenv').config();
const fs = require('fs');
const { database } = require('./databaseConnection');

const stationsDb = process.env.MONGODB_DATABASE2 || 'Stations';
const usersDb = process.env.MONGODB_DATABASE || 'AtlasCluster';

// Sample stations around Metro Vancouver.
const sampleStations = [
    { station_name: 'Burnaby Central Station', address: '3700 Willingdon Ave, Burnaby, BC', lat: 49.2490, lng: -123.0016, contact_number: '604-555-0101', robots_total_stock: 12 },
    { station_name: 'Metrotown Station', address: '4700 Kingsway, Burnaby, BC', lat: 49.2276, lng: -122.9990, contact_number: '604-555-0102', robots_total_stock: 15 },
    { station_name: 'Downtown Vancouver Station', address: '555 Seymour St, Vancouver, BC', lat: 49.2836, lng: -123.1157, contact_number: '604-555-0103', robots_total_stock: 20 },
    { station_name: 'Richmond Station', address: '6551 No. 3 Rd, Richmond, BC', lat: 49.1666, lng: -123.1364, contact_number: '604-555-0104', robots_total_stock: 10 },
    { station_name: 'Surrey Central Station', address: '10153 King George Blvd, Surrey, BC', lat: 49.1897, lng: -122.8480, contact_number: '604-555-0105', robots_total_stock: 8 },
    { station_name: 'North Vancouver Station', address: '123 Carrie Cates Ct, North Vancouver, BC', lat: 49.3100, lng: -123.0830, contact_number: '604-555-0106', robots_total_stock: 9 },
].map(s => ({ ...s, robots_in_stock: s.robots_total_stock }));

async function seed() {
    // Services (same logic index.js used, now run on demand)
    const general = database.db('Services').collection('General');
    const services = JSON.parse(fs.readFileSync('service.json', 'utf8'));
    let added = 0;
    for (const s of services) {
        if (!(await general.findOne({ name: s.name }))) {
            await general.insertOne({ ...s, background: `${s.name.trim().replace(/\s+/g, '')}.png` });
            added++;
        }
    }
    console.log(`Services: ${added} added, ${services.length - added} already present`);

    // Stations
    const stations = database.db(stationsDb).collection('Stations');
    if (await stations.countDocuments() === 0) {
        await stations.insertMany(sampleStations);
        console.log(`Stations: ${sampleStations.length} added`);
    } else {
        console.log('Stations: collection not empty, skipped');
    }
}

async function makeAdmin(username) {
    const r = await database.db(usersDb).collection('users')
        .updateOne({ username }, { $set: { user_type: 'admin' } });
    console.log(r.matchedCount ? `${username} is now an admin` : `No user named "${username}"`);
}

(async () => {
    try {
        const i = process.argv.indexOf('--admin');
        if (i !== -1) await makeAdmin(process.argv[i + 1]);
        else await seed();
    } catch (err) {
        console.error('Seeding failed:', err.message);
        process.exitCode = 1;
    } finally {
        await database.close();
    }
})();
