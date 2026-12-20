import {aquarium} from './aquarium.js'
import {herbs,salon,lanternShop,repairs} from './workshops.js'
import {home,beds,sewing,darkroom} from './flats.js'
import {arcade} from './screens.js'
import {mahjong,office} from './backrooms.js'
import {bakery,tea,records,studio} from './east.js'

const decorators={
  fish:aquarium,herbs,salon,lights:lanternShop,repair:repairs,home,beds,sewing,photo:darkroom,
  arcade,office,tiles:mahjong,bakery,tea,records,studio
}

export function fit(ctx,mirrors){
  decorators[ctx.room.id](ctx,mirrors)
}
