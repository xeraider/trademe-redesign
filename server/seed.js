import { connectDB, disconnectDB } from './db.js';
import Listing from './models/Listing.js';
import listings from './data/listingsSeed.js';

try {
    await connectDB();

    await Listing.init();

    for (const item of listings) {
        await new Listing(item).validate();

        await Listing.updateOne(
            { id: item.id },
            { $set: item },
            { upsert: true }
        );
    }

    const total = await Listing.countDocuments();

    console.log(`[seed] ${total} listings in MongoDB`);

} catch (err) {
    console.error(`[seed] failed: ${err.message}`);
    process.exitCode = 1;

} finally {
    await disconnectDB();
}