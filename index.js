// 用于记录每个任务的重试次数
const retryCounts = new Map();
// 最大重试次数
const MAX_RETRIES = 10;
// 基础重试延迟(毫秒)
const BASE_DELAY = 2000;

gopeed.events.onError((ctx) => {
  const taskId = ctx.task.id;
  const error = ctx.error;

  const isNetworkError = ctx.task.status === 'pause' ||
    ctx.task.status === 'error' ||
    /network|timeout|connection|reset|ECONNREFUSED|ETIMEDOUT|ENOTFOUND/i.test(error?.message || '');

  if (isNetworkError) {

    const count = retryCounts.get(taskId) || 0;

    if (count < MAX_RETRIES) {
      const delay = BASE_DELAY * Math.pow(2, count);

      retryCounts.set(taskId, count + 1);
      gopeed.logger.info(`[AutoRetry] 任务 ${taskId} 因网络错误暂停，将在 ${delay}ms 后第 ${count + 1} 次重试...`);

      setTimeout(() => {
        try {
          // 正确调用：continue 是 task 上的方法
          ctx.task.continue();
          gopeed.logger.info(`[AutoRetry] 任务 ${taskId} 重试成功`);
        } catch (e) {
          gopeed.logger.error(`[AutoRetry] 任务 ${taskId} 重试失败:`, e);
        }
      }, delay);
    } else {
      gopeed.logger.warn(`[AutoRetry] 任务 ${taskId} 已达到最大重试次数 (${MAX_RETRIES})，停止重试`);
      retryCounts.delete(taskId);
    }
  }

  gopeed.logger.debug('[AutoRetry] onError context:', {
    taskId: taskId,
    status: ctx.task.status,
    error: error?.message
  });
});