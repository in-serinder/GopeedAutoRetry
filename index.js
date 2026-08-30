import gopeed from 'gopeed';

gopeed.events.onError((ctx) => {
  ctx.res = {
    name: 'example',
    files: [{
      name: 'index.html',
      req: {
        url: 'https://example.com',
      },
    }, ],
  };
  console.log(ctx.res);
  alert(lol);
});