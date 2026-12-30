import assert from 'node:assert/strict'
import {courses} from '../src/data.js'
import {chooseRoster} from '../src/race.js'
import {practiceRace,practicePace} from '../src/practice.js'
import {official,encore,STEP} from '../src/shared.js'
for(const course of [encore,...courses]){
 let times=[],sum=0
 const n=course===encore?120:9
 for(let j=0;j<n;j++){
  const size=n===120?8:[3,5,8][j%3],legs=Array.from({length:190},(_,k)=>j*104729+k*331)
  const race=practiceRace(chooseRoster(size,j,24),course,873+j,n===120?'sun':['rain','sun','night'][j%3],legs)
  while(!race.done&&race.t<1100)race.step(STEP)
  assert.equal(race.finishes.length,size)
  const t=race.finishes.at(-1).t
  times.push(t/practicePace)
  if(course===encore){
   const result=official(j,873+j,legs,24,5)
   assert.deepEqual(race.finishes.map(f=>f.i),result.order)
   assert.equal(Math.ceil(t*1000),result.duration)
   sum+=result.duration/1000/practicePace
  }
 }
 console.log(course.meters,n,times.reduce((a,b)=>a+b)/n,sum/n)
}
