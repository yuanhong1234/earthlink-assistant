const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const c = vm.createContext({});
vm.runInContext(fs.readFileSync('src/Core.js', 'utf8'), c);
test('authentication requires matching sender and private chat', () => {
 const m = (id,type='private') => ({message:{from:{id},chat:{id,type}}});
 assert.equal(c.authorizedInteraction_(m(123),'123'),true);
 assert.equal(c.authorizedInteraction_(m(123),'') ,false);
 assert.equal(c.authorizedInteraction_(m(124),'123'),false);
 assert.equal(c.authorizedInteraction_(m(123,'group'),'123'),false);
 assert.equal(c.authorizedInteraction_({callback_query:{from:{id:124},message:{chat:{id:123,type:'private'}}}},'123'),false);
 assert.equal(c.authorizedInteraction_({callback_query:{from:{id:123},message:{chat:{id:123,type:'private'}}}},'123'),true);
});
test('commands return fixed replies',()=>{assert.equal(c.commandReply_('/ping@bot'),'Pong.');assert.match(c.commandReply_('/help'),/ping/);assert.equal(c.commandReply_('hello'),null)});
test('formula-like input is escaped',()=>{for(const x of ['=1',' +1','\t@x','-2'])assert.equal(c.safeCell_(x),"'"+x);assert.equal(c.safeCell_('ordinary'),'ordinary')});
