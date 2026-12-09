import test from 'node:test';import assert from 'node:assert/strict';import {evaluate} from '../engine/feedback.mjs';import {trainingCase as c} from '../content/training-case.mjs';
test('correct guess is not sufficient evidence',()=>{assert.equal(evaluate(c,{conclusion:'error',evidence:[]}).evidence,'Insufficient');assert.equal(evaluate(c,{conclusion:'error',evidence:['routing','receipt']}).evidence,'Sufficient');assert.equal(evaluate(c,{conclusion:'theft',evidence:['routing','receipt']}).fact,'Requires review')});


test('relevant evidence can contradict a conclusion without penalizing context',()=>{const wrong=evaluate(c,{conclusion:'theft',evidence:['routing','receipt']});assert.equal(wrong.evidence,'Contradicts selected conclusion');assert.equal(wrong.relevance,'Relevant records attached (2)');assert.equal(evaluate(c,{conclusion:'error',evidence:['manifest','email-dispatch','routing','receipt']}).evidence,'Sufficient')});
