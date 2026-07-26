const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

const User = require('./models/User');
const Income = require('./models/Income');
const Expense = require('./models/Expense');
const Habit = require('./models/Habit');
const Goal = require('./models/Goal');
const Investment = require('./models/Investment');
const Budget = require('./models/Budget');
const Loan = require('./models/Loan');
const Notification = require('./models/Notification');

dotenv.config();

const seedDatabase = async () => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    console.log('Clearing existing data...');
    await User.deleteMany();
    await Income.deleteMany();
    await Expense.deleteMany();
    await Habit.deleteMany();
    await Goal.deleteMany();
    await Investment.deleteMany();
    await Budget.deleteMany();
    await Loan.deleteMany();
    await Notification.deleteMany();

    console.log('Seeding demo users...');
    const demoUser = await User.create({
      name: 'Alex Morgan',
      email: 'demo@finhabit.com',
      password: 'password123',
      phone: '+91 98765 43210',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      currency: 'INR',
      role: 'user'
    });

    const userId = demoUser._id;

    console.log('Seeding Income entries...');
    await Income.insertMany([
      { userId, source: 'Salary', amount: 85000, date: new Date('2026-07-01'), notes: 'Tech Corp Monthly Paycheck' },
      { userId, source: 'Freelancing', amount: 25000, date: new Date('2026-07-10'), notes: 'UI Design Consulting Project' },
      { userId, source: 'Rent', amount: 15000, date: new Date('2026-07-05'), notes: 'Apartment Rental Income' },
      { userId, source: 'Interest', amount: 3200, date: new Date('2026-07-15'), notes: 'Quarterly FD Savings Interest' }
    ]);

    console.log('Seeding Expense entries...');
    await Expense.insertMany([
      { userId, category: 'Food', amount: 9200, date: new Date('2026-07-03'), description: 'Monthly Groceries & Supermarket' },
      { userId, category: 'Bills', amount: 12500, date: new Date('2026-07-04'), description: 'Electricity, Broadband & House Maintenance' },
      { userId, category: 'Travel', amount: 4800, date: new Date('2026-07-08'), description: 'Fuel & Uber Cab rides' },
      { userId, category: 'Shopping', amount: 6500, date: new Date('2026-07-12'), description: 'Summer Wardrobe & Shoes' },
      { userId, category: 'Entertainment', amount: 3500, date: new Date('2026-07-14'), description: 'Streaming subscriptions & Weekend Movie' },
      { userId, category: 'Medical', amount: 2100, date: new Date('2026-07-18'), description: 'Health checkup & Vitamins' }
    ]);

    console.log('Seeding Financial Habits...');
    const today = new Date();
    const generateLog = (completionRate) => {
      const logs = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const isCompleted = Math.random() < completionRate;
        logs.push({ date: dateStr, completed: isCompleted });
      }
      return logs;
    };

    await Habit.insertMany([
      {
        userId,
        habitName: 'Save ₹500 Daily to Emergency Fund',
        target: '₹500 / day',
        frequency: 'Daily',
        status: 'Active',
        completionLog: generateLog(0.9),
        streak: 12
      },
      {
        userId,
        habitName: 'Avoid Ordering Fast Food On Weekdays',
        target: 'Zero Zomato/Swiggy',
        frequency: 'Daily',
        status: 'Active',
        completionLog: generateLog(0.85),
        streak: 7
      },
      {
        userId,
        habitName: 'Read 15 mins of Financial Book',
        target: '15 mins daily',
        frequency: 'Daily',
        status: 'Active',
        completionLog: generateLog(0.8),
        streak: 5
      },
      {
        userId,
        habitName: 'Review Daily Spending Before Sleep',
        target: 'Expense Check-in',
        frequency: 'Daily',
        status: 'Active',
        completionLog: generateLog(0.95),
        streak: 18
      }
    ]);

    console.log('Seeding Financial Goals...');
    await Goal.insertMany([
      {
        userId,
        goalName: '6-Month Emergency Reserve',
        targetAmount: 300000,
        savedAmount: 225000,
        deadline: new Date('2026-12-31'),
        category: 'Emergency',
        status: 'In Progress'
      },
      {
        userId,
        goalName: 'Buy Electric Vehicle (EV Car)',
        targetAmount: 800000,
        savedAmount: 480000,
        deadline: new Date('2027-06-30'),
        category: 'Vehicle',
        status: 'In Progress'
      },
      {
        userId,
        goalName: 'Europe Vacation Fund',
        targetAmount: 180000,
        savedAmount: 180000,
        deadline: new Date('2026-08-15'),
        category: 'Travel',
        status: 'Completed'
      }
    ]);

    console.log('Seeding Investments...');
    await Investment.insertMany([
      { userId, name: 'Nifty 50 Index Mutual Fund', type: 'Mutual Funds', amount: 150000, currentValue: 188500 },
      { userId, name: 'TCS & Reliance Bluechip Shares', type: 'Stocks', amount: 120000, currentValue: 145000 },
      { userId, name: 'Sovereign Gold Bond Series V', type: 'Gold', amount: 50000, currentValue: 64200 },
      { userId, name: 'HDFC High Yield Fixed Deposit', type: 'Fixed Deposit', amount: 100000, currentValue: 107500 },
      { userId, name: 'Ethereum Crypto Staking', type: 'Cryptocurrency', amount: 40000, currentValue: 49800 }
    ]);

    console.log('Seeding Budgets...');
    await Budget.insertMany([
      { userId, category: 'Food', budgetAmount: 8500, spentAmount: 9200, month: '2026-07' },
      { userId, category: 'Bills', budgetAmount: 15000, spentAmount: 12500, month: '2026-07' },
      { userId, category: 'Travel', budgetAmount: 6000, spentAmount: 4800, month: '2026-07' },
      { userId, category: 'Shopping', budgetAmount: 8000, spentAmount: 6500, month: '2026-07' },
      { userId, category: 'Entertainment', budgetAmount: 4000, spentAmount: 3500, month: '2026-07' }
    ]);

    console.log('Seeding Loans...');
    await Loan.insertMany([
      { userId, title: 'HDFC Car Loan', lender: 'HDFC Bank', amount: 280000, interestRate: 8.5, monthlyEMI: 9800 }
    ]);

    console.log('Seeding Notifications...');
    await Notification.insertMany([
      {
        userId,
        message: '🔔 Budget Exceeded Warning! You have spent ₹9,200 on Food this month (Budget limit: ₹8,500).',
        type: 'budget',
        isRead: false
      },
      {
        userId,
        message: '🔥 Great job! You hit a 12-day streak on "Save ₹500 Daily" habit!',
        type: 'habit',
        isRead: false
      },
      {
        userId,
        message: '🎉 Congratulations! You completed your "Europe Vacation Fund" goal target of ₹1,80,000!',
        type: 'goal',
        isRead: true
      }
    ]);

    console.log('\n--- SEED COMPLETE ---');
    console.log('Demo User credentials:');
    console.log('Email: demo@finhabit.com | Password: password123');
    console.log('---------------------\n');

  } catch (error) {
    console.error('Error seeding data:', error.message);
  }
};

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}

module.exports = seedDatabase;
