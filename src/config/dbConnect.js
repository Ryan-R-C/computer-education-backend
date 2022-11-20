import mongoose from "mongoose"

const urlConnection = "REMOVED_MONGODB_URI"

mongoose.connect(urlConnection);

let db = mongoose.connection;

export default db;