import {motherMachineBattleArt} from '../src/motherMachineArt.js';
import {nativeMotherRarity} from '../src/fleetNext/shipRarity.js';
import {escortArtwork} from '../src/fleetBattleModels.js';

// The offline studies store a single picture per model ID.
export function previewMachineArt(id,side){
 const file=motherMachineBattleArt(id,nativeMotherRarity(id),side,'public/assets')||
  escortArtwork({shipModelId:id},side,'public/assets');
 if(!file)throw Error('Unknown preview model '+id);
 return file;
}
