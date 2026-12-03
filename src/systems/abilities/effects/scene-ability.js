export default function sceneAbility(context) {
  const execute = context.services.sceneAbilityExecutor;
  if (typeof execute !== 'function') return false;
  return execute(context) !== false;
}
