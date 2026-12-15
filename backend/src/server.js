import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDemoData } from '../scripts/seed.js';

const port=Number(process.env.PORT)||5000;
if(!process.env.JWT_SECRET||process.env.JWT_SECRET==='replace-with-a-long-random-secret'){
  console.error('Set a private JWT_SECRET in backend/.env before starting the API.');
  process.exit(1);
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
while(true){
  try{
    await connectDB();
    if(process.env.NODE_ENV!=='production'&&process.env.SEED_DEMO_ON_START==='true')await seedDemoData();
    app.listen(port,'127.0.0.1',()=>console.log(`Safar API listening at http://127.0.0.1:${port}/api`));
    break;
  }catch(error){
    console.error(`MongoDB is not ready: ${error.message}. Retrying in 5 seconds.`);
    await wait(5000);
  }
}
