import Crop from '../models/Crop.js';
import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import Worker from '../models/Worker.js';
import Attendance from '../models/Attendance.js';
import Fertilizer from '../models/Fertilizer.js';

// @desc    Get dashboard summary statistics and charts data
// @route   GET /api/dashboard
// @access  Private
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Get Crop Stats
    const activeCrops = await Crop.find({ user: userId, status: 'Active' });
    const activeCropsCount = activeCrops.length;
    
    let totalCropArea = 0;
    activeCrops.forEach((c) => {
      // Keep in original unit or we can just sum.
      // Usually, area sum is simple.
      totalCropArea += c.area;
    });

    // 2. Get Total Expenses
    const expenses = await Expense.find({ user: userId });
    let totalExpenses = 0;
    expenses.forEach((e) => {
      totalExpenses += e.amount;
    });

    // Get Worker wages (just in case they are not in expenses, but wait,
    // we want labor costs to be counted. Let's calculate total labor wages)
    const workers = await Worker.find({ user: userId });
    let totalLaborCost = 0;
    
    for (const w of workers) {
      const attendance = await Attendance.find({ user: userId, worker: w._id });
      let days = 0;
      attendance.forEach((att) => {
        if (att.status === 'Present') days += 1;
        else if (att.status === 'HalfDay') days += 0.5;
      });
      totalLaborCost += days * w.dailyWage;
    }

    // Wait, since we are using Expenses tracker and Category 'Miscellaneous' or 'Labor' can also be added,
    // let's display Labor Cost as an informational card, and let the main Profit/Loss be calculated as:
    // Profit = Total Income - Total Expenses.
    // To make it accurate, let's include all costs in the dashboard. If the farmer logs labor wages in attendance,
    // does it count as an expense? Let's check: "Profit = Total Income - Total Expenses. Show: Daily Profit, Weekly Profit, Monthly Profit...".
    // If we count total expenses as the sum of the Expenses model, and we automatically synchronized Fertilizer to Expenses,
    // what about Workers? Let's verify: we can make a worker wage automatic or sum it.
    // If the user wants to calculate profit, let's calculate:
    // Total Expenses = sum of Expenses model. We can instruct/let the user add labor expenses to the Expenses model,
    // OR we can dynamically add Labor Costs (calculated from attendance) to the Expenses model or total expenses sum.
    // Let's dynamically add Labor Cost to Total Expenses if it's not already logged as an expense, OR simply keep Total Expenses = sum of Expenses model.
    // Since worker attendance logs are for wage calculation, if they are not explicitly logged in Expenses, then:
    // Total Expenses for Profit/Loss = sum(Expenses) + totalLaborCost. This is extremely robust and prevents the farmer from needing to double-log worker wages!
    // Let's check: what if the user logs wages in expenses too? Usually, they won't if there's an attendance wage calculator.
    // Let's compute:
    // Total Expenses (integrated) = sum(Expenses) + totalLaborCost
    // But wait! Since Fertilizer tracker already syncs to Expenses, we don't need to add Fertilizer cost again.
    // Let's keep it clean:
    // Actual total expenses = sum of all Expense entries (which includes Fertilizer) + total labor cost.
    // Let's do that! It's the most correct way.
    
    // 3. Get Total Income
    const incomes = await Income.find({ user: userId });
    let totalIncome = 0;
    incomes.forEach((i) => {
      totalIncome += i.sellingPrice;
    });

    const netProfitLoss = totalIncome - (totalExpenses + totalLaborCost);

    // 4. Monthly Summary (last 6 months)
    const monthlyDataMap = {};
    const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyDataMap[key] = {
        month: `${monthsName[d.getMonth()]} ${d.getFullYear().toString().substr(-2)}`,
        expense: 0,
        income: 0,
        profit: 0,
      };
    }

    // Add Expenses to monthly aggregation
    expenses.forEach((e) => {
      const eDate = new Date(e.date);
      const key = `${eDate.getFullYear()}-${String(eDate.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyDataMap[key]) {
        monthlyDataMap[key].expense += e.amount;
      }
    });

    // Add Labor Cost to monthly aggregation (by attendance date)
    for (const w of workers) {
      const attendance = await Attendance.find({ user: userId, worker: w._id });
      attendance.forEach((att) => {
        if (att.status === 'Present' || att.status === 'HalfDay') {
          const factor = att.status === 'Present' ? 1 : 0.5;
          const wage = factor * w.dailyWage;
          const aDate = new Date(att.date);
          const key = `${aDate.getFullYear()}-${String(aDate.getMonth() + 1).padStart(2, '0')}`;
          if (monthlyDataMap[key]) {
            monthlyDataMap[key].expense += wage;
          }
        }
      });
    }

    // Add Income to monthly aggregation
    incomes.forEach((inc) => {
      const iDate = new Date(inc.date);
      const key = `${iDate.getFullYear()}-${String(iDate.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyDataMap[key]) {
        monthlyDataMap[key].income += inc.sellingPrice;
      }
    });

    // Calculate profit per month
    const monthlySummary = Object.keys(monthlyDataMap).sort().map((key) => {
      const data = monthlyDataMap[key];
      data.profit = data.income - data.expense;
      return data;
    });

    // 5. Recent Transactions (merged expenses & income, limit 5)
    const formattedExpenses = expenses.map((e) => ({
      _id: e._id,
      type: 'Expense',
      category: e.category,
      amount: e.amount,
      date: e.date,
      notes: e.notes,
    }));

    const formattedIncome = incomes.map((i) => ({
      _id: i._id,
      type: 'Income',
      category: 'Sale', // Category for income
      amount: i.sellingPrice,
      date: i.date,
      notes: `${i.buyerName ? 'Buyer: ' + i.buyerName : 'Crop Sale'}`,
    }));

    // Add labor wage payouts to transactions as expenses
    const laborPayouts = [];
    for (const w of workers) {
      const attendance = await Attendance.find({ user: userId, worker: w._id }).sort({ date: -1 });
      // Group attendance by date/month or just list daily work as a transaction?
      // Listing each attendance day might clog the recent transactions.
      // Instead, we can summarize monthly worker wage payouts, or just list daily entries.
      // Let's list individual attendance records as "Labor: Worker Name" transactions
      attendance.forEach((att) => {
        if (att.status === 'Present' || att.status === 'HalfDay') {
          const factor = att.status === 'Present' ? 1 : 0.5;
          laborPayouts.push({
            _id: att._id,
            type: 'Expense',
            category: 'Labor',
            amount: factor * w.dailyWage,
            date: att.date,
            notes: `Wage for ${w.name} (${w.workType})`,
          });
        }
      });
    }

    const recentTransactions = [...formattedExpenses, ...formattedIncome, ...laborPayouts]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({
      success: true,
      data: {
        activeCropsCount,
        totalCropArea,
        totalExpenses: totalExpenses + totalLaborCost,
        totalExpensesOnly: totalExpenses,
        totalLaborCost,
        totalIncome,
        netProfitLoss,
        monthlySummary,
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};
