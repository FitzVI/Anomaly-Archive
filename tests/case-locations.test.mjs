import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../content/cases.mjs';
import {planets} from '../content/solar-system.mjs';
import {records} from '../content/public-records.mjs';
import {accept,migrateCareer} from '../engine/career.mjs';
import {careerDirectory,searchDirectory} from '../engine/directory.mjs';

test('every current assignment belongs to a named site on a mapped world',()=>{
 const worlds=new Set(planets.map(planet=>planet.name));
 assert.equal(cases.length,5);
 for(const definition of cases){
  assert.ok(worlds.has(definition.location?.planet),definition.id);
  assert.ok(definition.location.site,definition.id);
 }
});

test('location searches expose only records available to the investigation',()=>{
 const first=cases.find(definition=>definition.id==='training-001');
 const career=migrateCareer({mode:'corrective'});
 const lookup=term=>searchDirectory(careerDirectory(records,cases,career),term);
 assert.deepEqual(lookup(first.location.planet),[]);
 accept(career,first);
 const matches=lookup(first.location.site);
 assert.deepEqual(matches.map(record=>record.recordId).sort(),['email-dispatch','routing']);
 assert.ok(matches.every(record=>record.planet===first.location.planet));
 assert.deepEqual(lookup('Ordel'),[]);
 assert.deepEqual(lookup('restricted memorandum'),[]);
});
