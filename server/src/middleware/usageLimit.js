export function getTodayString() {
  return new Date().toISOString().slice(0, 10);
}

export function checkDailyQuota(requiredCount = 1) {
  return async (req, res, next) => {
    try {
      const user = req.user;
      const limit = Number(process.env.DAILY_FREE_LIMIT || 10);
      const today = getTodayString();

      if (!user.dailyUsage || user.dailyUsage.date !== today) {
        user.dailyUsage = { date: today, count: 0 };
      }

      const remaining = Math.max(0, limit - user.dailyUsage.count);
      if (remaining < requiredCount) {
        return res.status(429).json({
          message:
            remaining === 0
              ? `Daily free limit of ${limit} generations reached. Resets tomorrow (${today} UTC).`
              : `Not enough daily quota remaining. Requested ${requiredCount}, but only ${remaining} left today.`,
          quota: {
            limit,
            used: user.dailyUsage.count,
            remaining,
            resetDate: today,
          },
        });
      }

      req.quotaIncrement = async (amount = 1) => {
        const currentToday = getTodayString();
        if (!user.dailyUsage || user.dailyUsage.date !== currentToday) {
          user.dailyUsage = { date: currentToday, count: amount };
        } else {
          user.dailyUsage.count += amount;
        }
        await user.save();
        return user.getQuotaStatus();
      };

      next();
    } catch (error) {
      next(error);
    }
  };
}
