import 'dotenv/config';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

const fullName=String(process.env.ADMIN_NAME||'').trim();
const email=String(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
const password=String(process.env.ADMIN_PASSWORD||'');
if(!fullName||!email||password.length<12){
  console.error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in backend/.env.');
  process.exit(1);
}
try{
  await connectDB();
  if(await User.exists({email})){console.error('An account with this email already exists; no changes made.');process.exitCode=1}
  else{const passwordHash=await User.hashPassword(password);await User.create({fullName,email,passwordHash,role:'admin'});console.log(`Admin account created for ${email}`)}
}catch(error){console.error(`Could not create admin: ${error.message}`);process.exitCode=1}
finally{const mongoose=(await import('mongoose')).default;await mongoose.disconnect()}
