import mongoose from "mongoose"

// Mongoose 7+ defaults strictQuery to false, which would pass filter fields that are
// not in the schema straight to MongoDB. Keep the Mongoose 6 behaviour (strip them),
// since controllers build filters from req.query.
mongoose.set('strictQuery', true);

const urlConnection = process.env.DATABASE_URL

mongoose.connect(urlConnection);

const db = mongoose.connection;

export default db;
