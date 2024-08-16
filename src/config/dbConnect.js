import mongoose from "mongoose"

const urlConnection = "REMOVED_MONGODB_URI"

mongoose.connect(urlConnection);

const db = mongoose.connection;

export default db;