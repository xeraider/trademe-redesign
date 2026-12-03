import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './db.js';
import Listing from './models/Listing.js';
import User from './models/User.js';
import listings from './data/listingsSeed.js';

const TEST_USER_EMAIL = 'test.user@example.com';
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD || 'TradeMeDevOnly123!';
const BCRYPT_SALT_ROUNDS = 12;

try {
    await connectDB();

    await Listing.init();
    await User.init();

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

    const passwordHash = await bcrypt.hash(
        TEST_USER_PASSWORD,
        BCRYPT_SALT_ROUNDS
    );

    await User.updateOne(
        { email: TEST_USER_EMAIL },
        { $set: { passwordHash } },
        { upsert: true, runValidators: true }
    );

    console.log(`[seed] test user ${TEST_USER_EMAIL} ready in MongoDB`);

} catch (err) {
    console.error(`[seed] failed: ${err.message}`);
    process.exitCode = 1;

} finally {
    await disconnectDB();
}
