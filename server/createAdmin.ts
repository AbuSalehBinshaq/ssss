import bcrypt from 'bcryptjs';
import { storage } from './storage';

async function createAdminUser() {
  try {
    const adminEmail = 'admin@saudileague.com';
    const adminPassword = 'admin123456';
    
    // Check if admin already exists
    const existingUser = await storage.getUserByEmail(adminEmail);
    if (existingUser) {
      console.log('Admin user already exists');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    
    // Create admin user
    const adminData = {
      email: adminEmail,
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin' as const,
      isActive: true,
    };

    const admin = await storage.createUser(adminData);
    
    console.log('Admin user created successfully:');
    console.log('Email:', admin.email);
    console.log('Password:', adminPassword);
    console.log('Role:', admin.role);
    
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

// Run the script
createAdminUser(); 