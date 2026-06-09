import Crop from '../models/Crop.js';
import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import Worker from '../models/Worker.js';
import Attendance from '../models/Attendance.js';
import Fertilizer from '../models/Fertilizer.js';

// Helper to get date ranges
const getDateRange = (type) => {
  const now = new Date();
  const start = new Date();
  const end = new Date();

  switch (type) {
    case 'daily':
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case 'weekly':
      // Start of current week (Sunday)
      const day = now.getDay();
      start.setDate(now.getDate() - day);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case 'monthly':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case 'yearly':
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    default:
      // Default to current month
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
  }
  return { start, end };
};

// @desc    Get reports based on type (daily, weekly, monthly, yearly, cropwise)
// @route   GET /api/reports/:type
// @access  Private
export const getReportData = async (req, res, next) => {
  try {
    const { type } = req.params; // daily, weekly, monthly, yearly, cropwise
    const userId = req.user._id;

    if (type === 'cropwise') {
      // Calculate crop-wise revenues, expenses, fertilizer, labor, and profit
      const crops = await Crop.find({ user: userId });
      const cropReport = [];

      for (const crop of crops) {
        // 1. Income for this crop
        const incomeRecords = await Income.find({ user: userId, crop: crop._id });
        let cropIncome = 0;
        incomeRecords.forEach((i) => { cropIncome += i.sellingPrice; });

        // 2. Direct Expenses for this crop
        const expenseRecords = await Expense.find({ user: userId, crop: crop._id });
        let cropExpense = 0;
        expenseRecords.forEach((e) => { cropExpense += e.amount; });

        // 3. Fertilizer cost specifically for this crop (Note: Fertilizer syncs to Expense, 
        // so to avoid double counting if the user also logs it in Expense, we should check.
        // In our fertilizer controller, we synced it as an Expense with a link.
        // Therefore, direct Expenses already includes fertilizer cost. We just fetch it for breakdown.)
        const fertilizerRecords = await Fertilizer.find({ user: userId, crop: crop._id });
        let cropFertilizerCost = 0;
        fertilizerRecords.forEach((f) => { cropFertilizerCost += f.price; });

        // Let's summarize
        cropReport.push({
          cropId: crop._id,
          name: crop.name,
          type: crop.type,
          area: crop.area,
          unit: crop.unit,
          status: crop.status,
          income: cropIncome,
          expense: cropExpense,
          netProfit: cropIncome - cropExpense,
          fertilizerCost: cropFertilizerCost,
        });
      }

      return res.json({ success: true, type, data: cropReport });
    }

    // For periodic reports (daily, weekly, monthly, yearly)
    const { start, end } = getDateRange(type);

    const query = {
      user: userId,
      date: { $gte: start, $lte: end },
    };

    // Fetch transactions
    const expenses = await Expense.find(query).populate('crop', 'name type');
    const income = await Income.find(query).populate('crop', 'name type');
    const fertilizers = await Fertilizer.find(query).populate('crop', 'name type');

    // Fetch worker attendance within period to calculate labor wages
    const workers = await Worker.find({ user: userId });
    const laborDetails = [];
    let totalLaborCost = 0;

    for (const w of workers) {
      const attendance = await Attendance.find({
        user: userId,
        worker: w._id,
        date: { $gte: start, $lte: end },
      });

      let days = 0;
      attendance.forEach((att) => {
        if (att.status === 'Present') days += 1;
        else if (att.status === 'HalfDay') days += 0.5;
      });

      if (days > 0) {
        const cost = days * w.dailyWage;
        totalLaborCost += cost;
        laborDetails.push({
          workerName: w.name,
          workType: w.workType,
          daysWorked: days,
          dailyWage: w.dailyWage,
          totalCost: cost,
        });
      }
    }

    // Summary calculations
    let totalExpensesOnly = 0;
    expenses.forEach((e) => { totalExpensesOnly += e.amount; });

    let totalIncome = 0;
    income.forEach((i) => { totalIncome += i.sellingPrice; });

    const totalExpensesWithLabor = totalExpensesOnly + totalLaborCost;
    const netProfit = totalIncome - totalExpensesWithLabor;

    res.json({
      success: true,
      type,
      period: { start, end },
      summary: {
        totalIncome,
        totalExpenses: totalExpensesWithLabor,
        totalExpensesOnly,
        totalLaborCost,
        netProfit,
      },
      details: {
        expenses,
        income,
        fertilizers,
        labor: laborDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get profit-loss intervals (daily, weekly, monthly, annual, cropwise)
// @route   GET /api/reports/profit-loss/summary
// @access  Private
export const getProfitLossSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Helper function to sum Income and Expenses for a specific time range
    const getRangeSums = async (start, end) => {
      const expenseQuery = { user: userId };
      const incomeQuery = { user: userId };
      const attendanceQuery = { user: userId };

      if (start && end) {
        expenseQuery.date = { $gte: start, $lte: end };
        incomeQuery.date = { $gte: start, $lte: end };
        attendanceQuery.date = { $gte: start, $lte: end };
      }

      // Sum standard expenses
      const expenses = await Expense.find(expenseQuery);
      let totalExp = 0;
      expenses.forEach((e) => { totalExp += e.amount; });

      // Sum labor costs
      const workers = await Worker.find({ user: userId });
      let totalLabor = 0;
      for (const w of workers) {
        const attendance = await Attendance.find({
          ...attendanceQuery,
          worker: w._id,
        });
        let days = 0;
        attendance.forEach((att) => {
          if (att.status === 'Present') days += 1;
          else if (att.status === 'HalfDay') days += 0.5;
        });
        totalLabor += days * w.dailyWage;
      }

      // Sum income
      const income = await Income.find(incomeQuery);
      let totalInc = 0;
      income.forEach((i) => { totalInc += i.sellingPrice; });

      const finalExp = totalExp + totalLabor;
      return {
        income: totalInc,
        expense: finalExp,
        profit: totalInc - finalExp,
      };
    };

    // Calculate ranges
    const now = new Date();

    // 1. Daily
    const dStart = new Date(now);
    dStart.setHours(0, 0, 0, 0);
    const dEnd = new Date(now);
    dEnd.setHours(23, 59, 59, 999);
    const daily = await getRangeSums(dStart, dEnd);

    // 2. Weekly
    const wStart = new Date(now);
    wStart.setDate(now.getDate() - now.getDay());
    wStart.setHours(0, 0, 0, 0);
    const wEnd = new Date(now);
    wEnd.setHours(23, 59, 59, 999);
    const weekly = await getRangeSums(wStart, wEnd);

    // 3. Monthly
    const mStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const mEnd = new Date(now);
    mEnd.setHours(23, 59, 59, 999);
    const monthly = await getRangeSums(mStart, mEnd);

    // 4. Annual (Yearly)
    const aStart = new Date(now.getFullYear(), 0, 1);
    const aEnd = new Date(now);
    aEnd.setHours(23, 59, 59, 999);
    const annual = await getRangeSums(aStart, aEnd);

    // 5. Crop-wise Profit
    const crops = await Crop.find({ user: userId });
    const cropwise = [];
    for (const crop of crops) {
      const incRecords = await Income.find({ user: userId, crop: crop._id });
      let inc = 0;
      incRecords.forEach((i) => { inc += i.sellingPrice; });

      const expRecords = await Expense.find({ user: userId, crop: crop._id });
      let exp = 0;
      expRecords.forEach((e) => { exp += e.amount; });

      cropwise.push({
        name: crop.name,
        type: crop.type,
        income: inc,
        expense: exp,
        profit: inc - exp,
      });
    }

    res.json({
      success: true,
      data: {
        daily,
        weekly,
        monthly,
        annual,
        cropwise,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics chart datasets
// @route   GET /api/reports/analytics/charts
// @access  Private
export const getAnalyticsCharts = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Monthly expense vs income trends (last 12 months)
    const monthlyTrends = [];
    const monthsName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

      // Sum expenses
      const expenses = await Expense.find({ user: userId, date: { $gte: start, $lte: end } });
      let expAmt = 0;
      expenses.forEach((e) => { expAmt += e.amount; });

      // Sum labor wages
      const workers = await Worker.find({ user: userId });
      let laborAmt = 0;
      for (const w of workers) {
        const attendance = await Attendance.find({
          user: userId,
          worker: w._id,
          date: { $gte: start, $lte: end },
        });
        let days = 0;
        attendance.forEach((att) => {
          if (att.status === 'Present') days += 1;
          else if (att.status === 'HalfDay') days += 0.5;
        });
        laborAmt += days * w.dailyWage;
      }

      // Sum income
      const incomes = await Income.find({ user: userId, date: { $gte: start, $lte: end } });
      let incAmt = 0;
      incomes.forEach((i) => { incAmt += i.sellingPrice; });

      monthlyTrends.push({
        name: `${monthsName[d.getMonth()]} ${d.getFullYear().toString().substr(-2)}`,
        income: incAmt,
        expense: expAmt + laborAmt,
        profit: incAmt - (expAmt + laborAmt),
      });
    }

    // 2. Expense Category breakdown
    const expensesGrouped = await Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$category', value: { $sum: '$amount' } } },
    ]);

    // Format category breakdown
    const categoryBreakdown = expensesGrouped.map((item) => ({
      name: item._id,
      value: item.value,
    }));

    // Add Labor Cost category dynamically if labor wages > 0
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

    if (totalLaborCost > 0) {
      categoryBreakdown.push({
        name: 'Labor',
        value: totalLaborCost,
      });
    }

    // 3. Fertilizer Cost Analysis (By fertilizer name/type)
    const fertilizers = await Fertilizer.find({ user: userId });
    const fertMap = {};
    fertilizers.forEach((f) => {
      fertMap[f.name] = (fertMap[f.name] || 0) + f.price;
    });
    const fertilizerBreakdown = Object.keys(fertMap).map((key) => ({
      name: key,
      value: fertMap[key],
    }));

    // 4. Labor Cost Breakdown (By Worker Name)
    const laborBreakdown = [];
    for (const w of workers) {
      const attendance = await Attendance.find({ user: userId, worker: w._id });
      let days = 0;
      attendance.forEach((att) => {
        if (att.status === 'Present') days += 1;
        else if (att.status === 'HalfDay') days += 0.5;
      });
      if (days > 0) {
        laborBreakdown.push({
          name: w.name,
          value: days * w.dailyWage,
        });
      }
    }

    res.json({
      success: true,
      data: {
        monthlyTrends,
        categoryBreakdown,
        fertilizerBreakdown,
        laborBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};
