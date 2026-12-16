const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {connectDB} = require('./config/db');

const Routes = require('./routes/index.route');

const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json());

connectDB();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

app.use('/api',Routes);

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});