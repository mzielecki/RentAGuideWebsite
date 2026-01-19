// very simple sse
const clients = [];

function inventoryStream(req,res){
  res.setHeader('Content-Type','text/event-stream');
  res.setHeader('Cache-Control','no-cache');
  res.flushHeaders && res.flushHeaders();
  clients.push(res);
  req.on('close', ()=>{
    const i = clients.indexOf(res);
    if(i>=0) clients.splice(i,1);
  });
}

function inventoryEmit(type, payload){
  const data = JSON.stringify({ type, ...payload });
  clients.forEach(c => c.write(`data: ${data}\n\n`));
}

module.exports = { inventoryStream, inventoryEmit };
