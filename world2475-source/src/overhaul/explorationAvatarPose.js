// Restored from the recorded traversal contract: a physical Mother ride hides the walking avatar.
export function explorationAvatarPose(traversal,speed=0){const riding=traversal?.mode==='ride';const lift=Number.isFinite(traversal?.lift)?traversal.lift:0;return {riding,visible:!riding&&traversal?.avatarVisible!==false,lift,gaitSpeed:riding?0:Math.max(0,Number(speed)||0)};}
