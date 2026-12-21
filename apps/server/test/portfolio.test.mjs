import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { connect, withChannel, deliver, connectionCount } from "../dist/delivery.js";
import { search } from "../dist/search.js";
import data from "../data/sih_problems.json" with {type:"json"};

test("concurrent deliveries are private and revoked on disconnect", async () => {
  function session(){
    const socket=new EventEmitter();
    const events=[];
    socket.readyState=1;
    socket.send=s=>events.push(JSON.parse(s));
    connect(socket);
    return {socket,events,channel:events.shift().channel};
  }
  const a=session(),b=session();
  assert.notEqual(a.channel,b.channel);
  await Promise.all([a,b].map((s,i)=>withChannel(s.channel,async()=>{
    await Promise.resolve();
    deliver({log:i});
    deliver({artifact:i});
  })));
  deliver({unscoped:true});
  a.socket.emit("close");
  withChannel(a.channel,()=>deliver({late:true}));
  b.socket.emit("error");
  assert.equal(connectionCount(),0);
  assert.deepEqual(a.events,[{log:0},{artifact:0}]);
  assert.deepEqual(b.events,[{log:1},{artifact:1}]);
});
test("local IDs and keyword results use the actual SIH schema",()=>{
  assert.equal(search(data.data,"246").length,1);
  assert.equal(search(data.data,"517").length,1);
  assert.match(search(data.data,"246")[0].title,/Water Quality/i);
  assert.ok(search(data.data,"water quality").some(m=>m.id==="246"));
  assert.deepEqual(search(data.data,"#9999999"),[]);
});
