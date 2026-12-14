import {workshop,halls} from './stone.mjs';
import {renderer} from './render.mjs';
export function geometry(sites,states,palette,lite){
 const g=workshop(),kit=halls(g,states);
 g.block(0,-.8,0,380,.76,380,0x82915a);
 kit.start(0,sites[0]);kit.academy();
 kit.start(2,sites[2]);kit.library();
 return g.result();
}
export {renderer};
