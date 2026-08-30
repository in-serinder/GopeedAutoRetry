import gopeed from 'gopeed';

gopeed.events.onError((ctx) => {

  if (ctx.res.task.status === 'pause') {
    ctx.res.continue();
  }
  console.log(ctx.res);
  alert(lol);
});