import { buildingLifecycle, evolutionContract } from './evolutionContract.js'
import { kowloon } from '../settings/kowloon.js'

export function createKowloonEvolution({seed=1989,year=1950}={}){
  const {plan,limits,rules}=kowloon(seed)
  return evolutionContract({plan,limits,at:buildingLifecycle(rules)},year)
}
