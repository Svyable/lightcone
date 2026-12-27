import Ajv2020 from 'ajv/dist/2020.js';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));const validate=new Ajv2020({strict:true}).compile(read('schema/lightcone.schema.json'));
for(const p of ['data/ledger.json','data/starter.json'])assert.equal(validate(read(p)),true,JSON.stringify(validate.errors));
console.log('JSON Schema validates both fixtures');
