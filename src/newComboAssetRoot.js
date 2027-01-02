// Independent immutable media package for the new 49 cards. No change to old 53 paths.
const local=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'assets/robot-combo-new/';
export const newComboAsset=file=>(import.meta.env?.VITE_NEW_COMBO_ASSET_ROOT||local).replace(/\/?$/,'/')+file;
