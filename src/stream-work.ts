// The offline scenery audits and a map jump need the finished model immediately.
// Flight consumes the exact same builders a few steps at a time.
export function complete<T>(work:Generator<void,T>){
  let step=work.next()
  while(!step.done)step=work.next()
  return step.value
}
