export const isArrayBuffer = <TValue>(
  value: TValue,
): value is TValue & ArrayBuffer =>
  Object.prototype.toString.call(value) === '[object ArrayBuffer]';
