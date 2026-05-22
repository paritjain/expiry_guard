import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

export interface IFoodItem {
  id: string;
  userId: string;
  name: string;
  category: 'Dairy' | 'Produce' | 'Meat' | 'Pantry' | 'Bakery' | 'Beverages' | 'Other';
  purchaseDate: string;
  expiryDate: string;
  status: 'fresh' | 'expiring_soon' | 'expired' | 'consumed' | 'wasted';
  remainingPercentage: number;
  estimatedCost: number;
  createdAt: string;
}

export interface INotification {
  id: string;
  foodItemId: string;
  foodItemName: string;
  type: 'expiring_soon' | 'expired';
  message: string;
  read: boolean;
  createdAt: string;
}

// Check MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || '';
let useMongoose = false;

// JSON File Database Setup
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Mongoose Schema Definitions
const FoodItemSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Dairy', 'Produce', 'Meat', 'Pantry', 'Bakery', 'Beverages', 'Other'], 
    required: true 
  },
  purchaseDate: { type: String, required: true },
  expiryDate: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['fresh', 'expiring_soon', 'expired', 'consumed', 'wasted'], 
    required: true 
  },
  remainingPercentage: { type: Number, required: true, default: 100 },
  estimatedCost: { type: Number, required: true, default: 3 },
  createdAt: { type: String, required: true }
});

// Avoid Mongoose Model Overwrite
const MongooseFoodItem = mongoose.models.FoodItem || mongoose.model('FoodItem', FoodItemSchema);

const NotificationSchema = new mongoose.Schema({
  foodItemId: { type: String, required: true },
  foodItemName: { type: String, required: true },
  type: { type: String, enum: ['expiring_soon', 'expired'], required: true },
  message: { type: String, required: true },
  read: { type: Boolean, required: true, default: false },
  createdAt: { type: String, required: true }
});

const MongooseNotification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);

// JSON Database Helper Utilities
function readJsonDb(): { foodItems: IFoodItem[]; notifications: INotification[] } {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initialDb = { foodItems: [], notifications: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read JSON DB, returning empty', error);
    return { foodItems: [], notifications: [] };
  }
}

function writeJsonDb(data: { foodItems: IFoodItem[]; notifications: INotification[] }) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write to JSON DB', error);
  }
}

// Database Connection Manager
export async function connectDb() {
  if (useMongoose && mongoose.connection.readyState >= 1) {
    return true;
  }

  if (MONGODB_URI) {
    try {
      // Connect with 2 second timeout to avoid blocking in case DB is down
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 2000,
      });
      useMongoose = true;
      console.log('Successfully connected to MongoDB.');
      return true;
    } catch (err) {
      console.warn('MongoDB connection failed. Falling back to local JSON database.', err);
      useMongoose = false;
    }
  } else {
    useMongoose = false;
  }

  // Ensure JSON folder & file exist
  readJsonDb();
  return true;
}

// Unified API Functions

export async function getFoodItems(userId: string): Promise<IFoodItem[]> {
  await connectDb();
  
  if (useMongoose) {
    const items = await MongooseFoodItem.find({ userId });
    return items.map(item => ({
      id: item._id.toString(),
      userId: item.userId,
      name: item.name,
      category: item.category as any,
      purchaseDate: item.purchaseDate,
      expiryDate: item.expiryDate,
      status: item.status as any,
      remainingPercentage: item.remainingPercentage,
      estimatedCost: item.estimatedCost,
      createdAt: item.createdAt
    }));
  } else {
    const db = readJsonDb();
    // Return items matching user, or all items for local simplicity
    return db.foodItems.filter(item => item.userId === userId);
  }
}

export async function getFoodItemById(id: string): Promise<IFoodItem | null> {
  await connectDb();

  if (useMongoose) {
    try {
      const item = await MongooseFoodItem.findById(id);
      if (!item) return null;
      return {
        id: item._id.toString(),
        userId: item.userId,
        name: item.name,
        category: item.category as any,
        purchaseDate: item.purchaseDate,
        expiryDate: item.expiryDate,
        status: item.status as any,
        remainingPercentage: item.remainingPercentage,
        estimatedCost: item.estimatedCost,
        createdAt: item.createdAt
      };
    } catch (e) {
      return null;
    }
  } else {
    const db = readJsonDb();
    const item = db.foodItems.find(item => item.id === id);
    return item || null;
  }
}

export async function createFoodItem(itemData: Omit<IFoodItem, 'id' | 'createdAt'>): Promise<IFoodItem> {
  await connectDb();
  const createdAt = new Date().toISOString();

  if (useMongoose) {
    const newItem = await MongooseFoodItem.create({
      ...itemData,
      createdAt
    });
    return {
      id: newItem._id.toString(),
      userId: newItem.userId,
      name: newItem.name,
      category: newItem.category as any,
      purchaseDate: newItem.purchaseDate,
      expiryDate: newItem.expiryDate,
      status: newItem.status as any,
      remainingPercentage: newItem.remainingPercentage,
      estimatedCost: newItem.estimatedCost,
      createdAt
    };
  } else {
    const db = readJsonDb();
    const id = 'food_' + Math.random().toString(36).substr(2, 9);
    const newItem: IFoodItem = {
      id,
      ...itemData,
      createdAt
    };
    db.foodItems.push(newItem);
    writeJsonDb(db);
    return newItem;
  }
}

export async function updateFoodItem(id: string, updates: Partial<IFoodItem>): Promise<IFoodItem | null> {
  await connectDb();

  if (useMongoose) {
    try {
      const updated = await MongooseFoodItem.findByIdAndUpdate(id, updates, { new: true });
      if (!updated) return null;
      return {
        id: updated._id.toString(),
        userId: updated.userId,
        name: updated.name,
        category: updated.category as any,
        purchaseDate: updated.purchaseDate,
        expiryDate: updated.expiryDate,
        status: updated.status as any,
        remainingPercentage: updated.remainingPercentage,
        estimatedCost: updated.estimatedCost,
        createdAt: updated.createdAt
      };
    } catch (e) {
      return null;
    }
  } else {
    const db = readJsonDb();
    const idx = db.foodItems.findIndex(item => item.id === id);
    if (idx === -1) return null;
    
    db.foodItems[idx] = {
      ...db.foodItems[idx],
      ...updates
    };
    writeJsonDb(db);
    return db.foodItems[idx];
  }
}

export async function deleteFoodItem(id: string): Promise<boolean> {
  await connectDb();

  if (useMongoose) {
    try {
      const res = await MongooseFoodItem.deleteOne({ _id: id });
      return res.deletedCount > 0;
    } catch (e) {
      return false;
    }
  } else {
    const db = readJsonDb();
    const lenBefore = db.foodItems.length;
    db.foodItems = db.foodItems.filter(item => item.id !== id);
    writeJsonDb(db);
    return db.foodItems.length < lenBefore;
  }
}

// Notifications API Functions

export async function getNotifications(): Promise<INotification[]> {
  await connectDb();

  if (useMongoose) {
    const alerts = await MongooseNotification.find().sort({ createdAt: -1 });
    return alerts.map(alert => ({
      id: alert._id.toString(),
      foodItemId: alert.foodItemId,
      foodItemName: alert.foodItemName,
      type: alert.type as any,
      message: alert.message,
      read: alert.read,
      createdAt: alert.createdAt
    }));
  } else {
    const db = readJsonDb();
    return [...db.notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export async function addNotification(alertData: Omit<INotification, 'id' | 'createdAt' | 'read'>): Promise<INotification> {
  await connectDb();
  const createdAt = new Date().toISOString();

  if (useMongoose) {
    const newAlert = await MongooseNotification.create({
      ...alertData,
      read: false,
      createdAt
    });
    return {
      id: newAlert._id.toString(),
      foodItemId: newAlert.foodItemId,
      foodItemName: newAlert.foodItemName,
      type: newAlert.type as any,
      message: newAlert.message,
      read: newAlert.read,
      createdAt
    };
  } else {
    const db = readJsonDb();
    const id = 'alert_' + Math.random().toString(36).substr(2, 9);
    const newAlert: INotification = {
      id,
      ...alertData,
      read: false,
      createdAt
    };
    db.notifications.push(newAlert);
    writeJsonDb(db);
    return newAlert;
  }
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  await connectDb();

  if (useMongoose) {
    try {
      const res = await MongooseNotification.findByIdAndUpdate(id, { read: true });
      return !!res;
    } catch (e) {
      return false;
    }
  } else {
    const db = readJsonDb();
    const idx = db.notifications.findIndex(a => a.id === id);
    if (idx === -1) return false;
    db.notifications[idx].read = true;
    writeJsonDb(db);
    return true;
  }
}

export async function clearAllNotifications(): Promise<void> {
  await connectDb();

  if (useMongoose) {
    await MongooseNotification.deleteMany({});
  } else {
    const db = readJsonDb();
    db.notifications = [];
    writeJsonDb(db);
  }
}
